'use strict';
const boards=[[2,2],[2,3],[3,4],[4,4],[4,5],[5,6],[6,6]];
const heroes=[
 ['Медведь','c',3],['Зубр','d',4],['Аист','d',2],['Лиса','d',5],
 ['Заяц','d',3],['Манул','c',2],['Снежный барс','c',4],['Амурский тигр','c',5]
];
const species=[0,1,0,1,0,1,0,1,2,3,4,5,6,7,5,5,0,1];
// Every player sees the same reward mix at a given level.
const decks=[
 [0,1],
 [8,10,13],
 [3,8,12,9,13,11],
 [4,5,8,9,10,14,12,13],
 [0,1,2,3,8,9,10,15,12,13],
 [0,1,2,3,4,5,6,8,9,10,11,12,13,14,15],
 Array.from({length:18},(_,i)=>i)
];
function deal(levelIndex,runId){
 const faces=decks[levelIndex];
 let seed=1234567;
 for(const ch of runId+'-'+levelIndex)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 const cards=[...faces,...faces];
 for(let i=cards.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=Math.floor((seed/4294967296)*(i+1));
  [cards[i],cards[j]]=[cards[j],cards[i]]
 }
 return cards
}
function reward(id,streak){
 const [,kind,base]=heroes[species[id]];
 const count=base+(streak>=4?2:streak>=2?1:0);
 return kind==='d'?{d:count,c:0}:{d:0,c:count}
}

'use strict';

// Pure shared validation. No storage, network, browser or Node-specific APIs.


const MAX_LEVEL_MOVES = 500, MAX_MOVES = 2000, LEVEL_COUNT = 7;
const UUID4 = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const FIELDS = ['name','runId','levels'];

class BadRequest extends Error {
  constructor(status, text) {super(text); this.status = status;}
}
function check(condition, text, status = 400) {
  if (!condition) throw new BadRequest(status, text);
}
function playerKey(name) {
  return name.normalize('NFC').trim().replace(/ +/g,' ').toLowerCase();
}
function validate(game) {
  check(game && typeof game === 'object' && !Array.isArray(game) &&
    Object.keys(game).length === FIELDS.length && FIELDS.every(k => Object.hasOwn(game,k)),
    'Нужны только имя, идентификатор игры и ходы.');
  const {name, runId, levels} = game;
  check(typeof runId === 'string' && UUID4.test(runId), 'Неверный идентификатор игры.');
  check(typeof name === 'string' && name.trim() === name && Array.from(name).length <= 22 &&
    /^[\p{L}\p{M}\p{N} ._-]+$/u.test(name) && /[\p{L}\p{N}]/u.test(name),
    'Ник должен содержать от 1 до 22 знаков, включая букву или цифру.');
  check(Array.isArray(levels) && levels.length === LEVEL_COUNT, 'Пройдите все семь уровней.');
  let moves = 0;
  for (const stage of levels) {
    check(Array.isArray(stage) && stage.length > 0 && stage.length <= MAX_LEVEL_MOVES,
      'На каждом уровне должно быть от 1 до 500 попыток.');
    moves += stage.length;
    check(moves <= MAX_MOVES, 'За игру допускается до 2 000 попыток.');
    for (const pair of stage) {
      check(Array.isArray(pair) && pair.length === 2 && pair.every(Number.isSafeInteger) &&
        pair[0] >= 0 && pair[1] >= 0 && pair[0] !== pair[1],
        'В ходе нужны два разных индекса карточек.');
    }
  }
  return {name,runId,levels,moves};
}
function verify(payload) {
  const {name,runId,levels,moves}=validate(payload);
  let d=0, c=0;
  for (let level = 0; level < LEVEL_COUNT; level++) {
    const cards = deal(level,runId);
    if (!cards?.length || cards.length % 2 || !Array.from(cards).every(id =>
      Number.isInteger(id) && id >= 0 && id <= 17)) throw Error('Invalid rules.deal response');
    const removed = new Set();
    let streak = 0;
    for (const [a,b] of levels[level]) {
      check(a < cards.length && b < cards.length, 'Карточки за пределами поля.',422);
      check(!removed.has(a) && !removed.has(b), 'Эта пара уже собрана.',422);
      if (cards[a] !== cards[b]) {streak=0; continue;}
      removed.add(a); removed.add(b);
      const points = reward(cards[a],++streak);
      if (!points || ![points.d,points.c].every(v => Number.isSafeInteger(v) && v >= 0)) {
        throw Error('Invalid rules.reward response');
      }
      d += points.d; c += points.c;
    }
    check(removed.size === cards.length, 'Не все пары на уровне собраны.',422);
  }
  if (!Number.isSafeInteger(d) || !Number.isSafeInteger(c)) throw Error('Total outside safe range');
  return {name,d,c,moves};
}

