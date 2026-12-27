'use strict';
/*
 * Node 24, no dependencies. Run with the directory containing worker.mjs and SQL:
 *   node scale-http.cjs ./server/snow-pairs
 *   node scale-http.cjs ./server/snow-pairs --clients=2000 --seconds=60 --ramp=10
 *   node scale-http.cjs ./server/snow-pairs --smoke
 * The client and HTTP server share one process. This tests localhost with a
 * temporary SQLite file. It cannot measure production D1 throughput or quotas.
 * The measured window uses separate client timers. The finish phase, if enabled,
 * only verifies the final state and deliberately speeds up reactions, never locks.
 */
const http = require('node:http');
const {randomUUID} = require('node:crypto');
const {DatabaseSync} = require('node:sqlite');
const {performance,monitorEventLoopDelay} = require('node:perf_hooks');
const {once} = require('node:events');
const {setTimeout:sleep} = require('node:timers/promises');
const {mkdtempSync,readFileSync,readdirSync,rmSync,rmdirSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join,resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

const args=process.argv.slice(2), smoke=args.includes('--smoke');
const dir=resolve(args.find(x=>!x.startsWith('--'))||__dirname);
function option(key,def,min,max) {
  const x=Number(args.find(x=>x.startsWith('--'+key+'='))?.split('=')[1]??def);
  assert(Number.isInteger(x)&&x>=min&&x<=max,'Invalid --'+key);
  return x;
}
const count=option('clients',smoke?20:2000,2,10000);
assert.equal(count%2,0,'Use an even number of players');
const duration=option('seconds',smoke?4:60,1,600)*1000;
const ramp=option('ramp',smoke?1:10,1,120)*1000;
const drain=args.includes('--drain')||(!smoke&&!args.includes('--no-drain'));
const host='127.0.0.1';
const stamp=()=>performance.now();
const rand=(x,y)=>x+Math.random()*(y-x);
const round=x=>Math.round(x*100)/100;
const pick=list=>list[Math.floor(Math.random()*list.length)];
const players=Array.from({length:count},(_,i)=>({
  key:randomUUID(), name:'Игрок '+String(i+1).padStart(5,'0'), seen:new Map(),
  state:null,lockUntil:0,turns:0,polls:0
}));
const byName=new Map(players.map(p=>[p.name,p]));
const rounds=new Map(), samples=[], buckets=[], errors=[];
let activeStart=Infinity, activeEnd=Infinity,firstDone=Infinity,errCount=0,donePlayers=0;
let port,agent;
function reportError(kind,e) {
  errCount++;
  if(errors.length<8)errors.push([kind,String(e?.message||e).slice(0,200)]);
}
function phase(t) { return t<activeStart?'admission':t<activeEnd?'active':'finish'; }
function percentile(sorted,q) {
  return sorted.length?round(sorted[Math.ceil(sorted.length*q)-1]):null
}
function metrics(rows,elapsed) {
  const sorted=rows.map(x=>x.ms).sort((a,b)=>a-b);
  return {requests:rows.length,rps:round(rows.length*1000/elapsed),
    p50:percentile(sorted,.5),p95:percentile(sorted,.95),p99:percentile(sorted,.99),
    max:percentile(sorted,1),failed:rows.filter(x=>x.code!==200).length}
}
function report(label,elapsed) {
  const rows=samples.filter(x=>x.phase===label);
  const summary={phase:label,seconds:round(elapsed/1000),...metrics(rows,elapsed)};
  for(const name of new Set(rows.map(x=>x.op)))summary[name]=metrics(rows.filter(x=>x.op===name),elapsed);
  summary.same=rows.filter(x=>x.same).length;
  summary.sql=rows.reduce((n,x)=>n+x.sql,0);
  summary.sqlWrites=rows.reduce((n,x)=>n+x.writes,0);
  summary.status=Object.fromEntries([...new Set(rows.map(x=>x.code))].map(k=>[k,rows.filter(x=>x.code===k).length]));
  console.log(JSON.stringify(summary));
}

// D1 binding adapter. Calls within a batch execute in a single transaction.
// Metadata counts executed SQL statements and writes, not billed D1 rows.
function storage(filename) {
  const db=new DatabaseSync(filename), statements=new Map();
  db.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA foreign_keys=ON;');
  const migrations=readdirSync(dir).filter(n=>n.endsWith('.sql')).sort();
  assert(migrations.length,'No schema in '+dir);
  for(const name of migrations)db.exec(readFileSync(join(dir,name),'utf8'));
  const api=stats=>{
    function prepare(text,values=[]) {
      let stmt=statements.get(text);
      if(!stmt){stmt=db.prepare(text);statements.set(text,stmt)}
      function execute(kind) {
        stats.sql++;
        const write=/^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(text);
        if(write)stats.writes++;
        if(kind==='first')return stmt.get(...values)??null;
        let results=[],changes=0;
        if(stmt.columns().length){
          results=stmt.all(...values);
          if(write)changes=results.length
        }else changes=stmt.run(...values).changes;
        return {success:true,results,meta:{changes}}
      }
      return {
        bind(...args){return prepare(text,args)},
        run:async()=>execute(),all:async()=>execute(),
        first:async column=>{const row=execute('first');return column?row?.[column]??null:row},
        raw:async()=>execute().results.map(x=>Object.values(x)),
        execute
      }
    }
    const binding={prepare,async batch(list){
      db.exec('BEGIN IMMEDIATE');
      try{const rows=list.map(x=>x.execute());db.exec('COMMIT');return rows}
      catch(e){db.exec('ROLLBACK');throw e}
    }};
    binding.withSession=()=>binding;
    return binding
  };
  return {api,close:()=>db.close()}
}
function localServer(worker,store){
  const server=http.createServer(async (req,res)=>{
    const stats={sql:0,writes:0};
    try{
      assert.equal(req.socket.remoteAddress,host);
      assert.equal(req.method,'POST');assert.equal(req.url,'/duel');
      const buf=[];for await(const chunk of req)buf.push(chunk);
      const request=new Request('http://'+host+':'+port+'/duel',
        {method:'POST',headers:req.headers,body:Buffer.concat(buf)});
      const result=await worker.fetch(request,{DB:store.api(stats)},{
        waitUntil(p){Promise.resolve(p).catch(e=>reportError('background',e))}
      });
      const body=Buffer.from(await result.arrayBuffer());
      res.writeHead(result.status,{...Object.fromEntries(result.headers),
        'content-length':body.length,'x-test-sql':stats.sql,'x-test-writes':stats.writes});
      res.end(body);
    }catch(e){
      reportError('server',e);
      if(!res.headersSent)res.writeHead(500);
      res.end('{}');
    }
  });
  server.keepAliveTimeout=12000;
  return server;
}

// No fetch() to production. Only an explicit local socket with a numeric IPv4 address.
async function send(p,op,extra={}) {
  const start=stamp(),sample={phase:phase(start),op,code:0,sql:0,writes:0};
  const json=JSON.stringify({op,key:p.key,...extra});
  try {
    const data=await new Promise((ok,fail)=>{
      const req=http.request({hostname:host,port,agent,method:'POST',path:'/duel',
        headers:{'content-type':'application/json','content-length':Buffer.byteLength(json),
          origin:'https://heybomo.github.io'}},res=>{
        sample.code=res.statusCode;
        sample.sql=Number(res.headers['x-test-sql']||0);
        sample.writes=Number(res.headers['x-test-writes']||0);
        let text='';res.setEncoding('utf8');
        res.on('data',s=>{text+=s});
        res.on('error',fail);
        res.on('end',()=>{
          try{
            const value=JSON.parse(text);
            if(sample.code!==200)throw Error(op+' HTTP '+sample.code+' '+(value.error||''));
            ok(value)
          }catch(e){fail(e)}
        })
      });
      req.on('error',fail);req.setTimeout(8500,()=>req.destroy(Error('Request timeout')));
      req.end(json);
    });
    sample.same=data.same===true;
    return data;
  }finally{
    sample.ms=stamp()-start;samples.push(sample);
    if(sample.phase==='active')buckets[Math.floor((start-activeStart)/1000)]++;
  }
}
function remember(p,index,id) {
  assert(Number.isInteger(id)&&id>=0&&id<=17);
  if(p.seen.has(index))assert.equal(p.seen.get(index),id,'A revealed face changed');
  p.seen.set(index,id)
}
const faces=['c3','d4','c3','d4','c3','d4','c3','d4','d2','d5','d3','c2','c4','c5','c2','c2','c3','d4'];
function score(id){
  const [k,n]=faces[id];return {d:0,c:0,[k]:Number(n)}
}
function checkMove(p,cell,old,s) {
  assert.equal(old.me,old.turn);assert.equal(old.cards[cell],null);
  assert(s.rev>old.rev,'A valid take was not accepted');
  const opened=old.cards.findIndex(id=>id!==null&&id>=0);
  const cards=[...old.cards];
  const pairs=[...old.pairs],scores=old.scores.map(x=>({...x}));
  if(opened===-1){
    assert(Number.isInteger(s.cards[cell])&&s.cards[cell]>=0);
    cards[cell]=s.cards[cell];assert.equal(s.turn,old.me);
    assert.deepEqual(s.event??null,old.event??null,'First flip lost the last pair event');
  }else{
    const e=s.event;assert(e,'No pair event');assert.equal(e.rev,s.rev);
    assert.equal(e.by,old.me);assert.deepEqual(e.cells,[opened,cell]);
    assert.equal(e.ids[0],cards[opened]);assert.equal(e.match,e.ids[0]===e.ids[1]);
    const gain=e.match?score(e.ids[0]):{d:0,c:0};
    assert.deepEqual(e.gain,gain);
    assert.equal(s.turn,e.match?old.me:1-old.me);
    cards[opened]=cards[cell]=e.match?-1:null;
    pairs[old.me]+=Number(e.match);
    for(const k of ['d','c'])scores[old.me][k]+=gain[k];
    const what=e.match?'hits':'misses';
    p.round[what]++;
    if(stamp()<activeEnd)p.round['active'+what]++;
    p.turns++
  }
  assert.deepEqual(s.cards,cards);assert.deepEqual(s.pairs,pairs);assert.deepEqual(s.scores,scores);
}
function apply(p,s,op,cell) {
  const old=p.state;
  if(s.same===true){
    assert.equal(op,'poll');assert.equal(old.state,'playing');
    assert.equal(s.rev,old.rev);
    assert(Number.isFinite(s.leftMs)&&s.leftMs>=0);
    if(s.room!=null)assert.equal(s.room,old.room);
    return
  }
  assert(!('seed' in s||'key' in s||'a' in s||'b' in s),'Private room data exposed');
  assert.equal(s.names[s.me],p.name);
  assert(Number.isSafeInteger(s.rev)&&(!old||s.rev>=old.rev));
  assert([0,1].includes(s.turn)&&[0,1].includes(s.me));
  assert(Number.isFinite(s.lockMs)&&s.lockMs>=0);
  assert(Number.isFinite(s.remaining)&&s.remaining>=0);
  if(old?.room!=null&&old.state==='playing')assert.equal(s.room,old.room,'Unexpected room switch');
  if(s.state==='waiting'){assert(op==='queue'||op==='poll');p.state=s;return}
  assert(['playing','finished'].includes(s.state),'Unexpected state '+s.state);
  assert.equal(s.names.length,2);assert.notEqual(s.names[0],s.names[1]);
  assert(s.names.every(name=>byName.has(name)));
  const key=s.names.join('|');
  let round=rounds.get(key);
  if(!round)rounds.set(key,round={hits:0,misses:0,activehits:0,activemisses:0,states:new Map(),seats:new Set(),id:s.room});
  if(p.round)assert.equal(round,p.round);
  p.round=round;round.seats.add(p.name);assert.equal(s.room,round.id);
  assert.equal(s.cards.length,16);
  let removed=0,open=0;
  s.cards.forEach((v,i)=>{if(v===-1)removed++;else if(v!==null){open++;remember(p,i,v)}});
  assert(open<=1);assert.equal(s.pairs.length,2);
  assert.equal(removed,2*(s.pairs[0]+s.pairs[1]));
  if(s.event){
    assert(s.event.rev<=s.rev);
    s.event.cells.forEach((i,j)=>remember(p,i,s.event.ids[j]));
  }
  if(op==='take')checkMove(p,cell,old,s);
  const signature=JSON.stringify([s.cards,s.turn,s.scores,s.pairs,s.event,s.state,s.winner,s.reason]);
  if(round.states.has(s.rev))assert.equal(signature,round.states.get(s.rev),'Clients disagree on the same revision');
  else round.states.set(s.rev,signature);
  if(s.state==='finished'){
    assert.equal(removed,16);assert.equal(s.reason,'complete');
    const [a,b]=s.scores,margin=(s.pairs[0]-s.pairs[1])||(a.d+a.c-b.d-b.c);
    assert.equal(s.winner,margin>0?0:margin<0?1:-1);
    assert.equal(a.d+b.d,14);assert.equal(a.c+b.c,14);
    firstDone=Math.min(firstDone,stamp());donePlayers++;
  }
  p.lockUntil=stamp()+s.lockMs;p.state=s;
}
async function rpc(p,op,cell) {
  const s=p.state;
  const extra=op==='queue'?{name:p.name}:op==='take'?{cell,rev:s.rev}:{since:s.rev};
  if(s?.room!=null)extra.room=s.room;
  if(op==='poll')p.polls++;
  apply(p,await send(p,op,extra),op,cell)
}
// Each virtual player's strategy uses only faces returned to that player over HTTP.
function choose(p) {
  const a=p.state.cards,open=a.findIndex(v=>v!==null&&v>=0);
  const live=Array.from(a.keys()).filter(i=>a[i]===null);
  const unseen=live.filter(i=>!p.seen.has(i));
  if(open!==-1){
    const mate=live.find(i=>p.seen.get(i)===a[open]);
    if(mate!==undefined)return mate
  }else{
    const pair=live.find(i=>p.seen.has(i)&&live.some(j=>j!==i&&p.seen.get(i)===p.seen.get(j)));
    if(pair!==undefined)return pair;
  }
  return pick(unseen.length?unseen:live)
}
async function play(p) {
  while(p.state.state==='playing'){
    const s=p.state,own=s.turn===s.me,open=s.cards.some(id=>id!==null&&id>=0);
    const tail=stamp()>=activeEnd;
    if(tail&&!drain)return;
    if(stamp()>activeEnd+90000)throw Error('Finish phase timeout');
    const wait=Math.max(0,p.lockUntil-stamp());
    // Own moves clear the 10-second fallback poll timer, as in the game.
    const action=tail?rand(95,245):open?rand(1650,2850):rand(2450,4250);
    const poll=own?10000:tail?rand(370,570):open?rand(900,1200):rand(1500,2000);
    const take=own&&wait+action<poll;
    const delay=take?wait+action:poll;
    if(!drain&&stamp()+delay>=activeEnd){await sleep(Math.max(0,activeEnd-stamp()));return}
    await sleep(delay);
    if(!drain&&stamp()>=activeEnd)return;
    if(take)await rpc(p,'take',choose(p));
    else await rpc(p,'poll')
  }
}
async function test(){
  globalThis.fetch=async()=>{throw Error('External fetch is disabled')};
  const worker=(await import(pathToFileURL(join(dir,'worker.mjs')).href)).default;
  const folder=mkdtempSync(join(tmpdir(),'pairs-http-')),path=join(folder,'test.sqlite');
  let db,server,timer,lag;
  try{
    db=storage(path);server=localServer(worker,db);
    server.listen(0,host,2048);await once(server,'listening');port=server.address().port;
    agent=new http.Agent({keepAlive:true,maxSockets:256,maxFreeSockets:128});
    console.log(JSON.stringify({node:process.version,clients:count,host,port,rampSec:ramp/1000,activeSec:duration/1000,drain,storage:'temporary SQLite WAL NORMAL',latency:'HTTP round trip in ms'}));
    const begin=stamp();
    const joined=await Promise.allSettled(players.map(async (p,i)=>{
      await sleep(Math.max(0,begin+ramp*i/count-stamp()));
      await rpc(p,'queue');
      while(p.state.state==='waiting'){
        if(stamp()>begin+ramp+9000)throw Error('Unmatched player');
        await sleep(rand(1500,2000));await rpc(p,'poll')
      }
    }));
    for(const x of joined)if(x.status==='rejected')reportError('admission',x.reason);
    report('admission',stamp()-begin);
    assert.equal(errCount,0,'Admission failure');
    assert.equal(rounds.size,count/2);assert([...rounds.values()].every(r=>r.seats.size===2));
    const ids=[...rounds.values()].map(x=>x.id).filter(v=>v!=null);
    if(ids.length)assert.equal(new Set(ids).size,count/2);
    console.log(JSON.stringify({matchedRooms:rounds.size,publicRoomIds:ids.length}));
    lag=monitorEventLoopDelay({resolution:10});lag.enable();
    for(let i=0;i<duration/1000;i++)buckets.push(0);
    activeStart=stamp();activeEnd=activeStart+duration;
    const jobs=players.map(async p=>{try{await play(p)}catch(e){reportError('play',e)}});
    timer=setInterval(()=>console.log(JSON.stringify({elapsed:round((stamp()-activeStart)/1000),completedPlayers:donePlayers,errors:errCount,requests:samples.length})),15000);
    await sleep(duration);clearInterval(timer);lag.disable();
    const activeDone=donePlayers;
    await Promise.all(jobs);
    report('active',duration);
    const all=[...rounds.values()];
    const sum=k=>all.reduce((total,x)=>total+x[k],0);
    const hits=sum('activehits'),misses=sum('activemisses');
    console.log(JSON.stringify({activeHits:hits,activeMisses:misses,roomsWithMoves:all.filter(x=>x.activehits+x.activemisses>0).length,
      completedPlayersByWindowEnd:activeDone,firstCompletedSec:Number.isFinite(firstDone)?round((firstDone-activeStart)/1000):null,
      peakRps:Math.max(...buckets),eventLoopP99ms:round(lag.percentile(99)/1e6),perSecond:buckets}));
    if(drain)report('finish',stamp()-activeEnd);
    console.log(JSON.stringify({completedPlayers:donePlayers,totalHits:sum('hits'),totalMisses:sum('misses'),errors:errCount}));
    assert.equal(errCount,0,'Client or server failures');
    if(!smoke&&duration>=60000)assert(hits>0&&misses>0&&all.every(r=>r.activehits+r.activemisses>0));
    if(drain){assert.equal(donePlayers,count);assert(all.every(x=>x.hits===8))}
    console.log('PASS: local HTTP only. No external traffic or production load test.')
  }finally{
    clearInterval(timer);lag?.disable();
    if(errors.length)console.error(JSON.stringify(errors));
    agent?.destroy();
    if(server?.listening)await new Promise(resolve=>server.close(resolve));
    db?.close();
    for(const suffix of ['','-wal','-shm','-journal'])rmSync(path+suffix,{force:true});
    rmdirSync(folder)
  }
}
test().catch(e=>{console.error(e);process.exitCode=1});
