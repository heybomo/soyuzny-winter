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
// The first eight faces are the original studio expressions. Other sheets are pairs
// of transparent portraits. The rectangles below are in original artwork pixels.
const sheetURLs=['birds2.webp','rabbit2.webp','cats2.webp','manuls2.webp','duo.webp','winged.webp'];
const atlas=sheetURLs.map(()=>new Image());
const guests=[
 ['Аист удивлён','#4bcaff','#cff8ff','#135dbb',0, [0,0,752,1024],[34,0,668,635]],
 ['Лиса подмигивает','#7fe5a9','#dbffcc','#0c8972',0,[782,0,754,1024],[842,0,665,634]],
 ['Заяц радуется','#ff9aa1','#ffecdc','#bd4a71',1,[0,0,757,1024],[23,7,724,690]],
 ['Манул хмурится','#c3a2ff','#ffdfeb','#694ab6',1,[775,155,694,895],[780,238,663,630]],
 ['Снежный барс мечтает','#7bbaff','#f2fdff','#4064c7',2,[0,42,726,972],[54,59,590,562]],
 ['Амурский тигр смеётся','#ffc04d','#fff3ae','#bc601b',2,[739,0,792,1024],[842,15,670,638]],
 ['Манул смеётся','#6be5cf','#e2fffd','#309b9b',3,[30,30,733,944],[26,68,735,700]],
 ['Манул удивлён','#ff9e7c','#fff0d4','#c45951',3,[775,30,736,944],[775,68,738,703]]
];
art.push(...guests);
const originals=[
 ['Медведь','#715143','#432719','#311e15',4,[769,38,766,970]],
 ['Зубр','#533734','#33212a','#1a1111',4,[0,38,760,970]]
];
const actors=[...document.querySelectorAll('.scene .actor')];
const ns='http://www.w3.org/2000/svg';
function svgNode(kind,attrs){
 const node=document.createElementNS(ns,kind);
 for(const [key,val] of Object.entries(attrs))node.setAttribute(key,val);
 return node
}
function cast(side,id,motion=false){
 const actor=actors[side],item=id<8?originals[id%2]:art[id];
 const [x,y,sw,sh]=item[5];
 const sheet=atlas[id===8||id===9?5:item[4]],fromLeft=x<700,mirror=fromLeft!==!side;
 actor.dataset.id=id;actor.dataset.name=item[0].split(' ')[0];
 actor.setAttribute('viewBox','0 0 760 1024');
 const person=svgNode('g',{class:'person'});
 const frame=svgNode('svg',{x:0,y:0,width:760,height:1024,viewBox:[x,y,sw,sh].join(' '),preserveAspectRatio:'xMidYMin meet',overflow:'hidden'});
 if(mirror)frame.setAttribute('transform','translate(760 0) scale(-1 1)');
 const photo=svgNode('image',{width:sheet.naturalWidth,height:sheet.naturalHeight,href:sheet.src});
 frame.append(photo);person.append(frame);
 actor.replaceChildren(person);
 addGift(actor,id,side);
 if(!motion||reduced.matches)return;
 const dir=side?1:-1;
 const style=id===10?1:id===11||id===14||id===15?2:id===9||id===8?3:0;
 const order=[
 [[0,18,0],[.22,-5,2],[.44,0,-1],[.65,-2,1],[1,0,0]],
 [[0,16,0],[.19,-8,2],[.41,1,0],[.57,-5,-3],[.79,1,0],[1,0,0]],
 [[0,8,2],[.26,0,0],[.44,1,-2],[.61,-2,2],[.76,0,-2],[1,0,0]],
 [[0,12,4],[.29,-3,-3],[.5,0,-4],[.8,0,1],[1,0,0]]
 ][style];
 actor.getAnimations().filter(a=>a.id==='cheer').forEach(a=>a.cancel());
 actor.animate(order.map(([offset,v,angle])=>({offset,translate:'0 '+v+'%',rotate:(dir*angle)+'deg',opacity:offset===0?.12:1,easing:'ease-in-out'})),{id:'cheer',duration:style===1?1010:860,delay:side*65,fill:'backwards'});
}
const cheers=[
 'Вот это пара!', 'Сила в паре!', 'Р-р-разбили!', 'Дважды проверил!',
 'Мёд за двоих!', 'Сошлось!', 'Ладно, зачёт!', 'Ух, бодну!',
 'Клювом щёлк!', 'Хитро придумано!', 'Прыг-скок!', 'Я в восторге.',
 'Мягко приземлились!', 'Тигр-р-ры!', 'Мур-р-ра!', 'Нас двое?!'
];
let cheerTimer;
const quote=document.createElement('span');quote.className='cheer';quote.hidden=true;
document.querySelector('.scene').append(quote);
function speak(id){
 clearTimeout(cheerTimer);quote.hidden=true;
 if(reduced.matches||matchMedia('(max-aspect-ratio:4/5),(max-height:510px)').matches)return;
 const side=hits%2;
 const b=actors[side].getBoundingClientRect();
 const gap=Math.min(innerWidth*.19,b.width*.8);
 const cx=side?Math.min(innerWidth-gap*.6,b.right-b.width*.5):Math.max(gap*.6,b.left+b.width*.5);
 if(b.top<112)return;
 quote.textContent=cheers[id];quote.hidden=false;
 quote.style.left=cx+'px';quote.style.top=(b.top-8)+'px';
 quote.getAnimations().forEach(a=>a.cancel());
 quote.animate([{scale:'.45',opacity:0},{scale:'1.06',opacity:1,offset:.12},{scale:'1',opacity:1,offset:.21},{scale:'1',opacity:1,offset:.78},{scale:'.92',opacity:0}],{duration:1480,easing:'ease-out',fill:'forwards'});
 cheerTimer=setTimeout(()=>{quote.hidden=true},1500)
}
addEventListener('resize',()=>{quote.hidden=true});
function newHosts(){
 clearTimeout(cheerTimer);quote.hidden=true;
 delete scene.dataset.pair;cast(0,1);cast(1,0)
}
function celebrate(id){
 scene.dataset.pair=String(id);cast(0,id,true);cast(1,id,true);speak(id);
 if(reduced.matches)return;
 for(const [i,actor] of actors.entries()){
  const b=actor.getBoundingClientRect();
  const x=b.left+b.width*(i?.23:.77),y=b.top+b.height*.36;
  for(let k=0;k<11;k++){
   const a=k*2.39,v=(.15+Math.random()*.49)*Math.min(290,b.width);
   pieces.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.71-v,life:.46+Math.random()*.58,t:0,r:(.035+Math.random()*.04)*Math.min(245,b.width),spin:(Math.random()-.5)*8,angle:a,c:['#fff','#ffca41','#fded9f'][k%3],spark:true})
  }
 }
}
const metalColors=[
 ['#85f6ff','#0771ed','#48057c'],['#ffb18a','#f11735','#720020'],
 ['#cbfcef','#00b692','#01564e'],['#ffd5fc','#b455ef','#4f157e'],
 ['#e1faff','#0688ff','#113ca8'],['#ffffe9','#ffb82e','#c04a07'],
 ['#fff8ff','#f355ad','#960542'],['#ffffff','#edefff','#72b2ed'],
 ['#fff599','#88c82a','#247649'],['#adffff','#00bfd2','#0c4e9d']
];
const snowMark='<path d="M0 -9V9M-8 -4.5L8 4.5M-8 4.5L8 -4.5M-3 -7L0 -4L3 -7M-3 7L0 4L3 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
const ringDesigns=[
 '<circle r="33" fill="none" stroke="white" stroke-width="1.6" stroke-dasharray="1 6"/>',
 '<path d="M-55 16Q-23 -4 0 20T56 24M-54 24Q-23 4 0 28T56 32" stroke="#ffe46f" stroke-width="4" fill="none"/>',
 '<circle r="34" fill="none" stroke="#fff9c6" stroke-width="7" stroke-dasharray="2 7"/>',
 '<path d="M-51 -6L-32 6L-15 -4L0 7L15 -4L32 6L51 -6M-49 14L-32 25L-15 15L0 26L15 15L32 25L49 14" stroke="#fff9da" stroke-width="4" fill="none"/>',
 '<g color="white"><g transform="translate(-29 2)">'+snowMark+'</g><g transform="translate(9 30)">'+snowMark+'</g></g>',
 '<circle r="32" fill="none" stroke="#fffde1" stroke-width="3"/><circle r="41" fill="none" stroke="#d17807" stroke-width="3"/>',
 '<path d="M-39 -44L50 44M-60 -34L23 49M-54 -3L-9 47M-14 -47L56 21M15 -44L55 -4" stroke="white" stroke-width="6" fill="none"/>',
 '<g color="#2169bd"><g transform="translate(2 31)">'+snowMark+'</g><g transform="translate(-30 -3)">'+snowMark+'</g><g transform="translate(12 -30)">'+snowMark+'</g></g>',
 '<circle r="29" fill="none" stroke="#fffedb" stroke-width="6" stroke-dasharray="8 8"/><circle r="40" fill="none" stroke="#fff19c" stroke-width="2"/>',
 '<path fill="#fffbbb" d="M-34 -11L-30 -3L-22 0L-30 3L-34 11L-38 3L-45 0L-38 -3ZM2 19L5 28L15 32L5 35L2 44L-2 35L-11 32L-2 28Z"/>'
];
const places=[[137,94,129,-17],[274,78,139,7],[410,97,125,18],[78,185,122,-28],[211,178,142,-6],[350,184,147,10],[476,183,123,24],[136,265,151,-17],[279,265,155,0],[422,267,150,15]];
const svgDefs=document.querySelector('.icons defs');
function prepGifts(){
 const markup=`
 <linearGradient id="glint" x1="0%" y1="0%" x2="95%" y2="10%"><stop stop-color="#b4651c"/><stop offset=".18" stop-color="#ffdc73"/><stop offset=".33" stop-color="#fffdd5"/><stop offset=".54" stop-color="#f6ad2a"/><stop offset=".87" stop-color="#ffe889"/><stop offset="1" stop-color="#be6112"/></linearGradient>
 <linearGradient id="ribbon" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#ffd151"/><stop offset=".35" stop-color="#fff4b8"/><stop offset=".86" stop-color="#e7951d"/><stop offset="1" stop-color="#8c3306"/></linearGradient>
 <linearGradient id="berry"><stop stop-color="#830a30"/><stop offset=".15" stop-color="#d41138"/><stop offset=".5" stop-color="#f22c49"/><stop offset=".88" stop-color="#b00b2d"/><stop offset="1" stop-color="#6b0724"/></linearGradient>
 <radialGradient id="glass" cx="47%" cy="37%" r="62%"><stop stop-color="white" stop-opacity=".46"/><stop offset=".56" stop-color="white" stop-opacity="0"/><stop offset=".87" stop-color="#140823" stop-opacity=".36"/><stop offset=".96" stop-color="#fff4a8" stop-opacity=".55"/><stop offset="1" stop-color="#3b1222" stop-opacity=".6"/></radialGradient>
 <mask id="cut" x="-50" y="-50" width="100" height="100" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" style="mask-type:alpha"><image x="-50" y="-50" width="100" height="100" href="mark2.png"/></mask>
 <g id="ballcap"><ellipse cx="0" cy="-60" rx="6" ry="9" stroke="#ffe999" fill="none" stroke-width="2.7"/><rect x="-10" y="-57" width="20" height="11" rx="2.8" fill="url(#glint)" stroke="#874917" stroke-width="1"/><path d="M-10 -52H10" stroke="#fff4a9" stroke-width="1.7"/></g>
 <g id="boxbase"><path d="M18 281L68 214H493L542 281V331H18Z" fill="#6d0827" stroke="#ffbf5d" stroke-width="7"/></g>
 <g id="boxfront" stroke-linejoin="round"><path d="M28 306L534 306L515 450Q277 484 46 450Z" fill="url(#berry)" stroke="#5d1230" stroke-width="5"/>
 <path d="M40 423Q278 450 523 423M38 435Q278 462 518 435" fill="none" stroke="#fdd070" stroke-width="4"/>
 <path d="M17 290Q272 306 541 290L537 335Q293 354 23 335Z" fill="url(#berry)" stroke="#70162b" stroke-width="4"/>
 <path d="M22 292Q272 309 538 292L537 305Q268 320 22 305ZM24 328Q276 348 536 328L536 338Q270 355 24 338Z" fill="url(#ribbon)"/>
 <path d="M246 302H314V464H246Z" fill="url(#glint)"/>
 <g color="#ffeca1"><g transform="translate(150 384) scale(3.2)">${snowMark}</g><g transform="translate(410 384) scale(3.2)">${snowMark}</g></g>
 <path d="M280 347C133 334 186 241 276 326C364 239 437 333 280 347Z" fill="url(#glint)" stroke="#8f381a" stroke-width="4"/>
 <path d="M197 309Q222 291 263 330Q209 333 197 309M360 307Q323 304 294 331Q350 334 360 307" fill="#a54312"/>
 <path d="M265 332L230 416 261 403 275 425 280 343 305 421 318 404 348 414 293 329Z" fill="url(#glint)" stroke="#a75412" stroke-width="2"/>
 <rect x="259" y="316" width="43" height="35" rx="12" fill="url(#glint)" stroke="#96360f" stroke-width="3"/></g>
 `;
 svgDefs.insertAdjacentHTML('beforeend',markup);
 metalColors.forEach(([ice,base,dark],i)=>{
  const material=[0,4].includes(i)?'<image x="-50" y="-50" width="100" height="100" href="'+(i===0?'mark0.png':'mark1.png')+'"/>':'<circle r="50" fill="url(#tone'+i+')"/>';
  svgDefs.insertAdjacentHTML('beforeend','<radialGradient id="tone'+i+'" cx="32%" cy="22%" r="77%"><stop stop-color="'+ice+'"/><stop offset=".45" stop-color="'+base+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient>'+
  '<g id="orn-'+i+'"><use href="#ballcap"/><g transform="translate(1 4)" mask="url(#cut)"><circle r="50" fill="'+dark+'"/></g><g mask="url(#cut)">'+material+'<g opacity=".87">'+ringDesigns[i]+'</g><circle r="50" fill="url(#glass)"/><circle cy="1" r="11.9" fill="none" stroke="'+dark+'" stroke-width="4"/><path d="M-36 -16Q-29 -33 -11 -37" stroke="#fff" stroke-opacity=".86" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-16" cy="-28" r="3" fill="#fff"/><path d="M12 0H50" stroke="'+dark+'" stroke-width="1.7"/><path d="M12 1H50" stroke="white" stroke-width=".75" opacity=".8"/></g></g>');
 })
}
function addGift(actor,id,side){
 const isOriginal=id<8,ox=isOriginal?(id%2?421:354):id===11?342:380;
 const left=id<8?id%2===1:!(id%2);
 const cx=(left!==!side)?760-ox:ox;
 const oy=id===10?535:id===8?487:id===9?474:id===13?472:443;
 const scale=id===10?.9:isOriginal?.94:.985;
 const root=svgNode('g',{class:'gift',transform:'translate('+(cx-280*scale)+' '+oy+') scale('+scale+')'});
 const use=name=>svgNode('use',{href:'#'+name});
 root.append(use('boxbase'));
 places.forEach(([x,y,d,rotation],j)=>{
   const holder=svgNode('g',{transform:'translate('+x+' '+y+') rotate('+rotation+') scale('+d/100+')'});
   const gem=use('orn-'+((j+side*3+(isOriginal?0:id))%10));
   gem.setAttribute('class','ornament');holder.append(gem);root.append(holder);
   if(!reduced.matches&&scene.dataset.pair!==undefined){
    gem.animate([{translate:'0 0'},{translate:'0 -13px',offset:.46},{translate:'0 0'}],{duration:480+23*j,delay:260+j*35,easing:'ease-in-out'})
   }
 });
 root.append(use('boxfront'));
 const shades=id<8?id%2?['#674238','#40231e','#231913']:['#a85e38','#6d3522','#241b17']:
 id===9?['#69372c','#422018','#220f0c']:id===13?['#f88b23','#c4520c','#43251b']:id===8?['#fff2e2','#bfb1a5','#514550']:id===10?['#fff1de','#e3c2b1','#c7937e']:['#ddc6ba','#a38b81','#775c52'];
 for(let pos=0;pos<=1;pos++){
   const paw=svgNode('g',{transform:pos?'translate(560 0) scale(-1 1)':'translate(0 0)'});
   paw.innerHTML='<path d="M-5 414Q-60 361 -25 312Q-5 289 44 311L67 405Q27 439 -5 414" fill="'+shades[1]+'" stroke="#371d25" stroke-width="5"/>'+
    '<path d="M-12 375C-46 317 16 269 78 293Q113 306 88 336C125 341 120 374 92 384Q100 417 46 421Q4 425 -12 375Z" fill="'+shades[0]+'" stroke="#371d25" stroke-width="5"/>'+
    '<path d="M-14 373Q27 402 92 383Q97 412 49 418Q1 421 -14 373" fill="'+shades[1]+'"/>'+
    '<path d="M88 336Q75 331 46 335M91 383Q67 384 48 377" fill="none" stroke="'+shades[2]+'" stroke-width="4" stroke-linecap="round"/>'+
    (isOriginal?'<path d="M62 329Q66 297 95 306Q111 313 88 334ZM72 377Q76 345 107 348Q121 366 93 382ZM56 417Q65 391 93 390Q97 412 56 417" fill="#241918" stroke="#181217" stroke-width="3"/>':'');
   root.append(paw)
 }
 actor.append(root)
}