const HOME='https://heybomo.github.io/soyuzny-winter/games/snow-triples/';
const official=new URL(HOME).origin;
const json=(result,status=200)=>new Response(JSON.stringify(result),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
 'Access-Control-Allow-Origin':official,'Access-Control-Allow-Methods':'GET,POST,OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600'
}});
async function readGame(request){
 if(!request.body||Number(request.headers.get('content-length'))>32768)throw new BadRequest(413,'Неверный размер партии');
 const stream=request.body.getReader(),data=new Uint8Array(new URL(request.url).pathname==='/duel'?1024:32768);
 let size=0;
 while(true){
  const {done,value}=await stream.read();if(done)break;
  if(size+value.length>data.length){await stream.cancel();throw new BadRequest(413,'Слишком много ходов')}
  data.set(value,size);size+=value.length
 }
 try{return JSON.parse(new TextDecoder().decode(data.subarray(0,size)))}catch{throw new BadRequest(400,'Ошибка данных')}
}
// Two-player rooms. D1 batch serializes admission. Only a public board is persisted.
const DUEL_QUEUE=20000, DUEL_INVITE=600000, DUEL_TURN=30000, DUEL_LOCK=1500;
const duelBoard=()=>({cards:Array(16).fill(null),scores:[{d:0,c:0},{d:0,c:0}],pairs:[0,0],lock:0});
const duelLast=`MAX(COALESCE((SELECT MAX(id) FROM duel_rooms WHERE a=?),0),
                     COALESCE((SELECT MAX(id) FROM duel_rooms WHERE b=?),0))`;
const duelFind=(db,key)=>db.prepare('SELECT * FROM duel_rooms WHERE id='+duelLast).bind(key,key);
const duelWait=r=>r.invite?DUEL_INVITE:DUEL_QUEUE;

function duelView(r,key,now){
 const stale=!r||r.state==='idle'||(r.state==='waiting'&&r.deadline<=now)||r.deadline<now-86400000;
 if(stale)return {state:'idle',me:0,turn:0,rev:0,names:['',''],remaining:0,lockMs:0,
   cards:Array(16).fill(null),pairs:[0,0],scores:[{d:0,c:0},{d:0,c:0}]};
 const {cards,scores,pairs,event,lock}=JSON.parse(r.board);
 const out={state:r.state,room:r.id,names:[r.name_a,r.name_b],me:r.a===key?0:1,turn:r.turn,rev:r.rev,
   cards,scores,pairs,lockMs:Math.max(0,lock-now),
   remaining:r.state==='finished'?0:Math.max(0,Math.ceil((r.deadline-Math.max(now,lock))/1000))};
 if(event)out.event=event;
 if(r.invite&&out.me===0&&r.state==='waiting')out.invite=r.invite;
 if(r.state==='finished'){out.winner=r.winner;out.reason=r.reason}
 return out
}

async function duelEnter(db,p,key,now){
 const name=p.name.normalize('NFC').replace(/ +/g,' ');
 const stmts=[];
 // Only expire the most recent membership. Old waiting rows can never revive.
 stmts.push(db.prepare(`UPDATE duel_rooms SET
    state=CASE state WHEN 'playing' THEN 'finished' ELSE 'idle' END,
    reason=CASE state WHEN 'playing' THEN 'timeout' END,
    winner=CASE state WHEN 'playing' THEN 1-turn END, rev=rev+1
    WHERE id=${duelLast} AND state IN ('waiting','playing') AND deadline<=?`).bind(key,key,now));
 // At most six new admissions per key per 30 s. Retries reuse the active room.
 const ready=`NOT EXISTS(SELECT 1 FROM duel_rooms WHERE id=${duelLast} AND state IN ('waiting','playing'))
   AND NOT EXISTS(SELECT 1 FROM duel_rooms WHERE (a=? OR b=?) AND started>? LIMIT 1 OFFSET 5)`;
 const args=[key,key,key,key,now-30000];
 if(p.op!=='create'){
   const filter=p.op==='join'?'invite=?':'invite IS NULL';
   // An invitation can predate the guest's last game. Promote this row to the
   // latest membership for both players. Its immutable seed identifies the room.
   stmts.push(db.prepare(`UPDATE duel_rooms SET id=(SELECT MAX(id)+1 FROM duel_rooms),
     b=?,name_b=?,state='playing',started=?,deadline=?,rev=MAX(rev+1,?)
     WHERE id=(SELECT id FROM duel_rooms WHERE state='waiting' AND ${filter}
       AND deadline>? AND a<>? ORDER BY deadline,id LIMIT 1) AND ${ready}`)
     .bind(key,name,now,now+DUEL_TURN,now*256,...(p.op==='join'?[p.invite]:[]),now,key,...args))
 }
 if(p.op!=='join'){
   const priv=p.op==='create';
   stmts.push(db.prepare(`INSERT INTO duel_rooms(seed,invite,a,name_a,state,started,deadline,rev,board)
     SELECT ?,?,?,?,'waiting',?,?,?,? WHERE ${ready}`).bind(
      crypto.randomUUID(),priv?crypto.randomUUID():null,key,name,now,
      now+(priv?DUEL_INVITE:DUEL_QUEUE),now*256,JSON.stringify(duelBoard()),...args))
 }
 if(Math.random()<0.03)stmts.push(db.prepare(`DELETE FROM duel_rooms WHERE id IN
   (SELECT id FROM duel_rooms WHERE deadline<? ORDER BY deadline LIMIT 80)`).bind(now-86400000));
 stmts.push(duelFind(db,key));
 const rows=await db.batch(stmts);
 const r=rows[rows.length-1].results[0];
 if(!r||!['waiting','playing'].includes(r.state)){
   if(p.op==='join')throw new BadRequest(409,'Приглашение недоступно. Проверьте ссылку или попросите новую.');
   throw new BadRequest(429,'Слишком много новых заявок. Подождите 30 секунд.')
 }
 if(p.op==='join'&&r.state==='waiting')throw new BadRequest(409,'Сначала отмените своё ожидание.');
 return r
}

