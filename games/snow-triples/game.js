(()=>{
'use strict';
const $=s=>document.getElementById(s);
const field=$('board'),dialog=$('modal'),audio=window.Chimes;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const PORTRAITS='faces.webp';
const asset=new Image();
const art=[
 // The illustration is an unmodified sprite sheet from slide 3. Each viewport
 // defines the frame and contour for one portrait in the original coordinates.
 ['Медведь смеётся','#ffc050','#fff0ad','#b2701c',633,1024,296,
 'M471 1025L471 972Q495 950 521 933Q522 918 531 902L526 889 527 875 522 885 538 838C499 847 520 779 553 805L564 793Q575 769 600 777L618 775 632 768Q654 752 673 779Q687 754 707 778Q719 792 703 802L737 840 731 836 746 866 741 862 749 884Q759 894 763 906Q792 922 819 944L819 1025Z'],
 ['Зубр гордится','#68dbff','#c6f7ff','#2085c6',1576,710,305,
 'M1363 710Q1375 670 1400 651L1455 612 1472 597 1484 554Q1446 554 1485 520Q1446 516 1469 460Q1476 450 1476 468Q1478 489 1498 481Q1525 445 1557 443Q1593 424 1633 444Q1638 440 1631 428Q1629 420 1640 428Q1675 453 1654 477Q1696 479 1677 500L1682 518Q1692 530 1688 539L1686 557 1687 579Q1754 599 1776 649Q1781 643 1786 658Q1799 668 1790 678L1806 710Z'],
 ['Медведь сердится','#ff8683','#ffd0a9','#bf4155',250,1024,296,
 'M76 1025 76 948Q102 927 128 911L138 884 138 874 142 852 136 861 166 803Q135 790 158 769Q179 747 193 776Q234 764 250 771Q264 765 306 776Q321 745 342 772Q361 796 332 803L362 862 355 855 362 886 372 911Q399 927 424 948L424 1025Z'],
 ['Зубр задумался','#bda2ff','#f2dcff','#7351bf',1618,1021,306,
 'M1355 1023L1355 973Q1369 920 1402 900L1455 869 1477 855Q1526 784 1559 771Q1592 732 1582 763Q1621 752 1636 760Q1670 756 1699 788Q1709 785 1706 768Q1708 759 1716 778Q1726 798 1714 813Q1721 833 1722 850L1703 852Q1706 873 1704 894Q1747 915 1765 978Q1771 976 1772 987L1778 1001 1770 1010 1776 1023Z'],
 ['Медведь улыбается','#7aebc7','#dbffe7','#199993',250,693,294,
 'M76 694 76 619Q101 598 128 581L138 556 138 542 143 525 136 533 167 473Q136 461 156 440Q179 418 193 447Q235 436 250 442Q266 436 306 447Q322 416 342 442Q361 464 332 473L362 533 355 526 363 556 373 581Q402 601 424 619L424 694Z'],
 ['Зубр спокоен','#8eb1ff','#dbf0ff','#3856b2',1104,709,301,
 'M875 709L882 695Q868 689 882 673Q883 659 892 664Q906 616 944 599L1017 556 1028 518Q1006 542 982 515Q990 499 1013 495Q973 480 1008 432Q1019 422 1015 436Q1010 456 1029 461Q1057 432 1089 433L1105 436Q1114 431 1132 434Q1161 439 1181 462Q1202 459 1195 433Q1196 425 1205 435Q1236 477 1194 495Q1212 496 1226 516Q1204 543 1179 519L1185 556 1266 601Q1299 620 1310 663Q1318 661 1319 676Q1330 689 1318 696L1325 709Z'],
 ['Медведь хмурится','#ff96cf','#ffe1ec','#af437b',647,693,294,
 'M471 694 471 619Q496 598 524 581L533 556 533 542 538 525 531 533 562 473Q531 461 551 440Q574 418 588 447Q630 436 645 442Q661 436 701 447Q717 416 737 442Q756 464 727 473L757 533 750 526 758 556 768 581Q797 601 819 619L819 694Z'],
 ['Зубр рычит','#fe9563','#ffd49b','#c45e35',1104,1024,295,
 'M875 1025L890 978Q877 968 891 956Q893 943 900 944Q919 890 952 877L993 856 981 843Q992 833 1012 834Q978 815 1011 775Q1021 764 1017 779Q1013 792 1022 798Q1045 771 1075 766Q1085 761 1098 766Q1108 761 1120 766Q1146 767 1168 793Q1180 788 1173 768Q1176 761 1186 775Q1212 810 1178 825Q1199 823 1209 834L1200 846 1262 877Q1292 894 1307 940Q1316 939 1316 952Q1328 967 1318 973L1327 1025Z']
];
const sprites=[];
function makePortrait(i){
 const a=art[i],c=document.createElement('canvas'),ctx=c.getContext('2d');
 c.width=420;c.height=400;
 const k=400/a[6];ctx.setTransform(k,0,0,k,210-k*a[4],400-k*a[5]);
 const path=new Path2D(a[7]);ctx.save();ctx.clip(path);ctx.drawImage(asset,0,0);ctx.restore();
 ctx.strokeStyle='#211520';ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.stroke(path);
 return c
}
function copyPhoto(n,c){
 c.width=420;c.height=400;c.getContext('2d').drawImage(sprites[n],0,0);
}
function get(key,initial){try{return localStorage.getItem('soyuzny.ny.v1.'+key)??initial}catch{return initial}}
function save(key,v){try{localStorage.setItem('soyuzny.ny.v1.'+key,String(v))}catch{}}
let sound=get('sound','off')==='on',timed=get('mode','timed')==='timed';
const seed=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]||1}catch{return Date.now()>>>0}};
let rng=0,currentSeed=1;
function random(){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296}
function shuffle(a){
 const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b
}
const COUNT=12,seconds=60,el=[],lights=[];
let round=[],selected=[],hits=0,streak=0,points=0,rem=seconds*1000,last=0;
let state='waiting',locked=false,hints=3,missed=false,high=0,screen='',roundToken=0;
let fadeHint;
function note(msg){$('ann').textContent=msg}
function sfx(name,k){if(sound){audio.set(true);audio.play(name,k)}}
function changeSound(){
 $('sound').querySelector('use').setAttribute('href',sound?'#i-sound':'#i-muted');
 $('sound').title=sound?'Выключить звук':'Включить звук';
 $('sound').setAttribute('aria-label',$('sound').title);
 $('sound').setAttribute('aria-pressed',String(sound));
}
function mount(){
 if(el.length)return;
 for(let i=0;i<8;i++)sprites.push(makePortrait(i));
 for(let i=0;i<9;i++){
   const b=document.createElement('button');b.type='button';b.className='tile';
   b.innerHTML='<span class="portrait"><canvas aria-hidden="true"></canvas></span><span class="tick"><svg><use href="#i-check"/></svg></span>';
   field.append(b);el.push(b);
   b.addEventListener('click',()=>pick(i))
 }
 for(let i=0;i<COUNT;i++){const p=document.createElement('i');$('lights').append(p);lights.push(p)}
}
function draw(i,moved=0){
 const b=el[i],n=round[i],a=art[n];
 b.getAnimations().forEach(x=>x.cancel());
 b.className='tile';b.dataset.id=n;
 b.setAttribute('aria-label',(i+1)+'. '+a[0]);b.setAttribute('aria-pressed','false');
 b.style.setProperty('--bg',a[1]);b.style.setProperty('--light',a[2]);b.style.setProperty('--edge',a[3]);
 copyPhoto(n,b.querySelector('canvas'));
 if(moved>0&&!reduced.matches){
  b.animate([{translate:'0 '+(-Math.min(moved*70,155))+'%',opacity:.03,scale:'.84'},{translate:'0 4%',opacity:1,scale:'1',offset:.72},{translate:'0 0',opacity:1}],{duration:280,easing:'ease-out'})
 }
}
function bestKey(){return timed?'high':'relaxedHigh'}
function bump(elem){if(!reduced.matches)elem.animate([{scale:1.2,color:'#ffdb63'},{scale:1}],{duration:300,easing:'ease-out'})}
function updateHUD(){
 $('matched').textContent=hits;$('score').textContent=points.toLocaleString('ru-RU');$('best').textContent=high.toLocaleString('ru-RU');
 $('hints').textContent=hints;$('hint').disabled=!hints||state==='done';
 $('hint').setAttribute('aria-label','Подсказка, осталось '+hints);
 lights.forEach((v,i)=>v.classList.toggle('on',i<hits));
 $('tip').classList.toggle('combo',streak>=2&&state==='playing');
 $('tip').textContent=state==='waiting'?(timed?'Время пойдёт с первого нажатия':'Игра без таймера'):(state==='done'?'Раунд завершён':streak>=2?'Подряд '+streak+'  ·  До цели '+(COUNT-hits):selected.length?'Выбрано '+selected.length+' из 3':'Соберите 12 троек'+(timed?' за минуту':''));
 renderTime()
}
let displayed='';
function renderTime(){
 const n=Math.ceil(Math.max(0,rem)/1000);
 const label=timed?String(n):'relaxed';if(displayed===label)return;displayed=label;
 $('timerLabel').textContent=timed?'Время':'Режим';
 $('clock').textContent=timed?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'∞';
 $('clock').parentElement.parentElement.classList.toggle('urgent',timed&&n<=10)
}
function step(t=performance.now()){
 if(state==='playing'&&!screen&&timed){
  rem=Math.max(0,rem-Math.max(0,t-last));last=t;
  if(rem<=0&&!locked){finish(false);return false}
  renderTime()
 }
 return true
}
function clearHint(){clearTimeout(fadeHint);el.forEach(b=>b.classList.remove('hinted'))}
function clearUI(){clearHint()}
function settle(){
 selected.forEach(i=>{el[i].classList.remove('selected');el[i].setAttribute('aria-pressed','false')});selected=[]
}
function reset(fresh=true){
 roundToken++;locked=false;clearUI();settle();if(dialog.open)dialog.close();screen='';
 state='waiting';high=Math.max(0,parseInt(get(bestKey(),'0'),10)||0);hits=streak=points=0;hints=3;missed=false;rem=seconds*1000;
 if(fresh)currentSeed=seed();rng=currentSeed;
 round=shuffle([0,0,0,1,1,1,2,2,3]);
 for(let i=0;i<9;i++)draw(i);
 updateHUD();wipeFx();note('Соберите 12 троек. Нажмите на три одинаковые картинки в любом месте поля.')
}
function begin(){
 if(state==='waiting'){state='playing';last=performance.now();updateHUD()}
}
function group(id,a=round){return a.map((n,i)=>n===id?i:-1).filter(i=>i>=0)}
function solutions(a=round){return [...new Set(a)].filter(id=>id!==null&&group(id,a).length>=3)}
function refill(chosen,oldID){
 // Compact each column, then generate only the vacancies. Never shuffle a surviving tile.
 const next=Array(9).fill(null),travel=Array(9).fill(0);
 for(let c=0;c<3;c++){
  let dst=c+6;
  for(let i=c+6;i>=0;i-=3)if(!chosen.includes(i)){next[dst]=round[i];travel[dst]=(dst-i)/3;dst-=3}
  for(let i=dst;i>=0;i-=3)travel[i]=1+Math.floor(dst/3)
 }
 const holes=shuffle(group(null,next));
 const k=Math.min(8,4+Math.floor(hits/2)),pool=Array.from({length:k},(_,i)=>i);
 // Introduce each new emotion as the round progresses.
 const fresh=(hits%2===0&&hits<=8)?k-1:-1;
 for(let t=0;t<45;t++){
   const trial=next.slice();
   holes.forEach((p,j)=>trial[p]=j===0&&fresh>=0?fresh:pool[Math.floor(random()*k)]);
   const groups=solutions(trial);
   if(groups.length&&group(oldID,trial).length<3&&groups.every(x=>group(x,trial).length<=4)&&(hits<4||new Set(trial).size>=4)){
      round=trial;return travel
   }
 }
 // Fallback guarantees a solution even for six unique survivors.
 const id=shuffle(next.filter(x=>x!==null&&x!==oldID))[0]??(oldID+1)%k;
 for(const p of holes)next[p]=group(id,next).length<3?id:shuffle(pool.filter(x=>x!==id&&x!==oldID))[0];
 round=next;return travel
}
function pick(i){
 if(screen||locked||state==='done'||!el[i]||!step())return;
 begin();if(!el[i].classList.contains("hinted"))clearHint();
 const id=round[i];
 if(selected.includes(i)){
  el[i].classList.remove('selected');el[i].setAttribute('aria-pressed','false');selected=selected.filter(p=>p!==i);updateHUD();return
 }
 if(selected.length&&round[selected[0]]!==id){
  settle();streak=0;missed=true;sfx('miss');
 }
 selected.push(i);el[i].classList.add('selected');el[i].setAttribute('aria-pressed','true');sfx('tap',selected.length-1);updateHUD();
 if(selected.length===3)pop(id)
}
function pop(id){
 const token=roundToken,chosen=selected.slice();
 clearHint();locked=true;streak++;const award=100+25*(Math.min(streak,5)-1);points+=award;hits++;
 const final=hits===COUNT;
 if(final){state='celebrating';if(timed)points+=Math.ceil(rem/1000)*10}
 updateHUD();bump($('score'));note('Тройка! '+hits+' из 12. Счёт '+points+'.');
 chosen.forEach(i=>{el[i].classList.add('hit');burst(el[i],art[id][1])});
 plus(award);sfx(hits%4===0&&!final?'stage':'pop',streak-1);
 setTimeout(()=>{
   if(token!==roundToken)return;
   settle();
   if(final){locked=false;finish(true);return}
   const motion=refill(chosen,id);
   for(let p=0;p<9;p++)if(motion[p])draw(p,motion[p]);
   locked=false;updateHUD();step();
 },reduced.matches?80:248);
}
function hint(){
 if(locked||screen||!hints||state==='done'||!step())return;
 begin();clearHint();
 const valid=solutions(),wanted=selected.length?round[selected[0]]:-1;
 const id=valid.includes(wanted)?wanted:valid[0];
 if(id===undefined)return;
 if(id!==wanted)settle();
 const triple=[...selected,...group(id).filter(i=>!selected.includes(i))].slice(0,3);
 hints--;streak=0;missed=true;triple.forEach(i=>el[i].classList.add('hinted'));sfx('tap',2);
 note('Подсказка. Кубики '+triple.map(i=>i+1).join(', ')+'.');updateHUD();fadeHint=setTimeout(clearHint,3500)
}
const body=$('modalBody'),actions=$('modalActions');
function action(label,fn,style='secondary',icon=''){
 const b=document.createElement('button');b.type='button';b.className=style;
 if(icon)b.innerHTML='<svg><use href="#i-'+icon+'"/></svg>';
 b.append(label);b.addEventListener('click',fn);actions.append(b);
 return b
}
function hide(){
 if(state==='done'){reset();return}
 last=performance.now();screen='';dialog.close()
}
function sheet(which,title,icon,content){
 screen=which;dialog.classList.toggle('won',which==='end'&&icon==='cup');clearHint();$('modalName').textContent=title;$('badge').querySelector('use').setAttribute('href','#i-'+icon);
 body.innerHTML=content;actions.replaceChildren();
 $('close').setAttribute('aria-label',which==='end'?'Вернуться к новой игре':'Закрыть окно');
}
function openSheet(){
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('.modalContent').scrollTop=0;
 actions.firstElementChild.focus({preventScroll:true})
}
function modeButton(){
 action(timed?'Начать без таймера':'Начать на время',()=>{timed=!timed;save('mode',timed?'timed':'relaxed');reset()})
}
function show(which){
 if(!el.length||screen||state==='celebrating'||state==='done'||!step())return;
 if(which==='help'){
   sheet('help','Как играть','snow','<div class="examples" aria-hidden="true"><canvas></canvas><canvas></canvas><canvas></canvas></div><p>Выберите <b>три одинаковые картинки</b> в любых местах поля. Кубики разобьются, сверху упадут новые.</p><p>Соберите <b>12 троек'+(timed?' за 60 секунд':'')+'</b>. Нажмите ещё раз, чтобы снять выбор.</p><p>За тройку получите <b>100 очков</b>. За каждую следующую подряд на 25 больше, до 200. Ошибка или подсказка прерывает серию.</p>'+(timed?'<p>Остаток времени даёт 10 очков за секунду. Таймер можно отключить в меню паузы.</p>':''));
   body.querySelectorAll('canvas').forEach(c=>copyPhoto(0,c));
   action('Понятно',hide,'primary')
 }else{
   sheet('pause','Пауза','pause','<p>Собрано троек <b>'+hits+' из 12</b></p><p>'+(timed?'Осталось времени <b>'+$('clock').textContent+'</b>':'Игра без таймера')+'</p>');
   action('Продолжить',hide,'primary');action('Начать заново',()=>reset(), 'secondary','redo');modeButton()
 }
 openSheet()
}
async function share(btn){
 const msg='Мой результат в игре «Снежные тройки» телеканала «Союзный» — '+points+' очков'+(timed?' за минуту':' без таймера')+'! Сколько наберёшь ты?';
 const url=/^https?:$/.test(location.protocol)?location.href.split(/[?#]/)[0]:'';
 if(navigator.share){
   try{await navigator.share({title:'Снежные тройки',text:msg,...(url?{url}:{})});return}catch(e){if(e.name==='AbortError')return}
 }
 const str=msg+(url?' '+url:'');
 if(screen!=='end')return;
 function fallback(){
   let input=$('shareText');
   if(!input){input=document.createElement('textarea');input.id='shareText';input.setAttribute('aria-label','Текст для отправки друзьям');input.readOnly=true;input.rows=4;actions.append(input)}
   input.value=str;input.focus();input.select();input.setSelectionRange(0,str.length);
   try{if(document.execCommand('copy')){input.remove();return true}}catch{}
   return false
 }
 try{await navigator.clipboard.writeText(str)}catch{if(!fallback()){btn.textContent='Выделите и скопируйте текст';return}}
 btn.textContent='Результат скопирован!'
}
function finish(win){
 if(state==='done')return;
 state='done';clearUI();const record=points>high;
 if(record){high=points;save(bestKey(),points)}
 const bonus=win&&timed?Math.ceil(rem/1000)*10:0;
 updateHUD();sfx(win?'win':'end');
 sheet('end',win?'С Новым годом!':'Время вышло',win?'cup':'clock',
   '<div class="scoreTotal">'+points.toLocaleString('ru-RU')+'</div><b>'+(record?'Новый рекорд!':'Очки за игру')+'</b><p>'+(win?'Все 12 троек собраны!':'Собрано троек <b>'+hits+' из 12</b>')+'</p>'+(bonus?'<div class="record">Бонус за скорость +'+bonus+'</div>':win&&!missed?'<div class="record">Ни одной ошибки!</div>':''));
 action('Играть ещё',()=>reset(),'primary','redo');
 const b=action('Поделиться результатом',()=>share(b),'secondary','share');
 if(!win&&timed)modeButton();
 const link=document.createElement('a');link.className='linkbutton';link.target='_blank';link.href='https://soyuzny.media/';link.rel='noopener noreferrer';
 link.innerHTML='<svg><use href="#i-live"/></svg>Смотреть эфир';actions.append(link);
 openSheet()
}
$('sound').addEventListener('click',()=>{sound=!sound;save('sound',sound?'on':'off');changeSound();if(sound)sfx('tap',2);else audio.mute()});
$('pause').addEventListener('click',()=>show('pause'));$('help').addEventListener('click',()=>show('help'));$('hint').addEventListener('click',()=>{if(el.length)hint()});
$('close').addEventListener('click',hide);
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()});
dialog.addEventListener('click',e=>{if(e.target===dialog&&screen!=='end')hide()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&state==='playing'&&!screen)show('pause');
 if(document.hidden)audio.mute()
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||screen||!el.length||e.repeat)return;
 if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();show('pause');return}
 if(/^[1-9]$/.test(e.key)){const i=+e.key-1;el[i].focus({preventScroll:true});pick(i);return}
 const i=el.indexOf(document.activeElement);
 if(i>=0&&e.key.startsWith('Arrow')){
   const r=Math.floor(i/3)*3,c=i%3,move={ArrowUp:(i+6)%9,ArrowDown:(i+3)%9,ArrowLeft:r+(c+2)%3,ArrowRight:r+(c+1)%3};
   if(move[e.key]!==undefined){e.preventDefault();el[move[e.key]].focus({preventScroll:true})}
 }
});

