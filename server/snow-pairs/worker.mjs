'use strict';
const boards=[[2,2],[2,3],[3,4],[4,4],[4,5],[5,6],[6,6]];
const heroes=[
 ['Медведь','c',3],['Зубр','d',4],['Аист','d',2],['Лиса','c',4],
 ['Заяц','d',3],['Манул','c',2],['Снежный барс','d',5],['Амурский тигр','c',5]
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
 const stream=request.body.getReader(),data=new Uint8Array(32768);
 let size=0;
 while(true){
  const {done,value}=await stream.read();if(done)break;
  if(size+value.length>data.length){await stream.cancel();throw new BadRequest(413,'Слишком много ходов')}
  data.set(value,size);size+=value.length
 }
 try{return JSON.parse(new TextDecoder().decode(data.subarray(0,size)))}catch{throw new BadRequest(400,'Ошибка данных')}
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/')return Response.redirect(HOME+'#leaders',302);
  if(url.pathname!=='/scores')return json({error:'Not found'},404);
  const origin=request.headers.get('Origin');
  if(origin&&origin!==official&&origin!==url.origin)return json({error:'Origin not allowed'},403);
  if(request.method==='OPTIONS')return json({ok:true});
  try{
   if(request.method==='GET'){
    const order=url.searchParams.get('sort')==='c'?'c DESC, d DESC':'d DESC, c DESC';
    const sql='SELECT name,d,c,moves FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY player ORDER BY '+order+', moves, at, run_id) AS rn FROM scores) WHERE rn=1 ORDER BY '+order+',moves,at,run_id LIMIT 50';
    const {results}=await env.DB.prepare(sql).all();
    return json({scores:results})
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
   return json({score})
  }catch(e){
   return e instanceof BadRequest?json({error:e.message},e.status):json({error:'Рейтинг пока недоступен.'},503)
  }
 }
};