function duelFlip(r,cell,now){
 const b=JSON.parse(r.board);
 if(now<b.lock||b.cards[cell]!==null)return false;
 const a=b.cards.findIndex(id=>id!==null&&id>=0),id=deal(3,r.seed)[cell];
 r.rev++;
 b.cards[cell]=id;
 if(a!==-1){
   const by=r.turn,first=b.cards[a],match=first===id;
   const gain=match?reward(id,1):{d:0,c:0};
   b.event={rev:r.rev,cells:[a,cell],ids:[first,id],by,match,gain};
   b.cards[a]=b.cards[cell]=match?-1:null;
   if(match){b.pairs[by]++;b.scores[by].d+=gain.d;b.scores[by].c+=gain.c}
   else r.turn=1-by;
   b.lock=now+DUEL_LOCK;
   r.deadline=b.lock+DUEL_TURN;
   if(b.pairs[0]+b.pairs[1]===8){
     const delta=b.pairs[0]-b.pairs[1]||b.scores[0].d+b.scores[0].c-b.scores[1].d-b.scores[1].c;
     r.state='finished';r.winner=delta>0?0:delta<0?1:-1;r.reason='complete';r.deadline=now
   }
 }
 r.board=JSON.stringify(b);
 return true
}

async function duelStep(db,p,key){
 // Room numbers are only routing hints. Check membership on every lookup.
 // A waiting room receives a new id on admission. Fall back to the latest
 // membership if it moved or the client is reconnecting.
 let r;
 if(Number.isSafeInteger(p.room)&&p.room>0){
   r=await db.prepare("SELECT * FROM duel_rooms WHERE id=? AND (a=? OR b=?) AND state IN ('playing','waiting')").bind(p.room,key,key).first();
 }
 if(!r)r=await duelFind(db,key).first();
 for(let tries=0;r&&tries<4;tries++){
   const now=Date.now(), me=r.a===key?0:1;
   if(r.state==='idle'||r.state==='finished')break;
   if((p.op==='take'||p.op==='leave')&&p.room!==undefined&&p.room!==r.id)break;
   if(p.op==='leave'&&p.waitingOnly&&(r.state!=='waiting'||p.rev!==r.rev))break;
   const prior=r.rev;
   if(r.state==='playing'&&r.deadline<=now){
     r.state='finished';r.winner=1-r.turn;r.reason='timeout';r.rev++
   }else if(p.op==='leave'){
     if(r.state==='waiting')r.state='idle';
     else{r.state='finished';r.winner=1-me;r.reason='left'}
     r.rev++;r.deadline=now
   }else if(r.state==='waiting'){
     const ttl=duelWait(r);
     if(p.op!=='poll'||r.deadline<=now||r.deadline>now+ttl*0.65)break;
     const deadline=now+ttl;
     const ping=await db.prepare(`UPDATE duel_rooms SET deadline=? WHERE seed=? AND rev=?
       AND state='waiting' AND deadline=?`).bind(deadline,r.seed,prior,r.deadline).run();
     if(ping.meta.changes){r.deadline=deadline;break}
     r=await duelFind(db,key).first();continue
   }else if(p.op!=='take'||p.rev!==prior||me!==r.turn||!duelFlip(r,p.cell,now))break;
   const result=await db.prepare(`UPDATE duel_rooms SET state=?,turn=?,deadline=?,rev=?,board=?,winner=?,reason=?
     WHERE seed=? AND rev=?`).bind(r.state,r.turn,r.deadline,r.rev,r.board,r.winner,r.reason,r.seed,prior).run();
   if(result.meta.changes)break;
   const next=await duelFind(db,key).first(),same=next?.seed===r.seed;
   r=next;
   if(!same||p.op==='take')break
 }
 return r
}

