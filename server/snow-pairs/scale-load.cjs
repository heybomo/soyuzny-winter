'use strict';
// Node 24. Usage: node scale-load.cjs [server-directory] [--adaptive] [--players=2000] [--out=report.json]
// --adaptive tests revision-aware replies and fixed midpoints of the new polling intervals.
// Without it the legacy client uses full snapshots every 2.3 s (own turn) / 650 ms (other turn).
// No sockets, real accounts, production bindings or files in the server directory.
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { parseArgs } = require('node:util');
const { createHash } = require('node:crypto');
const { readFileSync, readdirSync, writeFileSync } = require('node:fs');
const { resolve, join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { performance } = require('node:perf_hooks');

const { values, positionals } = parseArgs({allowPositionals:true,options:{
  players:{type:'string',default:'2000'}, out:{type:'string'},
  adaptive:{type:'boolean',default:false},
  'my-poll-ms':{type:'string'}, 'other-poll-ms':{type:'string'},
  'think-ms':{type:'string',default:'10000'}, 'top-reads':{type:'string'}
}});
assert(positionals.length<=1,'Supply a directory containing worker.mjs and its SQL migrations.');
const root=resolve(positionals[0] || __dirname);
const read=f=>readFileSync(join(root,f),'utf8');
const count=+values.players, topReads=+(values['top-reads'] || count);
const adaptive=values.adaptive;
const own=+(values['my-poll-ms']??(adaptive?10000:2300));
const other=+(values['other-poll-ms']??(adaptive?1750:650)), think=+values['think-ms'];
const visible=adaptive?1050:other;
assert(Number.isInteger(count)&&count>=2&&count%2===0,'players must be even');
assert(Number.isInteger(topReads)&&topReads>=2);
assert([own,other,think].every(v=>Number.isSafeInteger(v)&&v>0)&&think<28000);
const db=new DatabaseSync(':memory:');
const files=readdirSync(root).filter(f=>f.endsWith('.sql')).sort();
assert(files.length,'Missing SQL migrations');
for (const f of files) db.exec(read(f));
const digest=s=>createHash('sha256').update(s).digest('hex');
const report={
  node:process.version,sqlite:process.versions.sqlite,platform:process.platform+'-'+process.arch,
  inputSha256:Object.fromEntries(['worker.mjs',...files].map(f=>[f,digest(read(f))])),
  scenario:{players:count,duels:count/2,thinkMs:think,adaptive,onTurnPollMs:own,offTurnPollMs:other,firstCardPollMs:visible,
    firstToSecondMs:600,secondToNextMs:1800,leaderboardReads:topReads},
  notes:[
    'Direct worker.fetch in one Node process. Calls within each wave use Promise.all. One synchronous in-memory SQLite connection serializes SQL.',
    'The game clock is virtual. Timings use performance.now and include local Request/Response handling. No network, D1 transport, deployment limits or distributed contention.',
    'dbCalls counts each prepared operation or atomic batch once. sqlStatements counts SQL in those batches individually. Migration, fixture and audit SQL is excluded.',
    'rowsReturned counts result rows, not scanned or billable rows. rowsChanged excludes secondary index maintenance. Timings and peak RSS are local observations.',
    'Synthetic players use a fixture-only query to read seeds and construct valid turns. Every room has eight matches and one deliberate miss. Solo submissions are a separate workload.',
    'All players enter in one burst followed by initial sync. There is no long wait for opponents. Ranking requests form one simultaneous cold-cache wave.',
    'Polling uses fixed intervals, no jitter. A player with a stale snapshot refreshes before taking a turn. An explicit final sync checks both seats.'
  ],
  phases:{}, checks:{}
};
const stats=()=>({waves:0,maxInFlight:0,requests:0,compactReplies:0,responseBytes:0,dbCalls:0,batches:0,
  sqlStatements:0,readStatements:0,writeStatements:0,rowsReturned:0,rowsChanged:0,
  dbMs:0,elapsedMs:0,latencies:[]});
let phase,worker,dbError,networkCalls=0,now=Date.UTC(2026,0,1),randomState=18731;
const real={now:Date.now,fetch:globalThis.fetch,random:Math.random};
// Only the wall clock for game deadlines and the housekeeping lottery are simulated.
Date.now=()=>now;
Math.random=()=>((randomState=(Math.imul(randomState,1664525)+1013904223)>>>0)/4294967296);
globalThis.fetch=async()=>{networkCalls++;throw Error('Network disabled for this test');};

function measured(call) {
  const start=performance.now();
  try {return call()} catch (e){dbError=e;throw e}
  finally {phase.dbMs+=performance.now()-start}
}
function prepare(sql) {
  const stmt=measured(()=>db.prepare(sql));
  const isRead=/^\s*(?:SELECT|PRAGMA|EXPLAIN)\b/i.test(sql);
  let args=[];
  function execute(method) {
    phase.sqlStatements++;
    phase[isRead?'readStatements':'writeStatements']++;
    let rows=[],changes=0;
    if(isRead||stmt.columns().length){
      rows=method==='first'?[stmt.get(...args)].filter(Boolean):stmt.all(...args);
      if(!isRead)changes=db.prepare('SELECT changes() n').get().n;
    }else changes=stmt.run(...args).changes;
    phase.rowsReturned+=rows.length;phase.rowsChanged+=changes;
    return {results:rows,success:true,meta:{changes}};
  }
  function single(method){phase.dbCalls++;return measured(()=>execute(method))}
  return {
    bind(...params){args=params;return this},
    async first(col){const row=single('first').results[0];return (col?row?.[col]:row)??null},
    async all(){return single('all')},
    async run(){return single('run')},
    execute
  };
}
const env={DB:{prepare,async batch(queries){
  phase.dbCalls++;phase.batches++;
  return measured(()=>{
    db.exec('BEGIN IMMEDIATE');
    try {const result=queries.map(s=>s.execute('all'));db.exec('COMMIT');return result}
    catch(e){db.exec('ROLLBACK');throw e}
  });
}}};
const local='https://local.invalid';
async function dispatch(path,body) {
  const t=performance.now();
  const req=new Request(local+path,{method:body?'POST':'GET',headers:{Origin:local,'Content-Type':'application/json'},
    body:body?JSON.stringify(body):undefined});
  const pending=[];
  phase.requests++;
  const response=await worker.fetch(req,env,{waitUntil:p=>pending.push(p)});
  const text=await response.text();
  if(pending.length)await Promise.all(pending);
  phase.latencies.push(performance.now()-t);
  phase.responseBytes+=Buffer.byteLength(text);
  if(dbError)throw dbError;
  assert.equal(response.status,200,path+' '+response.status+' '+text.slice(0,200));
  const data=JSON.parse(text);
  if(data.same===true)phase.compactReplies++;
  return data;
}
async function wave(label,list,send){
  if(!list.length)return [];
  phase=report.phases[label]??=stats();
  phase.waves++;phase.maxInFlight=Math.max(phase.maxInFlight,list.length);
  const t=performance.now();
  const results=await Promise.all(list.map(send));
  phase.elapsedMs+=performance.now()-t;
  return results;
}
const duel=(p,op,extra={})=>dispatch('/duel',{key:p.key,op,...extra});
const poll=p=>duel(p,'poll',adaptive&&p.seen?.state==='playing'?{room:p.seen.room,since:p.seen.rev}:{});
const uuid=i=>'00000000-0000-4000-8000-'+i.toString(16).padStart(12,'0');
const players=Array.from({length:count},(_,i)=>({key:uuid(i+1),name:'Player '+String(i+1).padStart(5,'0')}));

// Independent fixture oracle. The production worker itself is imported unchanged.
const decks=[[0,1],[8,10,13],[3,8,12,9,13,11],[4,5,8,9,10,14,12,13],
  [0,1,2,3,8,9,10,15,12,13],Array.from({length:16},(_,i)=>i).filter(i=>i!==7),
  Array.from({length:18},(_,i)=>i)];
const base=[-3,4,-3,4,-3,4,-3,4,2,5,3,-2,-4,-5,-2,-2,-3,4];
function fixture(level,seed){
  const deck=decks[level].concat(decks[level]);
  let state=1234567;
  for(const c of seed+'-'+level)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
  for(let i=deck.length-1;i>0;i--){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const j=Math.floor(state*(i+1)/4294967296);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return id=>[deck.indexOf(id),deck.lastIndexOf(id)];
}
function gain(id,streak=1){
  const qty=Math.abs(base[id])+(streak>3?2:streak>1?1:0);
  return {d:base[id]>0?qty:0,c:base[id]<0?qty:0};
}
function schedule(p,view) {
  p.seen=view;
  const delay=view.turn===view.me?own:view.cards.some(id=>id!==null&&id>=0)?visible:other;
  const reveal=adaptive&&view.turn!==view.me?view.lockMs:0;
  p.due=view.state==='playing'?now+delay+reveal:Infinity;
}
function sameView(p,s) {
  const a=p.room.view;
  if(s.same===true){
    assert(adaptive&&p.seen?.state==='playing'&&a.state==='playing');
    assert.equal(p.seen.room,a.room);assert.equal(s.rev,p.seen.rev);assert.equal(s.rev,a.rev);
    assert(Number.isFinite(s.leftMs)&&s.leftMs>0);
    assert(!('cards' in s||'seed' in s||'key' in s||'a' in s||'b' in s));
    const lockMs=Math.max(0,s.leftMs-30000);
    s={...p.seen,remaining:Math.ceil((s.leftMs-lockMs)/1000),lockMs};
  }
  assert.equal(s.me,p.seat);
  for(const k of ['state','names','turn','rev','pairs','scores','cards','winner','reason','event'])
    assert.deepEqual(s[k],a[k],k+' mismatch for '+p.name);
  assert(!('seed' in s||'key' in s||'a' in s||'b' in s));
  schedule(p,s);
}
async function advance(ms,label){
  const end=now+ms;
  while(true){
    let due=Infinity;
    for(const p of players)if(p.due<due)due=p.due;
    if(due>end)break;
    now=due;
    const group=players.filter(p=>p.due===due);
    const views=await wave(label,group,poll);
    group.forEach((p,i)=>sameView(p,views[i]));
  }
  now=end;
}
async function admit(){
  const enters=await wave('queue',players,p=>duel(p,'queue',{name:p.name}));
  assert(enters.every(s=>['playing','waiting'].includes(s.state)));
  const views=await wave('firstSync',players,poll);
  const byName=new Map(players.map(p=>[p.name,p]));
  const fixtures=db.prepare('SELECT name_a,name_b,seed FROM duel_rooms WHERE state=\'playing\' ORDER BY name_a').all();
  assert.equal(fixtures.length,count/2);
  const rooms=fixtures.map(({name_a,name_b,seed},i)=>{
    const seats=[byName.get(name_a),byName.get(name_b)];
    assert(seats[0]&&seats[1]&&seats[0]!==seats[1]);
    const order=[...decks[3]].sort((a,b)=>Math.abs(base[a])-Math.abs(base[b])||a-b);
    const split=[3,4,5,4][i%4];
    const sequence=i%4===3?[0,2,4,6,1,3,5,7].map(n=>order[n]):order;
    const cells=fixture(3,seed);
    const actions=sequence.map(id=>({ids:[id,id],cells:cells(id),match:true}));
    const a=actions[split],b=actions[split+1];
    actions.splice(split,0,{ids:[a.ids[0],b.ids[0]],cells:[a.cells[0],b.cells[0]],match:false});
    const room={seats,actions,split,view:null,scores:[{d:0,c:0},{d:0,c:0}],pairs:[0,0],board:Array(16).fill(null)};
    seats.forEach((p,j)=>{assert(!p.room);p.room=room;p.seat=j});
    return room;
  });
  players.forEach((p,i)=>{
    const v=views[i];assert(p.room);
    assert.equal(v.state,'playing');assert.equal(v.turn,0);assert.equal(v.me,p.seat);
    assert.deepEqual(v.names,p.room.seats.map(s=>s.name));assert.deepEqual(v.cards,p.room.board);
    p.room.view??=v;sameView(p,v)
  });
  report.checks.matchedPlayers=players.length;
  report.checks.concurrentRooms=rooms.length;
  return rooms;
}
async function play(rooms){
  await advance(think,'pollThinking');
  const idle=report.phases.pollThinking;
  const expectedPolls=rooms.length*(Math.floor(think/own)+Math.floor(think/other));
  assert.equal(idle?.requests??0,expectedPolls);assert.equal(idle?.rowsChanged??0,0);
  assert.equal(idle?.compactReplies??0,adaptive?expectedPolls:0);
  report.checks.thinkingPolls=expectedPolls;
  report.scenario.thinkingPollsPerVirtualSecond=expectedPolls*1000/think;
  for(let attempt=0;attempt<9;attempt++)for(let half=0;half<2;half++){
    if(attempt||half)await advance(half?600:1800,'pollPlaying');
    const jobs=rooms.map(room=>{
      const step=room.actions[attempt],p=room.seats[attempt<=room.split?0:1];
      assert.equal(room.view.turn,p.seat);
      return {p,room,step,cell:step.cells[half],rev:room.view.rev}
    });
    const stale=jobs.filter(j=>j.p.seen.rev!==j.rev).map(j=>j.p);
    const updates=await wave('pollBeforeTake',stale,poll);
    stale.forEach((p,i)=>sameView(p,updates[i]));
    const retries=attempt===0&&half===0?jobs.filter((_,i)=>!(i%20)):[];
    const responses=await wave('take',jobs.concat(retries),j=>duel(j.p,'take',{
      rev:j.p.seen.rev,cell:j.cell,...(adaptive?{room:j.p.seen.room}:{})}));
    retries.forEach((_,i)=>assert.deepEqual(responses[i*20],responses[jobs.length+i]));
    if(retries.length)report.checks.duplicateTaps=retries.length;
    jobs.forEach(({room,p,step,cell,rev},i)=>{
      const v=responses[i],by=p.seat;
      assert.equal(v.rev,rev+1);assert.equal(v.me,by);
      if(!half)room.board[cell]=step.ids[0];
      else{
        const points=step.match?gain(step.ids[0]):{d:0,c:0};
        assert.deepEqual(v.event,{...step,by,rev:rev+1,gain:points});
        for(const pos of step.cells)room.board[pos]=step.match?-1:null;
        if(step.match){
          room.pairs[by]++;
          for(const k of ['d','c'])room.scores[by][k]+=points[k];
        }
      }
      assert.equal(v.turn,half&&!step.match?1-by:by);
      assert.deepEqual(v.cards,room.board);assert.deepEqual(v.scores,room.scores);assert.deepEqual(v.pairs,room.pairs);
      assert.equal(v.state,attempt===8&&half===1?'finished':'playing');
      room.view=v;schedule(p,v);
    });
  }
  const finals=await wave('finalSync',players,poll);
  players.forEach((p,i)=>sameView(p,finals[i]));
  const outcomes={first:0,second:0,tie:0};
  for(const r of rooms){
    const v=r.view;
    assert.equal(v.reason,'complete');assert(v.cards.every(id=>id===-1));
    const [a,b]=r.scores;
    const diff=r.pairs[0]-r.pairs[1]||a.d+a.c-b.d-b.c;
    const winner=diff===0?-1:diff>0?0:1;
    assert.equal(v.winner,winner);
    outcomes[['tie','first','second'][winner+1]]++;
  }
  report.checks.completedDuels=rooms.length;report.checks.outcomes=outcomes;
  assert.equal(db.prepare("SELECT count(*) n FROM duel_rooms WHERE state='finished' AND reason='complete'").get().n,rooms.length);
  assert.equal(db.prepare('SELECT count(*) n FROM scores').get().n,0);
}

function solo(p,index){
  const runId=uuid(index+count+1),score={name:p.name,d:0,c:0,moves:0};
  const levels=decks.map((deck,j)=>{
    const cells=fixture(j,runId),attempts=[];
    let streak=0;
    deck.forEach((id,k)=>{
      if(k<deck.length-1&&(k+index+j)%(index%7+2)===0){
        attempts.push([cells(id)[0],cells(deck[k+1])[0]]);
        streak=0;
      }
      const points=gain(id,++streak);
      score.d+=points.d;score.c+=points.c;
      attempts.push(cells(id));
    });
    score.moves+=attempts.length;
    return attempts;
  });
  return {body:{name:p.name,runId,levels},score};
}
async function rank(){
  const games=players.map(solo);
  const submit=g=>dispatch('/scores',g.body);
  const saved=await wave('postSolo',games,submit);
  saved.forEach(({score},i)=>assert.deepEqual(score,games[i].score));
  const repeats=await wave('retrySolo',games.slice(0,Math.min(20,count)),submit);
  repeats.forEach(({score},i)=>assert.deepEqual(score,games[i].score));
  assert.equal(db.prepare('SELECT count(*) n FROM scores').get().n,count);
  const top={};
  for(const key of ['d','c']){
    const otherKey=key==='d'?'c':'d';
    top[key]=games.map(g=>g.score).sort((a,b)=>b[key]-a[key]||b[otherKey]-a[otherKey]||a.moves-b.moves).slice(0,50);
  }
  const sorts=Array.from({length:topReads},(_,i)=>i%2?'c':'d');
  const results=await wave('readLeaderboard',sorts,k=>dispatch('/scores?sort='+k));
  results.forEach(({scores},i)=>assert.deepEqual(scores,top[sorts[i]]));
  Object.assign(report.checks,{soloScores:games.length,duplicateScores:repeats.length,
    rankingsChecked:results.length,rowsPerRanking:top.d.length});
}
function finish(stats){
  const {latencies,...s}=stats;
  latencies.sort((a,b)=>a-b);
  const q=f=>Number(latencies[Math.ceil(latencies.length*f)-1].toFixed(2));
  return {...s,dbMs:+s.dbMs.toFixed(2),elapsedMs:+s.elapsedMs.toFixed(2),
    localWaveLatencyMs:{p50:q(.50),p95:q(.95),p99:q(.99),max:q(1)}};
}
async function main(){
  const started=performance.now();
  worker=(await import(pathToFileURL(join(root,'worker.mjs')).href)).default;
  const rooms=await admit();await play(rooms);await rank();
  assert.equal(networkCalls,0);assert(!dbError);
  const total=stats();
  for(const [name,details] of Object.entries(report.phases)){
    for(const k of Object.keys(total)){
      if(k==='latencies')total.latencies.push(...details.latencies);
      else if(k==='maxInFlight')total[k]=Math.max(total[k],details[k]);
      else total[k]+=details[k];
    }
    report.phases[name]=finish(details);
  }
  report.totals=finish(total);
  report.virtualMatchMs=now-Date.UTC(2026,0,1);
  report.wallMs=+(performance.now()-started).toFixed(2);
  report.maxRssMiB=+(process.resourceUsage().maxRSS/1024).toFixed(1);
  report.checks.externalRequests=networkCalls;report.passed=true;
  const json=JSON.stringify(report,null,2)+'\n';
  if(values.out)writeFileSync(resolve(values.out),json);
  process.stdout.write(json);
}
main().catch(e=>{console.error(dbError||e);process.exitCode=1}).finally(()=>{
  db.close();Date.now=real.now;Math.random=real.random;globalThis.fetch=real.fetch;
});