const sky=$('flakes').getContext('2d'),fx=$('effects').getContext('2d');
let flakes=[],pieces=[],w,h,prevT=0,frameID=0,dirty=false;
function size(){
 w=innerWidth;h=innerHeight;const d=Math.min(1.6,devicePixelRatio||1);
 for(const ctx of [sky,fx]){
  ctx.canvas.width=Math.round(w*d);ctx.canvas.height=Math.round(h*d);
  ctx.setTransform(d,0,0,d,0,0)
 }
 flakes=Array.from({length:Math.min(135,Math.ceil(w*h/13500))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.75+.65,v:Math.random()*24+15,p:Math.random()*7}));
}
function wipeFx(){pieces=[];fx.clearRect(0,0,w,h);dirty=false}
function burst(b,color){
 if(reduced.matches)return;
 const box=b.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
 for(let j=0;j<20;j++){
   const a=j*2.4,v=box.width*(.42+Math.random()*1.65),d=box.width*.13;
   pieces.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,life:.36+Math.random()*.32,t:0,r:(.035+Math.random()*.067)*box.width,spin:(Math.random()-.5)*17,angle:a,c:['#fff',color,'#ffec82','#a5edff'][j%4],spark:j%3===0})
 }
}
function plus(amt){
 if(reduced.matches)return;
 const b=field.getBoundingClientRect();
 pieces.push({label:'+'+amt,x:b.x+b.width/2,y:b.y+b.height*.48,life:.72,t:0,vy:-98,vx:0,r:b.width*.098})
}
function paint(now){
 const dt=Math.max(0,Math.min(.075,(now-prevT)/1000));
 if((!screen||pieces.length)&&dt>=.03&&!reduced.matches){
  prevT=now;
  sky.clearRect(0,0,w,h);sky.fillStyle='#edfcff';
  for(const a of flakes){
   a.y+=a.v*dt;a.x+=Math.sin(a.y/65+a.p)*dt*14;
   if(a.y>h+3){a.y=-3;a.x=Math.random()*w}
   sky.globalAlpha=.48+.22*Math.sin(now/880+a.p);sky.beginPath();sky.arc(a.x,a.y,a.r,0,Math.PI*2);sky.fill()
  }
  if(dirty||pieces.length)fx.clearRect(0,0,w,h);
  dirty=!!pieces.length;
  for(const p of pieces){
   p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   fx.save();fx.globalAlpha=Math.min(1,Math.max(0,(p.life-p.t)*4.7));
   fx.translate(p.x,p.y);
   if(p.label){
    fx.font='1000 '+p.r+'px Snow, sans-serif';fx.textAlign='center';fx.lineJoin='round';fx.lineWidth=7;
    fx.strokeStyle='#55337b';fx.strokeText(p.label,0,0);fx.fillStyle='#fff199';fx.fillText(p.label,0,0)
   }else{
    p.vy+=380*dt;p.angle+=p.spin*dt;fx.rotate(p.angle);fx.scale(p.r,p.r);
    fx.fillStyle=p.c;fx.beginPath();
    if(p.spark){
     for(let i=0;i<4;i++){fx.lineTo(0,-1.3);fx.lineTo(.22,-.22);fx.rotate(Math.PI/2)}
    }else{fx.moveTo(-1,-.4);fx.lineTo(.4,-.78);fx.lineTo(.95,.5);fx.lineTo(-.45,1)}
    fx.closePath();fx.fill();fx.lineWidth=.09;fx.strokeStyle='white';fx.stroke()
   }
   fx.restore()
  }
  if(pieces.length)pieces=pieces.filter(p=>p.t<p.life)
 }
 if(!reduced.matches)frameID=requestAnimationFrame(paint)
}
function snow(){cancelAnimationFrame(frameID);size();wipeFx();if(!reduced.matches)frameID=requestAnimationFrame(paint)}
addEventListener('resize',size);
if(reduced.addEventListener)reduced.addEventListener('change',snow);
asset.onload=()=>{
 mount();changeSound();snow();reset();
 setInterval(()=>{if(state==='playing'&&timed&&!screen)step()},100)
};
asset.onerror=()=>{$('instruction').textContent='Не удалось загрузить картинки. Обновите страницу.'};
asset.src=PORTRAITS;
})();