const sprites=[];
function makePortrait(i){
 const a=art[i],c=document.createElement('canvas'),ctx=c.getContext('2d');
 c.width=420;c.height=400;
 if(i>=8){
  const [x,y,w,h]=a[6];
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(atlas[a[4]],x,y,w,h,0,0,c.width,c.height);return c
 }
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
let rng=0;
function random(){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296}
function shuffle(a){
 const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b
}
const COUNT=12,seconds=60,el=[],lights=[],positions=[1,2,3,4,6,7,8,9];
let round=[],decks=[],selected=[],hits=0,streak=0,points=0,rem=seconds*1000,last=0;
let state='waiting',locked=false,stars=3,extraUsed=false,high=0,screen='',level=0,status='';
let pending=null,queueTimer=0;
// A round has one pending event at a time: hide a card, compare a pair, or advance.
function cancelEvent(){clearTimeout(queueTimer);pending=null}
function runEvent(){
 if(!pending||screen)return;
 const fn=pending.fn;pending=null;fn()
}
function schedule(delay,fn){
 cancelEvent();pending={fn,delay,start:performance.now()};
 if(!screen)queueTimer=setTimeout(runEvent,delay)
}
function freezeEvent(){
 if(!pending)return;
 clearTimeout(queueTimer);
 pending.delay=Math.max(0,pending.delay-(performance.now()-pending.start))
}
function resumeEvent(){if(pending)schedule(pending.delay,pending.fn)}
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
 for(let i=0;i<art.length;i++)sprites.push(makePortrait(i));
 for(let i=0;i<8;i++){
   if(i===4){
    const center=document.createElement('div');center.id='stage';
    center.innerHTML='<div class="medal"><div class="purse"><svg aria-hidden="true"><use href="#i-star"/></svg><strong id="wallet">3</strong></div><span>Раунд</span><strong id="stageNo"></strong></div>';
    field.append(center)
   }
   const b=document.createElement('button');b.type='button';b.className='tile';
   b.innerHTML='<span class="turn" aria-hidden="true"><span class="back"><svg><use href="#crystal"/></svg></span><span class="portrait"><canvas></canvas></span></span><span class="tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span>';
   field.append(b);el.push(b);b.addEventListener('click',()=>pick(i))
 }
 for(let i=0;i<COUNT;i++){const p=document.createElement('i');$('lights').append(p);lights.push(p)}
}
function describe(i){
 const b=el[i],open=b.classList.contains('open'),active=selected.includes(i);
 b.setAttribute('aria-pressed',String(active));
 b.setAttribute('aria-label',positions[i]+'. '+(b.disabled?'Пара собрана':(open?art[round[i]][0]:'Закрытый кубик')+(active?', выбран':'')))
}
function face(i,open){
 const b=el[i];b.classList.toggle('open',open);b.classList.toggle('selected',selected.includes(i));describe(i)
}
function deal(index){
 level=index;extraUsed=false;round=decks[index].slice();selected=[];status='';
 $('stageNo').textContent=(level+1)+' / 3';
 el.forEach((b,i)=>{
  const n=round[i],a=art[n];
  b.getAnimations().forEach(x=>x.cancel());
  b.className='tile';b.disabled=false;b.dataset.id=n;
  b.style.setProperty('--bg',a[1]);b.style.setProperty('--light',a[2]);b.style.setProperty('--edge',a[3]);
  copyPhoto(n,b.querySelector('canvas'));describe(i);
  if(index&&!reduced.matches)b.animate([{scale:'.3',opacity:0},{scale:'1',opacity:1}],{duration:225,delay:i*19,fill:'backwards',easing:'ease-out'})
 });
 updateHUD();note('Раунд '+(level+1)+'. Найдите четыре пары одинаковых эмоций.')
}
function bestKey(){return timed?'pairsHigh':'pairsRelaxedHigh'}
function bump(elem){if(!reduced.matches)elem.animate([{scale:1.2,color:'#ffdb63'},{scale:1}],{duration:300,easing:'ease-out'})}
function updateHUD(){
 $('matched').textContent=hits;$('score').textContent=points.toLocaleString('ru-RU');$('best').textContent=high.toLocaleString('ru-RU');
 $('wallet').textContent=stars;
 $('wallet').setAttribute('aria-label','Звёзд в запасе '+stars);
 $('hint').disabled=stars<3||locked||state==='done'||!!field.querySelector('.hinted');
 $('extra').hidden=!timed;
 $('extra').disabled=!timed||extraUsed||stars<4||locked||state!=='playing';
 $('extraLabel').textContent=extraUsed?'Взято':'+8 сек';
 $('extra').setAttribute('aria-label',extraUsed?'Дополнительное время уже взято в этом раунде':'Добавить 8 секунд за 4 звезды');
 lights.forEach((v,i)=>v.classList.toggle('on',i<hits));
 $('tip').classList.toggle('combo',streak>=2&&state==='playing'&&!selected.length);
 $('tip').textContent=state==='waiting'?(timed?'Время пойдёт с первого нажатия':'Игра без таймера'):
 state==='done'?'Игра завершена':status||(selected.length?'Откройте второй кубик':streak>=2?'Подряд '+streak+'  ·  До цели '+(COUNT-hits):'Запоминайте, где спрятаны эмоции');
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
function clearHint(){
 el.forEach((b,i)=>{if(b.classList.contains('hinted')){b.classList.remove('hinted');face(i,false)}})
}
function clearUI(){cancelEvent();clearHint();selected=[];el.forEach((b,i)=>face(i,false))}
function reset(){
 locked=false;if(dialog.open)dialog.close();screen='';cancelEvent();
 state='waiting';high=Math.max(0,parseInt(get(bestKey(),'0'),10)||0);hits=streak=points=0;stars=3;extraUsed=false;rem=seconds*1000;
 rng=seed();
 // Each species appears in rounds one and two. The last board tests facial expressions.
 const bear=shuffle([0,2,4,6]),bison=shuffle([1,3,5,7]);
 const pack=ids=>shuffle([...ids,...ids]);
 const [first,second]=shuffle([bear[0],bison[0]]);
 const tricky=random()>.5?bear:bison;
 decks=[pack([first,8,9,11]),pack([second,10,12,13]),pack([14,15,tricky[1],tricky[2]])];
 newHosts();
 deal(0);wipeFx()
}
function begin(){
 if(state==='waiting'){state='playing';last=performance.now();updateHUD()}
}
function pick(i){
 const b=el[i];
 if(!b||screen||locked||state==='done'||b.disabled||!step())return;
 begin();cancelEvent();clearHint();status='';
 if(!selected.length||selected[0]===i){
  selected=[i];face(i,true);sfx('tap',0);updateHUD();note(art[round[i]][0]+'. Найдите пару.');
  schedule(1050,()=>{face(i,false);updateHUD()});
  return
 }
 const other=selected[0];
 selected.push(i);locked=true;face(other,true);face(i,true);sfx('tap',1);
 const id=round[i];
 if(round[other]===id){match(id);return}
 streak=0;status='Разные эмоции. Запомните их!';updateHUD();
 note(art[round[other]][0]+'. '+art[id][0]+'. Разные эмоции.');
 schedule(900,()=>{
  selected=[];face(i,false);face(other,false);locked=false;sfx('miss');status='';updateHUD();step()
 })
}
function match(id){
 const pair=selected.slice();
 streak++;const award=100+25*(Math.min(streak,5)-1);points+=award;hits++;stars++;
 const final=hits===COUNT,complete=hits%4===0;
 if(final){state='celebrating';points+=stars*25;if(timed)points+=Math.ceil(rem/1000)*10}
 status=complete?'Все четыре пары найдены!':'Пара! +1 ★';updateHUD();bump($('score'));bump($('wallet'));
 note(art[id][0]+'. Пара найдена! '+hits+' из 12. Счёт '+points+'.');
 schedule(515,()=>{
   celebrate(id);pair.forEach(i=>{el[i].classList.add('hit');burst(el[i],art[id][1])});
   plus(award);sfx(complete&&!final?'stage':'pop',streak-1);
   schedule(reduced.matches?65:250,()=>{
     const focused=pair.includes(el.indexOf(document.activeElement));
     selected=[];
     pair.forEach(i=>{const b=el[i];b.className='tile gone';b.disabled=true;describe(i)});
     if(final){locked=false;finish(true);return}
     const next=()=>{
       locked=false;status='';
       if(!step())return;
       if(complete)deal(level+1);else updateHUD();
       if(focused)el.find(b=>!b.disabled)?.focus({preventScroll:true})
     };
     if(complete)schedule(285,next);else next()
   })
 })
}
function hint(){
 if(locked||screen||stars<3||state==='done'||field.querySelector('.hinted')||!step())return;
 begin();cancelEvent();
 const first=selected[0]??el.findIndex(b=>!b.disabled);
 const other=round.findIndex((n,i)=>n===round[first]&&i!==first&&!el[i].disabled);
 if(other<0)return;
 stars-=3;streak=0;
 for(const i of [first,other]){face(i,true);el[i].classList.add('hinted')}
 status='Запомните эту пару';sfx('tap',2);updateHUD();
 note('Подсказка. Кубики '+positions[first]+' и '+positions[other]+'.');
 schedule(1650,()=>{clearHint();status='';updateHUD()})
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
 last=performance.now();screen='';dialog.close();resumeEvent()
}
function sheet(which,title,icon,content){
 freezeEvent();screen=which;dialog.classList.toggle('won',which==='end'&&icon==='cup');$('modalName').textContent=title;$('badge').querySelector('use').setAttribute('href','#i-'+icon);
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
   sheet('help','Как играть','snow','<div class="examples" aria-hidden="true"><canvas></canvas><canvas></canvas></div>'+
   '<p>Кубик закроется через секунду. Галочка покажет, где он был. Откройте второй с <b>такой же эмоцией</b>, чтобы разбить пару.</p>'+
   '<p>В игре <b>три раунда по четыре пары</b>.'+(timed?' На всю игру 60 секунд. На паузе таймер можно отключить.':'')+'</p>'+
   '<p>На старте <b>3 ★</b>. За пару получите ещё <b>1 ★</b>. Подсказка покажет пару за 3 ★.'+(timed?' Раз за раунд можно купить 8 секунд за 4 ★.':'')+'</p>'+
   '<p>За совпадения подряд даём 100, 125, 150, 175 и далее 200 очков. Ошибка или подсказка прерывает серию.</p>'+
   '<p>При победе каждая звезда в запасе даёт 25 очков'+(timed?', каждая оставшаяся секунда ещё 10':'')+'.</p>');
   body.querySelectorAll('canvas').forEach(c=>copyPhoto(0,c));
   action('Понятно',hide,'primary')
 }else{
   sheet('pause','Пауза','pause','<p>Найдено пар <b>'+hits+' из 12</b></p><p>'+(timed?'Осталось времени <b>'+$('clock').textContent+'</b>':'Игра без таймера')+'</p>');
   action('Продолжить',hide,'primary');action('Начать заново',()=>reset(), 'secondary','redo');modeButton()
 }
 openSheet()
}
async function share(btn){
 const msg='Мой результат в игре «Снежные пары» телеканала «Союзный» — '+points+' очков'+(timed?' за минуту':' без таймера')+'! Сколько наберёшь ты?';
 const url=/^https?:$/.test(location.protocol)?location.href.split(/[?#]/)[0]:'';
 if(navigator.share){
   try{await navigator.share({title:'Снежные пары',text:msg,...(url?{url}:{})});return}catch(e){if(e.name==='AbortError')return}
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
   '<div class="scoreTotal">'+points.toLocaleString('ru-RU')+'</div><b>'+(record?'Новый рекорд!':'Очки за игру')+'</b><p>'+(win?'Все 12 пар найдены!':'Найдено пар <b>'+hits+' из 12</b>')+'</p>'+
   (win?'<div class="record">За звёзды +'+stars*25+(bonus?' · За время +'+bonus:'')+'</div>':''));

 action('Играть ещё',()=>reset(),'primary','redo');
 const b=action('Поделиться результатом',()=>share(b),'secondary','share');
 if(!win&&timed)modeButton();
 const link=document.createElement('a');link.className='linkbutton';link.target='_blank';link.href='https://soyuzny.media/';link.rel='noopener noreferrer';
 link.innerHTML='<svg><use href="#i-live"/></svg>Смотреть эфир';actions.append(link);
 openSheet()
}
$('sound').addEventListener('click',()=>{sound=!sound;save('sound',sound?'on':'off');changeSound();if(sound)sfx('tap',2);else audio.mute()});
$('extra').addEventListener('click',()=>{
 if(!timed||stars<4||extraUsed||locked||screen||state!=='playing'||!step())return;
 stars-=4;extraUsed=true;rem+=8000;updateHUD();bump($('clock'));sfx('stage');
 note('Плюс восемь секунд. Осталось звёзд '+stars+'.')
});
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
 if(/^[1-9]$/.test(e.key)){
  const i=positions.indexOf(Number(e.key));
  if(i>=0&&!el[i].disabled){el[i].focus({preventScroll:true});pick(i)}
  return
 }
 const i=el.indexOf(document.activeElement);
 if(i>=0&&e.key.startsWith('Arrow')){
   e.preventDefault();
   const step={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[e.key];
   let where=positions[i]-1;
   for(let k=0;k<9;k++){
    where=(where+step+9)%9;
    const dest=el[positions.indexOf(where+1)];
    if(dest&&dest!==el[i]&&!dest.disabled){dest.focus({preventScroll:true});return}
   }
   el.find(b=>!b.disabled&&b!==el[i])?.focus({preventScroll:true})
 }
});
// Separate camera planes preserve the aspect ratios of the characters and branches.
const scene=document.querySelector('.scene');
const hover=matchMedia('(hover:hover) and (pointer:fine)');
function depth(x=0,y=0){
 const px=Math.min(9,innerWidth*.006),py=Math.min(5,innerHeight*.006);
 scene.style.setProperty('--shift',(x*px).toFixed(2)+'px');
 scene.style.setProperty('--lift',(y*py).toFixed(2)+'px')
}
let queued=0;
addEventListener('pointermove',ev=>{
 if(reduced.matches||!hover.matches||screen||ev.pointerType!=='mouse')return;
 cancelAnimationFrame(queued);
 queued=requestAnimationFrame(()=>depth(1-2*ev.clientX/innerWidth,1-2*ev.clientY/innerHeight))
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{cancelAnimationFrame(queued);depth()});
addEventListener('resize',()=>depth(),{passive:true});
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
function loadImage(image,src){
 return new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail;image.src=src})
}
Promise.all([loadImage(asset,PORTRAITS),...atlas.map((im,i)=>loadImage(im,sheetURLs[i]))]).then(()=>{
 prepGifts();mount();changeSound();snow();reset();
 setInterval(()=>{if(state==='playing'&&timed&&!screen)step()},100)
}).catch(err=>{console.error(err);$('instruction').textContent='Не удалось загрузить картинки. Обновите страницу.'});
})();