async function duelRequest(request,env){
 try{
   if(request.method!=='POST')return json({error:'Нужен POST.'},405);
   if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({error:'Нужен JSON.'},415);
   const p=await readGame(request);
   if(!p||typeof p.key!=='string'||!UUID4.test(p.key)||
     !['queue','create','join','take','leave','poll'].includes(p.op))throw new BadRequest(400,'Некорректная заявка.');
   const enter=['queue','create','join'].includes(p.op);
   if(enter&&(typeof p.name!=='string'||p.name.trim()!==p.name||Array.from(p.name).length>22||
      !/^[\p{L}\p{M}\p{N} ._-]+$/u.test(p.name)||!/[\p{L}\p{N}]/u.test(p.name)))
     throw new BadRequest(400,'Укажите ник от 1 до 22 символов.');
   if(p.op==='join'&&(typeof p.invite!=='string'||!UUID4.test(p.invite)))
     throw new BadRequest(400,'Проверьте код приглашения.');
   if(p.op==='take'&&(!Number.isInteger(p.cell)||p.cell<0||p.cell>15||!Number.isSafeInteger(p.rev)||p.rev<0))
     throw new BadRequest(400,'Некорректный ход.');
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p.key));
   const key=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
   const r=enter?await duelEnter(env.DB,p,key,Date.now()):await duelStep(env.DB,p,key);
   const stamp=Date.now();
   if(p.op==='poll'&&r?.state==='playing'&&p.room===r.id&&p.since===r.rev&&r.deadline>stamp){
     return json({same:true,rev:r.rev,leftMs:r.deadline-stamp})
   }
   return json(duelView(r,key,stamp))
 }catch(e){
   return e instanceof BadRequest?json({error:e.message},e.status):json({error:'Дуэль пока недоступна.'},503)
 }
}

// Only finished public leaderboards live in the isolate cache. Never retain
// request data, D1 promises, session keys or private room state between requests.
const leaders=new Map();
async function ranking(db,k){
 const hit=leaders.get(k);
 if(hit&&Date.now()-hit.at<3000)return hit.data;
 const order=(k==='c'?'c DESC, d DESC':'d DESC, c DESC')+', moves, at, run_id';
 // Walk the global ranking index in order. The per-player index selects
 // the best attempt, with exactly the same deterministic tie-break as before.
 const sql='SELECT name,d,c,moves FROM scores AS s INDEXED BY scores_rank_'+k+
  ' WHERE s.run_id=(SELECT t.run_id FROM scores AS t WHERE t.player=s.player ORDER BY '+order+' LIMIT 1)'+
  ' ORDER BY '+order+' LIMIT 50';
 const {results}=await db.prepare(sql).all();
 const data={scores:results};
 leaders.set(k,{at:Date.now(),data});
 return data
}

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/')return Response.redirect(HOME+'#leaders',302);
  if(url.pathname!=='/scores'&&url.pathname!=='/duel')return json({error:'Not found'},404);
  const origin=request.headers.get('Origin');
  if(origin&&origin!==official&&origin!==url.origin)return json({error:'Origin not allowed'},403);
  if(request.method==='OPTIONS')return json({ok:true});
  if(url.pathname==='/duel')return await duelRequest(request,env);
  try{
   if(request.method==='GET'){
    const sort=url.searchParams.get('sort')==='c'?'c':'d';
    return json(await ranking(env.DB,sort))
   }
   if(request.method!=='POST')return json({error:'Method not allowed'},405);
   if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({error:'Expected JSON'},415);
   const payload=await readGame(request);
   const {name,d,c,moves}=verify(payload);
   const id=payload.runId;
   const [,saved]=await env.DB.batch([
     env.DB.prepare('INSERT INTO scores(run_id,player,name,d,c,moves,at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(run_id) DO NOTHING').bind(id,playerKey(name),name,d,c,moves,Date.now()),
     env.DB.prepare('SELECT name,d,c,moves FROM scores WHERE run_id=?').bind(id)
   ]);
   const score=saved.results[0];
   if(score.name!==name||score.c!==c||score.d!==d||score.moves!==moves)return json({error:'Этот результат уже опубликован.'},409);
   leaders.clear();
   return json({score})
  }catch(e){
   return e instanceof BadRequest?json({error:e.message},e.status):json({error:'Рейтинг пока недоступен.'},503)
  }
 }
};
