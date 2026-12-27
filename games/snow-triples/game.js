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
function cast(side,id,motion=false,loot=null){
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
 addGift(actor,id,side,loot);
 const group=svgNode('g',{class:'ensemble'});
 group.append(...actor.children);actor.append(group);
 actor.getAnimations().filter(a=>a.id==='cheer').forEach(a=>a.cancel());
 if(!motion||reduced.matches)return;
 // One short repeated gesture. Keep the two partners slightly out of phase.
 const dir=side?1:-1;
 const hop=id===10?3.7:[11,14,15].includes(id)?1.35:2.1;
 const lean=id===9||id===8?1.85:1.15;
 const loop=[
  {offset:0,translate:'0 0',rotate:'0deg'},
  {offset:.15,translate:'0 .6%',rotate:(-dir*.25)+'deg'},
  {offset:.43,translate:'0 -'+hop+'%',rotate:(dir*lean)+'deg'},
  {offset:.72,translate:'0 .12%',rotate:(-dir*.3)+'deg'},
  {offset:1,translate:'0 0',rotate:'0deg'}
 ];
 actor.animate(loop.map(f=>({...f,easing:'ease-in-out'})),{id:'cheer',duration:655,iterations:2,delay:side*66});
 // The hands and the box follow the body a beat later.
 const box=group.querySelector('.gift');
 box.animate([{translate:'0 0'},{translate:'0 -9px',offset:.46},{translate:'0 0'}],{duration:655,delay:side*66+78,iterations:2,easing:'ease-in-out'});
 for(let j=0;j<2;j++){
   const h=svgNode('path',{d:'M0 26C-47 -4 -21 -34 0 -12C21 -34 47 -4 0 26Z',fill:j?'#ff8eaf':'#ff507f',stroke:'#ffeddc','stroke-width':3.5});
   const heart=svgNode('g',{transform:'translate('+(side?104+j*42:656-j*42)+' '+(290-j*100)+')'});
   heart.append(h);actor.append(heart);
   h.style.transformBox='fill-box';h.style.transformOrigin='center';
   h.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'translate(0,-32px) scale(1.05)',offset:.33},{opacity:0,transform:'translate('+dir*30+'px,-117px) scale(.5) rotate('+dir*16+'deg)'}],{duration:740,delay:side*66+160+j*380,fill:'both',easing:'ease-out'}).finished.then(()=>heart.remove(),()=>heart.remove())
 }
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
 document.querySelectorAll(".flight").forEach(i=>i.remove());
 clearTimeout(cheerTimer);quote.hidden=true;
 delete scene.dataset.pair;cast(0,1);cast(1,0)
}
function celebrate(id,loot){
 scene.dataset.pair=String(id);cast(0,id,true,loot);cast(1,id,true,loot);speak(id);
 if(reduced.matches)return;
 for(const [i,actor] of actors.entries()){
  const b=actor.getBoundingClientRect();
  const x=b.left+b.width*(i?.23:.77),y=b.top+b.height*.36;
  for(let k=0;k<7;k++){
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
function addGift(actor,id,side,loot){
 const isOriginal=id<8,ox=isOriginal?(id%2?421:354):id===11?342:380;
 const left=id<8?id%2===1:!(id%2);
 const cx=(left!==!side)?760-ox:ox;
 const oy=id===10?535:id===8?487:id===9?474:id===13?472:443;
 const scale=id===10?.9:isOriginal?.94:.985;
 const root=svgNode('g',{class:'gift',transform:'translate('+(cx-280*scale)+' '+oy+') scale('+scale+')'});
 const use=name=>svgNode('use',{href:'#'+name});
 root.append(use('boxbase'));
 if(!loot){
  places.forEach(([x,y,d,rotation],j)=>{
   const holder=svgNode('g',{transform:'translate('+x+' '+y+') rotate('+rotation+') scale('+d/100+')'});
   const gem=use('orn-'+((j+side*3+(isOriginal?0:id))%10));
   gem.setAttribute('class','ornament');holder.append(gem);root.append(holder);
  })
 }else{
   const items=Array(loot.qty).fill(loot.type);if(loot.bonus)items.push(loot.type^1);
   const layout=[[],[[280,166,337,-4]],[[157,177,280,-10],[399,165,279,8]],[[134,200,246,-15],[284,121,244,4],[423,195,245,12]],
   [[185,111,205,-13],[370,111,205,8],[154,222,228,-10],[406,213,218,12]],
   [[176,105,205,-13],[378,105,204,9],[99,219,193,-8],[278,219,208,2],[451,220,195,14]]][items.length];
   items.forEach((type,j)=>{
    const [x,y,size,tilt]=layout[j];
    const pose=svgNode('g',{transform:'translate('+x+' '+y+') rotate('+tilt+')'});
    const frame=svgNode('svg',{class:'resource','data-type':type,x:-size/2,y:-size/2,width:size,height:size,viewBox:(type%2*384)+' '+(type%4>1?384:0)+' 384 384',overflow:'hidden'});
    frame.style.width=frame.style.height=size+'px';frame.append(svgNode('use',{href:type<4?'#produce':'#moreProduce'}));pose.append(frame);root.append(pose);
    if(!reduced.matches)pose.animate([{translate:'0 36px',opacity:.1},{translate:'0 -8px',offset:.63,opacity:1},{translate:'0 0',opacity:1}],{duration:380,delay:60*j,fill:'backwards',easing:'ease-out'})
   })
 }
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
const COUNT=8,seconds=55,el=[],lights=[],positions=[],brackets=[];
let round=[],selected=[],hits=0,streak=0,rem=seconds*1000,last=0;
let state='waiting',locked=false,extraUsed=false,freeHint=true,screen='',status='',storage=null;
let tradeBusy=false,tradeOpen=false,over=false,chainBonus=0;
const ingredient=['Картофель','Лук','Печенье','Какао','Яйцо','Мука','Молоко','Сливочное масло'],glyph=['🥔','🧅','🍪','🍫','🥚','🌾','🥛','🧈'];
const ingredients=[2,0,2,0,2,0,2,0,1,6,4,3,5,7,3,3];
const farmKey='soyuzny.ny.pantry.v2';
const bag={d:0,c:0,i:Array(8).fill(0),prep:[0,0,0,0],made:0};
let madeThisGame=0;
// Experience, market limits and permanent upgrades travel with this browser's pantry.
const saveKey='soyuzny.ny.winter.v1';
let temporary=false;
const winter={xp:0,won:0,toys:0,used:[],power:0,sight:0,clock:0,discount:0};
const ladder=[0,18,50,90,135,190,255,325,405,495,595,705];
const upgrades=[
 ['power','Сила скобок','+1 заряд магии в каждом раунде',[[2,2,2],[6,7,7]],0],
 ['sight','Зоркий глаз','Сияние покажет ещё один кубик. Первый остаётся открытым на 0,15 с дольше',[[1,2,0],[4,4,2],[8,7,4]],1],
 ['clock','Запас времени','+5 секунд в раундах с таймером',[[1,0,2],[3,2,4],[7,4,7]],3],
 ['discount','Торг','Более выгодные сделки на ярмарке',[[3,3,3]],2]
];
function restoreWinter(db){
 try{
   const w=JSON.parse(db.getItem(saveKey));if(!w)return;
   for(const k of ['xp','won',...upgrades.map(x=>x[0])]){
     if(!Number.isSafeInteger(w[k])||w[k]<0)continue;
     const rule=upgrades.find(a=>a[0]===k);
     winter[k]=Math.min(w[k],rule?rule[3].length:1e8)
   }
   if(Number.isInteger(w.toys))winter.toys=Math.min(10,Math.max(0,w.toys));
   if(Array.isArray(w.used))winter.used=[...new Set(w.used.filter(s=>typeof s==='string'&&s.length<100))].slice(0,4)
 }catch{}
}
const lvl=()=>winter.xp>=705?12+Math.floor((winter.xp-705)/120):ladder.findIndex(v=>v>winter.xp);
const floorFor=n=>n<=12?ladder[n-1]:705+(n-12)*120;
const maxMagic=()=>2+winter.power;
const totalSeconds=()=>seconds+5*winter.clock;
const boostArt=n=>'<i aria-hidden="true" class="spell-art sp'+n+'"></i>';
let startingLevel=1,earned=0,quest=null,videoOpen=false;
function giveXP(n){
 if(!n)return;
 const old=lvl();winter.xp+=n;earned+=n;
 if(lvl()>old){
  if(!reduced.matches)$('rank').animate([{scale:1},{scale:1.13,filter:'brightness(1.7)'},{scale:1}],{duration:880});
  note('Достигнут уровень '+lvl()+'. Загляните в мастерскую.')
 }
}
function marketState(){
 return {d:bag.d,c:bag.c,i:bag.i.slice(),level:lvl(),completed:winter.won,used:winter.used.slice(),discount:!!winter.discount}
}
function doDeal({id,cost,reward,xp=0,limited=false}){
 if(!tradeOpen||!tradeAllowed()||!id||typeof id!=='string')return false;
 if(limited&&(winter.used.includes(id)||winter.used.length>=4))return false;
 if(!Number.isSafeInteger(xp)||xp<0||xp>4||(!limited&&xp!==0))return false;
 const keys=['d','c',...ingredient.map((_,i)=>'p'+i)];
 const good=items=>items&&Object.keys(items).length&&Object.entries(items).every(([k,n])=>keys.includes(k)&&Number.isSafeInteger(n)&&n>=0&&n<=50)&&Object.values(items).some(n=>n>0);
 if(!good(cost)||!good(reward))return false;
 const values=[bag.d,bag.c,...bag.i];
 if(keys.some((k,i)=>values[i]<(cost[k]||0)))return false;
 const next=keys.map((k,i)=>values[i]-(cost[k]||0)+(reward[k]||0));
 if(next.some(n=>!Number.isSafeInteger(n)||n<0))return false;
 bag.d=next[0];bag.c=next[1];bag.i=next.slice(2);
 if(limited)winter.used.push(id);
 giveXP(xp);persist();updateHUD();sfx('stage');return true
}
function newQuest(){
 const goals=[
  ['Соберите три пары ×2','Пары ×2',3,'double'],
  ['Соберите две пары подряд','Серия',2,'chain'],
  ['Примените два заклинания','Магия',2,'magic'],
  ['Соберите пять пар ×2','Пары ×2',5,'double'],
  ['Соберите три пары подряд','Серия',3,'chain'],
  ['Соберите шесть пар ×2','Пары ×2',6,'double']
 ];
 const [title,label,target,key]=goals[winter.won%goals.length];
 quest={title,label,target,key,value:0,done:false}
}
function rewardToast(label){
 document.querySelector('.rewardLabel')?.remove();const msg=document.createElement('span');msg.className='rewardLabel';msg.textContent=label;
 document.querySelector('.arena').append(msg);
 setTimeout(()=>msg.remove(),1700)
}
function achieve(key,amount=1){
 if(quest.done||quest.key!==key)return;
 quest.value=Math.min(quest.target,key==='chain'?Math.max(quest.value,amount):quest.value+amount);
 if(quest.value===quest.target){quest.done=true;giveXP(6);status='Задание выполнено! +6 опыта';bump($('rank'));sfx('stage');rewardToast('Задание выполнено · +6 опыта')}
}
function costIcons(d,c){
 return (d?'<span>'+d+food('d')+'</span>':'')+(c?'<span>'+c+food('c')+'</span>':'')
}
function canPay(row){
 const fee=row[3][winter[row[0]]];return !!fee&&lvl()>=fee[0]&&bag.d>=fee[1]&&bag.c>=fee[2]&&tradeAllowed()
}
function renderRank(){
 const l=lvl(),base=floorFor(l),next=floorFor(l+1),f=(winter.xp-base)/(next-base);
 $('ranknum').textContent='Ур. '+l;
 $('rankfill').style.width=f*100+'%';
 $('rank').classList.toggle('canbuy',upgrades.some(canPay));
 $('rank').setAttribute('aria-label','Прокачка. Уровень '+l+'. '+winter.xp+' опыта. '+quest.title);
 $('rank').title=quest.title+' · '+quest.value+' из '+quest.target;
 $('magicCount').textContent=spins;
 $('magic').setAttribute('aria-label','Магия скобок. Зарядов '+spins+' из '+maxMagic()+'. Открыть описание заклинаний');
 $('magic').setAttribute('aria-live','polite');
 $('magic').title='Заряды магии · '+spins+' из '+maxMagic()+'. Нажмите, чтобы посмотреть заклинания';
 $('magic').classList.toggle('out',!spins);
}
let newToy=false;
function trinket(n){
 return '<svg class="souvenir" viewBox="-54 -70 108 129" fill="none" stroke="none" aria-hidden="true"><use href="#orn-'+n+'"/></svg>'
}
function collectionRow(){
 const count=winter.toys;
 return '<section class="tree"><div><b>Ёлочные игрушки · '+count+'/10</b><span>'+(count===10?'Сияние открыто!':'За победу с заданием')+'</span></div><div class="ornrow">'+Array.from({length:10},(_,i)=>'<span class="'+(i<count?'got':'unfound')+'">'+trinket(i)+'</span>').join('')+'</div></section>'
}
function badgeWin(){
 if(!newToy)return '';
 return '<div class="toywon">'+trinket(winter.toys-1)+'<span><b>Новая игрушка · '+winter.toys+'/10</b><small>'+(winter.toys===10?'Северное сияние теперь над лесом!':'Смотрите коллекцию в мастерской')+'</small></span></div>'
}
function workshop(msg=''){
 if(!el.length||locked||tradeOpen||videoOpen||!step())return;
 const l=lvl(),nxt=floorFor(l+1),start=floorFor(l);
 const summary='<section class="xpbox"><div><b>Уровень '+l+'</b><span>'+winter.xp+' / '+nxt+' опыта</span></div><div class="xpbar"><i style="width:'+100*(winter.xp-start)/(nxt-start)+'%"></i></div><div class="taskline">'+(quest.done?'✓ Задание выполнено':quest.title+' · '+quest.value+'/'+quest.target)+' <b>+6 опыта</b></div></section>';
 const stock='<div class="upstock">В запасе '+costIcons(bag.d,bag.c)+(bag.d+bag.c?'':'пока пусто')+'</div>';
 const list=upgrades.map(row=>{
  const [key,name,detail,tiers,art]=row,rank=winter[key],fee=tiers[rank];
  const buy=canPay(row),wait=fee&&l<fee[0],txt=!fee?'Максимум':wait?'С ур. '+fee[0]:buy?'Улучшить':'Нужно';
  const need=fee?costIcons(fee[1],fee[2]):'';
  return '<section class="perk '+(buy?'buy':'')+'">'+boostArt(art)+'<div><b>'+name+' <small>'+rank+'/'+tiers.length+'</small></b><small>'+detail+'</small></div><button data-upgrade="'+key+'" '+(buy?'':'disabled')+'><b>'+txt+'</b><span>'+need+'</span></button></section>'
 }).join('');
 sheet('skills','Мастерская','cup',summary+collectionRow()+stock+'<div class="perks">'+list+'</div><p class="skillnote" role="status">'+(msg||(temporary?'Вторая вкладка. Прогресс этой партии сохранится только до закрытия вкладки.':'За пару +2 опыта, за победу +8, за блюдо +1. Улучшения остаются с вами.'))+'</p>');
 body.querySelectorAll('[data-upgrade]').forEach(btn=>btn.onclick=()=>{
  const row=upgrades.find(x=>x[0]===btn.dataset.upgrade);
  if(!row||!canPay(row))return;
  const [key,name,,tiers]=row,[,d,c]=tiers[winter[key]];
  bag.d-=d;bag.c-=c;winter[key]++;
  if(key==='power'&&state!=='done')spins++;
  if(key==='clock'&&timed&&state!=='done')rem+=5000;
  persist();sfx('stage');updateHUD();workshop('Улучшение «'+name+'» получено!');
  bump(body.querySelector('[data-upgrade="'+key+'"]').closest('.perk'))
 });
 action(state==='done'?'К итогам':'Вернуться к игре',hide,'primary');
 action('На кухню',()=>kitchen(),'secondary');
 openSheet()
}
function collection(){
 if(!el.length||videoOpen||locked||tradeOpen||!window.WinterVideos||!step())return;
 if(!screen){freezeEvent();screen='videos'}
 videoOpen=true;
 const back=()=>{videoOpen=false;if(screen==='videos'){screen='';last=performance.now();resumeEvent()}updateHUD()};
 try{window.WinterVideos.open({close:back,saved:()=>sfx('stage')})}catch(err){back();throw err}
}


function restoreBag(store){
 storage=store;restoreWinter(store);
 try{const a=JSON.parse(store.getItem(farmKey));if(a&&Array.isArray(a.i)&&[4,8].includes(a.i.length)&&[a.d,a.c,a.made,...a.i].every(x=>Number.isSafeInteger(x)&&x>=0)){
 bag.d=a.d;bag.c=a.c;bag.i=ingredient.map((_,i)=>a.i[i]??0);bag.made=a.made;
 if(Array.isArray(a.prep)&&a.prep.length===4&&a.prep.every(x=>Number.isSafeInteger(x)&&x>=0))bag.prep=a.prep.slice()
 }}catch{}
}
async function loadBag(){
 try{
 if(navigator.locks){
  await new Promise(resolve=>{
    // Older releases hold a pantry-only lock. Only another winter client
    // should take the second-player slot and use a temporary inventory.
    navigator.locks.request(saveKey,{ifAvailable:true},async lock=>{
     temporary=!lock;
     try{restoreBag(lock?localStorage:sessionStorage)}catch{}resolve();
     if(lock)await new Promise(r=>window.addEventListener('pagehide',r,{once:true}))
    }).catch(()=>resolve())
  })
 }else restoreBag(localStorage)
 }catch{}
}
function persist(){try{storage?.setItem(farmKey,JSON.stringify(bag));storage?.setItem(saveKey,JSON.stringify(winter))}catch{}}
function produce(n){return '<i class="produce p'+n+'" aria-hidden="true"></i>'}
function food(k){return '<i aria-hidden="true" class="dish food-'+k+'"></i>'}
function tradeAllowed(){return !tradeBusy&&!window.TradeNet?.state()?.pending}
function connectLobby(){
 if(!window.Exchange)return;
 window.Exchange.init({
  market:marketState,deal:doDeal,
  avatar:(index,c)=>copyPhoto(sprites[index]?index:0,c),
  balance:()=>({d:bag.d,c:bag.c}),setBusy:b=>{tradeBusy=b},
  swap:(give,receive,id,player)=>{
   if(!['d','c'].includes(give)||!['d','c'].includes(receive)||give===receive||bag[give]<1)return false;
   bag[give]--;bag[receive]++;persist();updateHUD();return true
  },
  notify:n=>$('trade').classList.toggle('notified',!!n),
  onClose:()=>{
    tradeOpen=false;if(screen==='trade'){screen='';last=performance.now();resumeEvent()}
    if(screen==='kitchen')kitchen();
    if(screen==='end')resultScreen(over);updateHUD()
  }
 })
}
function trade(){
 if(locked||tradeOpen||!window.Exchange||!step())return;
 if(!screen){freezeEvent();screen='trade'}
 tradeOpen=true;window.Exchange.open()
}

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
 for(let i=0;i<16;i++){
   const b=document.createElement('button');b.type='button';b.className='tile';
   b.innerHTML='<span class="turn" aria-hidden="true"><span class="back"><span class="ice-glints"></span></span><span class="portrait"><canvas></canvas></span></span><span class="tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span>';
   el.push(b);b.addEventListener('click',()=>pick(i));
   b.addEventListener('pointerenter',()=>{if(aiming)highlightLane(i)});b.addEventListener('pointerleave',()=>highlightLane(null));
 }
 for(let i=0;i<COUNT;i++){const p=document.createElement('i');$('lights').append(p);lights.push(p)}
}
function describe(i){
 const b=el[i],open=b.classList.contains('open'),active=selected.includes(i);
 b.setAttribute('aria-pressed',String(active));
 b.setAttribute('aria-label',(positions[i]+1)+'. '+(b.disabled?'Пара собрана':(open?art[round[i]][0]:'Закрытый кубик')+(active?', выбран':'')+(b.classList.contains('double')? ', двойная награда':'')+(b.classList.contains('available')?', можно усилить':'')))
}
function face(i,open){
 const b=el[i];b.classList.toggle('open',open);b.classList.toggle('selected',selected.includes(i));describe(i)
}
let aiming=null,spins=2;
function canAim(index){
 return !el[index].disabled&&!brackets.some(z=>z.indices.some(m=>round[m]===round[index]))
}
let magnet=false,riskLeft=0,riskUsed=false,riskWon=false,magicSource=null;
function magicReset(){
 golden.d=golden.c=false;cancelAnimationFrame(cookingFrame);
 magnet=false;riskLeft=0;riskUsed=riskWon=false;magicSource=null;
 earned=0;startingLevel=lvl();newQuest();newToy=false;scene.classList.toggle('polar',winter.toys===10);
 field.classList.remove('aurora','magnetic','riskOn')
}
function rotors(){
 const enabled=spins>0&&(state==='playing'||state==='waiting');
 const turnable=enabled&&el.some((_,i)=>canAim(i));
 if(!turnable)aiming=null;
 if(!enabled)magnet=false;
 for(const z of brackets){
  if(z.vertical)continue;
  for(const b of z.parts){
   b.classList.toggle('spring',!!z.collected&&(enabled||canMoveRow(z)));
   b.classList.toggle('magic-ready',enabled&&!z.collected);
   b.classList.toggle('turning',aiming===z);
   b.disabled=locked||state==='done'||state==='celebrating';
   b.setAttribute('aria-label',aiming||magnet?'Отменить действие':(b===z.parts[0]?'Левая':'Правая')+' скобка. Ряд '+(1+Math.floor(z.at/5))+'. Магия и сдвиг скобок. Зарядов '+spins)
  }
 }
 field.classList.toggle('aiming',!!aiming);field.classList.toggle('magnetic',magnet);
 field.classList.toggle('riskOn',riskLeft>0);
 if(!aiming)highlightLane(null);
 for(let i=0;i<el.length;i++){
  const target=!!aiming&&canAim(i);
  el[i].classList.toggle('available',target);describe(i)
 }
 renderSpellBar(turnable);
 if(aiming||magnet){
  $('hint').disabled=true;
  $('tip').textContent=magnet?'Выберите любого героя':status==='У этой пары уже есть ×2'?status:'Усильте до трёх кубиков'
 }else if(riskLeft){
  $('tip').textContent='Риск · ещё '+(riskLeft===2?'две пары':'одна пара')+' без ошибки';
 }else if(!status&&!selected.length&&state==='playing'&&!quest.done){
  $('tip').textContent=quest.label+' '+quest.value+'/'+quest.target+' · +6 опыта'
 }
 $('magic').disabled=locked||state==='done';
 $('riskCount').textContent=riskLeft?'🔥 '+(2-riskLeft)+'/2':'';
 $('riskCount').hidden=!riskLeft;
 renderRank()
}
function clearTarget(){
 aiming=null;magnet=false;status='';updateHUD();note('Выбор отменён. Заряд сохранён.')
}
function useMagic(){
 spins--;achieve('magic');persist();bump($('magicCount'));
}
function cancelRisk(){
 const was=riskLeft>0;riskLeft=0;
 return was
}
function defaultRow(){
 return brackets.find(z=>!z.vertical&&canMoveRow(z)&&z.indices.length<3)||brackets.find(z=>!z.vertical&&canMoveRow(z))||brackets.find(z=>!z.vertical)
}
function spellOptions(turns=el.some((_,i)=>canAim(i))){
 return [
  ['Поворот',turns?'До трёх кубиков по вертикали получат ×2.':'Все оставшиеся пары усилены.',turns],
  ['Сияние','Откройте до '+(4+winter.sight)+' кубиков на 1,8 с. Серия сохранится.',true],
  ['Магнит',selected.length?'Притяните пару к выбранному герою.':'Выберите один кубик. Второй прилетит сам.',true],
  ['Риск',riskUsed?(riskWon?'Вы забрали по порции каждого ингредиента!':riskLeft?'Ставка уже сделана.':'В этом раунде попытка использована.'):hits>6?'Нужно минимум две пары на поле.':'Две пары подряд без ошибки дадут все 8 ингредиентов.',!riskUsed&&hits<=6]
 ];
}
const quickSpells=[...document.querySelectorAll('#instruction [data-spell]')];
function renderSpellBar(turnable){
 const blocked=locked||state==='done'||state==='celebrating';
 const options=spellOptions(turnable);
 quickSpells.forEach((b,i)=>{
  const [name,desc,ok]=options[i];
  const chosen=i===0&&!!aiming||i===2&&magnet;
  const glowing=i===1&&field.classList.contains('aurora');
  const label=chosen?'Отмена':name;
  if(b.lastElementChild.textContent!==label)b.lastElementChild.textContent=label;
  b.disabled=blocked||!spins||!ok||glowing;
  b.classList.toggle('casting',chosen||glowing||i===3&&riskLeft>0);
  if(i===0||i===2)b.setAttribute('aria-pressed',String(chosen));
  const help=chosen?'Выберите кубик или нажмите ещё раз для отмены.':!spins?'Заряды восстановятся в новом раунде.':desc;
  b.title=name+' ('+(i+1)+') · '+help+(spins&&ok&&!chosen?' Цена — 1 заряд.':'');
  b.setAttribute('aria-label',(chosen?'Отмена · ':'')+name+'. '+help)
 });
 $('shiftQuick').disabled=blocked;
}
function quickSpell(i){
 if(!el.length||locked||screen||tradeOpen||videoOpen||state==='done'||state==='celebrating'||!step())return;
 if(i===4){previewShift(defaultRow());return}
 const b=quickSpells[i];if(!b||b.disabled)return;
 if(i===0&&aiming||i===2&&magnet){clearTarget();return}
 aiming=null;magnet=false;highlightLane(null);
 magicSource=defaultRow();
 castSpell(i,true)
}
function openMagic(group=null){
 if(!el.length||locked||screen||tradeOpen||videoOpen||state==='done'||!step())return;
 if(magnet||aiming){
  clearTarget();
  if(group)return
 }
 magicSource=group||defaultRow();
 const options=spellOptions();
 const list=options.map(([name,desc,ok],i)=>'<button class="spellcard" data-cast="'+i+'" '+(spins&&ok?'':'disabled')+'>'+boostArt(i)+'<b>'+name+'</b><small>'+desc+'</small></button>').join('');
 sheet('magic','Магия скобок','snow',
   '<div class="charges">'+Array.from({length:maxMagic()},(_,i)=>'<i class="'+(i<spins?'lit':'')+'">✦</i>').join('')+'<b>'+spins+' / '+maxMagic()+'</b></div>'+
   '<div class="spellgrid">'+list+'</div><p class="skillnote">'+(!spins?'Заряды вернутся в следующей игре.':riskLeft?'Подсказка, магнит или ошибка прервут ставку.':'Заклинание стоит один заряд. Подсказка, магнит или ошибка прерывают ставку.')+'</p>');
 body.querySelectorAll('[data-cast]').forEach(b=>b.onclick=()=>castSpell(+b.dataset.cast));
 const move=action('Сдвинуть скобки · 1 угощение',()=>previewShift(magicSource),'primary');move.id='moveBrackets';
 action('Вернуться к игре',hide,'secondary');openSheet()
}
// A paid move preserves the order and identity of the three tiles in a row.
// No payment, reward or card movement happens while previewing the endpoints.
function rowCards(z){
 const row=Math.floor(z.at/5);
 return positions.map((p,i)=>i).filter(i=>Math.floor(positions[i]/5)===row).sort((a,b)=>positions[a]-positions[b])
}
function canMoveRow(z){return rowCards(z).some(i=>!el[i].disabled)}
function bindBracket(b,z,rightSide){
 b.title='Нажмите для магии или потяните вбок для сдвига';
 let drag=null;
 b.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||locked||screen||aiming||magnet||b.disabled)return;
  drag={id:e.pointerId,x:e.clientX,step:b.offsetWidth*1.08};
  b.setPointerCapture(e.pointerId)
 });
 function drop(){drag=null;b.classList.remove('dragging');b.style.removeProperty('--pull')}
 b.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  b.classList.toggle('dragging',Math.abs(dx)>6);
  b.style.setProperty('--pull',Math.max(-2*drag.step,Math.min(2*drag.step,dx))+'px')
 });
 b.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=(e.clientX-drag.x)/drag.step;
  drop();
  if(Math.abs(delta)<.3||screen||tradeOpen||videoOpen||locked||aiming||magnet||!step())return;
  previewShift(z,rightSide,Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta))))
 });
 b.addEventListener('lostpointercapture',drop);
 b.addEventListener('pointercancel',drop);
 b.addEventListener('click',()=>{if(!b.disabled&&!screen)openMagic(z)})
}
function previewShift(group,rightSide=false,delta=0){
 if(!group||group.vertical||locked||!['waiting','playing'].includes(state))return;
 const rows=brackets.filter(z=>!z.vertical);
 let z=group,cards=rowCards(z),left=z.at%5,right=z.end%5;
 const options=rows.map(v=>'<button data-row="'+Math.floor(v.at/5)+'" '+(canMoveRow(v)?'':'disabled')+'>'+(1+Math.floor(v.at/5))+'</button>').join('');
 const adjust=(label,key)=>'<div><button id="'+key+'Less" aria-label="'+label+' скобка влево">←</button><b>'+label+'</b><button id="'+key+'More" aria-label="'+label+' скобка вправо">→</button></div>';
 sheet('shift','Сдвиг скобок','snow',
   '<p>Выберите ряд и двигайте скобки стрелками. Внутри может быть от 1 до 3 кубиков.</p>'+
   '<div class="rowtabs">Ряд '+options+'</div><div class="previewrow"></div>'+
   '<div class="shiftcontrols">'+adjust('Левая','left')+adjust('Правая','right')+'</div>'+
   '<p id="shiftInfo" role="status"></p><div class="paycost">За сдвиг · 1 угощение на выбор</div>');
 const d=action('',()=>confirm('d'),'primary'),c=action('',()=>confirm('c'),'primary');
 d.id='shiftD';c.id='shiftC';
 d.innerHTML=food('d')+' Драник · '+bag.d;c.innerHTML=food('c')+' Пирожное · '+bag.c;
 action('Отмена',hide,'linkbutton');
 const inside=()=>cards.slice(left,right-1);
 const live=i=>!el[i].disabled;
 const vertical=i=>brackets.some(v=>v.vertical&&v.indices.includes(i));
 function valid(){
  return (z.at%5!==left||z.end%5!==right)&&inside().some(live)&&tradeAllowed()&&
   cards.some(i=>live(i)&&!vertical(i)&&z.indices.includes(i)!==inside().includes(i))
 }
 function draw(){
  body.querySelectorAll('[data-row]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.row===Math.floor(z.at/5))));
  const line=body.querySelector('.previewrow');line.replaceChildren();
  let n=0;
  for(let p=0;p<5;p++){
   const cell=document.createElement('span');line.append(cell);
   if(p===left||p===right){
    cell.className='arm'+(p===right?' right':'');cell.append(z.parts[0].querySelector('svg').cloneNode(true));continue
   }
   const i=cards[n++],on=inside().includes(i)||vertical(i);
   if(!live(i)){cell.className='missing';cell.textContent='✦';continue}
   cell.className='previewice'+(on?' powered':'')+(selected.includes(i)?' current':'');
   if(el[i].classList.contains('open')){
    const canvas=document.createElement('canvas');copyPhoto(round[i],canvas);cell.style.background=art[round[i]][1];cell.append(canvas)
   }
  }
  $('leftLess').disabled=left===0;$('leftMore').disabled=$('rightLess').disabled=right-left===2;$('rightMore').disabled=right===4;
  const old=cards.filter(i=>live(i)&&(z.indices.includes(i)||vertical(i))).length;
  const now=cards.filter(i=>live(i)&&(inside().includes(i)||vertical(i))).length;
  const text=!tradeAllowed()?'Сначала завершите обмен.':!bag.d&&!bag.c?'Сначала приготовьте угощение на кухне.':!canMoveRow(z)?'В этом ряду уже нет кубиков. Выберите другой.':!valid()?'Измените выделение стрелками.':'Усилено в ряду · '+old+' → '+now+' '+(now<old?'(станет меньше)':'');
  $('shiftInfo').textContent=text;
  d.disabled=!valid()||bag.d<1;c.disabled=!valid()||bag.c<1
 }
 function move(r,n){
  if(r)right=Math.max(left+2,Math.min(4,right+n));
  else left=Math.max(0,Math.min(right-2,left+n));
  draw();sfx('tap',r?1:0)
 }
 body.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{
  z=rows.find(v=>Math.floor(v.at/5)===+b.dataset.row);cards=rowCards(z);left=z.at%5;right=z.end%5;draw()
 });
 $('leftLess').onclick=()=>move(false,-1);$('leftMore').onclick=()=>move(false,1);
 $('rightLess').onclick=()=>move(true,-1);$('rightMore').onclick=()=>move(true,1);
 function confirm(k){
  if(screen!=='shift'||locked||!valid()||bag[k]<1)return;
  const origin=Math.floor(z.at/5)*5,after=field.children[origin+5]||null;
  const row=Array.from(field.children).slice(origin,origin+5);
  const prior=row.map(b=>b.getBoundingClientRect().left);
  const fragment=document.createDocumentFragment();
  for(let p=0,n=0;p<5;p++){
   if(p===left||p===right){fragment.append(z.parts[p===left?0:1]);continue}
   const i=cards[n++];positions[i]=origin+p;el[i].dataset.cell=origin+p+1;fragment.append(el[i])
  }
  field.insertBefore(fragment,after);
  z.at=origin+left;z.end=origin+right;z.indices=inside();z.ids=z.indices.map(i=>round[i]);z.collected=false;
  z.parts.forEach(b=>b.classList.remove('paid','spring','turning'));
  realignColumns();
  el.forEach((b,i)=>b.classList.toggle('double',live(i)&&brackets.some(v=>v.indices.includes(i))));
  bag[k]--;aiming=null;magnet=false;persist();hide();
  status='Скобки сдвинуты · −1 '+(k==='d'?'драник':'пирожное');
  note(status);updateHUD();sfx('stage');
  if(!reduced.matches){
   const displacement=row.map((b,j)=>prior[j]-b.getBoundingClientRect().left);
   row.forEach((b,j)=>{if(displacement[j])b.animate([{translate:displacement[j]+'px 0'},{translate:'0px 0'}],{duration:380,easing:'ease-out'})});
   z.indices.filter(live).forEach(i=>burst(el[i],'#75fff9'))
  }
 }
 if(delta)move(rightSide,delta);else draw();
 openSheet();body.querySelector('.shiftcontrols button:enabled')?.focus({preventScroll:true})
}
// Vertical enchantments travel with their original cards. A shifted column can
// become multiple shorter columns, each with its own pair of visible caps.
function realignColumns(){
 for(const v of brackets.filter(b=>b.vertical&&!b.collected)){
  const portions=[];
  for(const i of v.indices.filter(i=>!el[i].disabled)){
   const tail=portions.at(-1);
   if(!tail||positions[i]!==positions[tail.at(-1)]+5)portions.push([i]);else tail.push(i)
  }
  if(portions.length<2)continue;
  v.parts.forEach(b=>b.remove());
  brackets.splice(brackets.indexOf(v),1);
  for(const indices of portions){
   const parts=['north','south'].map((cls,j)=>{
    const part=document.createElement('span');part.setAttribute('aria-hidden','true');part.className='arch '+cls;
    el[j?indices.at(-1):indices[0]].append(part);return part
   });
   brackets.push({vertical:true,indices,parts})
  }
 }
}

function castSpell(n,direct=false){
 if((direct?!!screen:screen!=='magic')||!spins||locked||!spellOptions()[n]?.[2])return;
 if(!direct)hide();
 if(!step())return;
 if(n===0){
  if(!el.some((_,i)=>canAim(i)))return;
  aiming=magicSource;status='Выберите кубик в рамке';
  if(!reduced.matches)aiming.parts.forEach(b=>b.querySelector('svg').animate([{rotate:'0deg'},{rotate:'90deg'}],{duration:285,easing:'ease-in-out'}));
  sfx('tap',0)
 }else if(n===1){
  begin();cancelEvent();clearHint();useMagic();
  const pool=shuffle(el.map((b,i)=>i).filter(i=>!el[i].disabled&&!selected.includes(i)));
  if(selected.length)face(selected[0],false);
  const reveal=pool.slice(0,4+winter.sight);
  field.classList.add('aurora');
  reveal.forEach((i,j)=>{
    face(i,true);el[i].classList.add('hinted');
    if(!reduced.matches)el[i].animate([{scale:1},{scale:1.04},{scale:1}],{duration:430,delay:j*50})
  });
  status='Сияние · запоминайте!';sfx('stage');
  schedule(1800,()=>{clearHint();status='';updateHUD()})
 }else if(n===2){
  magnet=true;
  if(selected.length){pullPair(selected[0]);return}
  status='Выберите кубик для магнита';sfx('tap',2)
 }else if(n===3&&!riskUsed&&hits<=6){
  begin();cancelEvent();clearHint();
  if(selected.length)face(selected[0],false);
  riskUsed=true;riskLeft=2;useMagic();sfx('stage');status='Риск · две пары без ошибки'
 }
 updateHUD();note(status)
}
function pullPair(i){
 const other=round.findIndex((n,j)=>j!==i&&!el[j].disabled&&n===round[i]);
 if(other<0||!spins)return;
 begin();cancelEvent();clearHint();magnet=false;useMagic();cancelRisk();
 selected=[i,other];locked=true;
 face(i,true);face(other,true);
 status='Магнит нашёл пару!';sfx('stage');updateHUD();
 const a=el[i].getBoundingClientRect(),b=el[other].getBoundingClientRect();
 if(!reduced.matches){
  const dx=a.x-b.x,dy=a.y-b.y;
  for(const [j,t] of [i,other].entries()){
   const pixel=document.createElement('canvas');copyPhoto(round[i],pixel);
   const from=j?b:a;
   pixel.className='pullSprite';pixel.style.cssText='left:'+from.x+'px;top:'+from.y+'px;width:'+from.width+'px;height:'+from.height+'px;background:'+art[round[i]][1];
   document.body.append(pixel);
   const dest='translate('+((j?1:-1)*dx*.5+(j?1:-1)*a.width*.39)+'px,'+((j?1:-1)*dy*.5)+'px) scale(.8)';
   pixel.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(.96)',offset:.15},{opacity:1,transform:dest,offset:.7},{opacity:0,transform:dest}],{duration:690,easing:'ease-in-out'}).finished.then(()=>pixel.remove(),()=>pixel.remove())
  }
 }
 schedule(reduced.matches?40:470,()=>match(round[i]))
}
function scored(multi){
 giveXP(2);if(multi)achieve('double');achieve('chain',streak);
 if(riskLeft&&--riskLeft===0){
  riskWon=true;for(let i=0;i<ingredient.length;i++){bag.i[i]++;flyToken($('magic'),$('stage'),i,i*110)}
  status='Риск оправдался! +8 ингредиентов';rewardToast('Риск оправдался · +8 ингредиентов');sfx('win');burst($('stage'),'#ffc555')
 }
}

function laneFor(i){
 if(!canAim(i))return [];
 // Compare every legal contiguous window containing the chosen cube.
 // On a four-tile line, avoid wasting a charge on both halves of a pair.
 const p=positions[i];
 let best=[i],score=0;
 for(let len=3;len>0;len--){
  for(let offset=1-len;offset<=0;offset++){
   const line=Array.from({length:len},(_,j)=>positions.indexOf(p+(offset+j)*5));
   if(!line.every(n=>n>=0&&canAim(n)))continue;
   const value=new Set(line.map(n=>round[n])).size*10+len;
   if(value>score){best=line;score=value}
  }
 }
 return best
}
function highlightLane(i){
 const lane=aiming&&i!==null?laneFor(i):[];
 el.forEach((card,j)=>card.classList.toggle('lanePreview',lane.includes(j)))
}
function transfer(i){
 if(!canAim(i)){status='У этой пары уже есть ×2';note(status);updateHUD();return}
 const z=aiming,target=el[i],lane=laneFor(i);z.spent=true;useMagic();aiming=null;highlightLane(null);
 const next={vertical:true,indices:lane,parts:[]};
 brackets.push(next);
 lane.forEach(n=>el[n].classList.add('double','vertical'));
 z.parts.forEach((b,k)=>{
  const tile=el[lane[k?lane.length-1:0]];
  const mark=document.createElement('span');mark.className='arch '+(k?'south':'north');
  mark.setAttribute('aria-hidden','true');tile.append(mark);next.parts.push(mark);
  if(reduced.matches)return;
  const a=b.getBoundingClientRect(),d=tile.getBoundingClientRect();
  const clone=b.querySelector('svg').cloneNode(true);
  clone.setAttribute('aria-hidden','true');
  Object.assign(clone.style,{pointerEvents:'none',position:'fixed',left:a.left+a.width*.31+'px',top:a.top+a.height*.13+'px',width:a.width*.38+'px',height:a.height*.74+'px',zIndex:9,fill:'#66ffff',stroke:'#fff',filter:'drop-shadow(0 0 6px #07eeff)',scale:k?'-1 1':'1 1'});
  document.body.append(clone);
  const x=d.left+d.width*.5-a.left-a.width*.5,y=d.top+d.height*(k?.97:.03)-a.top-a.height*.5;
  clone.animate([{translate:'0px 0px',rotate:'0deg'},{translate:x*.55+'px '+(y*.55-28)+'px',rotate:'60deg',offset:.55},{translate:x+'px '+y+'px',rotate:'90deg'}],{duration:410,easing:'ease-in-out',fill:'both'}).finished.then(()=>clone.remove(),()=>clone.remove());
  mark.animate([{opacity:0},{opacity:1}],{duration:120,delay:345,fill:'backwards'})
 });
 if(!selected.length&&!target.classList.contains('hinted'))pick(i);
 status='×2 · '+(lane.length===1?'Один кубик':lane.length+' кубика в скобках');updateHUD();sfx('stage');note(status)
}
function payBrackets(zone,pair){
 const live=zone.indices.filter(i=>!pair.includes(i)&&!el[i].disabled);
 if(live.length){
  if(zone.vertical){
   zone.parts.forEach((part,k)=>el[live[k?live.length-1:0]].append(part))
  }else if(!reduced.matches){
   zone.parts.forEach(b=>b.animate([{scale:1},{scale:1.13,filter:'brightness(1.6)'},{scale:1}],{duration:420}))
  }
  return
 }
 zone.collected=true;
 zone.parts.forEach((b,k)=>{
  if(zone.vertical){b.remove();return}
  if(!reduced.matches)b.animate([{translate:'0 0',opacity:1},{translate:(k?'-47%':'47%')+' 0',scale:1.13,filter:'brightness(1.45)',offset:.52},{translate:'0 0',scale:1,opacity:.8}],{duration:425,easing:'ease-in-out'});
  b.classList.add('paid');b.disabled=true
 })
}


function deal(){
 aiming=null;spins=maxMagic();magicReset();el.forEach(b=>b.querySelectorAll('.arch').forEach(t=>t.remove()));
 field.replaceChildren();brackets.length=0;positions.length=0;
 const decks=[shuffle([shuffle([1,3,5,7])[0],10]),shuffle([8,12]),shuffle([shuffle([0,2,4,6])[0],9]),shuffle([shuffle([11,14,15])[0],13])];
 const bonuses=shuffle(decks.map(a=>a[0])),others=shuffle(decks.map(a=>a[1]));
 const [a,b,c,d]=bonuses;
 // Seven ice faces. A pair can span two zones, but never pays more than once.
 const runs=shuffle([shuffle([a,b,c]),shuffle([a,d]),[b],[c]]);
 const trioRow=runs.findIndex(run=>run.length===3);
 const trioTop=trioRow<2;
 const lane=random()<.5?0:4;
 const zones=[0,1,3,4].map((row,j)=>{
  const ids=runs[j],space=3-ids.length;
  const offset=(row<2)!==trioTop?(lane===0?1+Math.floor(random()*space):Math.floor(random()*space)):Math.floor(random()*(space+1));
  const at=row*5+offset;
  return {at,end:at+ids.length+1,ids,indices:[],parts:[]}
 });
 // Keep one genuine three-card vertical opportunity in every fresh deal.
 const runway=(trioTop?[2,3,4]:[0,1,2]).map(r=>r*5+lane);
 const pool=shuffle([d,...others,others[3]]);
 const extra=shuffle(others.slice(0,3));
 brackets.push(...zones);

 let n=0;round=[];
 for(let p=0;p<25;p++){
  if(p===12){
    const center=document.createElement('button');center.type='button';center.id='stage';center.title='Кухня и запасы';
    center.innerHTML='<span class="cookIcon">🍳</span><strong>Кухня</strong><small id="ready"></small>';
    center.addEventListener('click',()=>kitchen());field.append(center);continue
  }
  const zone=zones.find(z=>p>=z.at&&p<=z.end);
  if(zone&&(p===zone.at||p===zone.end)){
   const b=document.createElement('button');b.type='button';
   b.className='bracket '+(p===zone.at?'before':'after');
   if(!reduced.matches)b.animate([{translate:'0 -28%',opacity:.05},{translate:'0 6%',opacity:1,offset:.77},{translate:'0 0',opacity:1}],{duration:380,delay:35*p,fill:'backwards'});
   b.setAttribute('aria-label','Скобка. Открыть кубик с двойной наградой');
   b.innerHTML='<svg viewBox="0 0 42 100" aria-hidden="true"><path d="M37 5H20Q-11 50 20 95H37Q8 50 37 5Z"/></svg>';
   bindBracket(b,zone,p===zone.end);
   zone.parts.push(b);field.append(b);continue
  }
  const b=el[n],id=zone?zone.ids[p-zone.at-1]:runway.includes(p)?extra.pop():pool.pop(),a=art[id];
  b.getAnimations().forEach(x=>x.cancel());
  b.className='tile';b.disabled=false;b.dataset.id=id;b.dataset.cell=p+1;
  b.style.setProperty("--glint",((p%5)*.177+Math.floor(p/5)*.136-.26).toFixed(3)+"s");
  if(zone){zone.indices.push(n);b.classList.add('double')}
  b.style.setProperty('--bg',a[1]);b.style.setProperty('--light',a[2]);b.style.setProperty('--edge',a[3]);
  positions.push(p);round.push(id);copyPhoto(id,b.querySelector('canvas'));describe(n);
  field.append(b);n++
 }
 updateHUD();note('Найдите восемь пар. Маскот между голубыми скобками даёт двойную порцию.')
}
function bump(elem){if(!reduced.matches)elem.animate([{scale:1.2,color:'#ffdb63'},{scale:1}],{duration:300,easing:'ease-out'})}
function updateHUD(){
 if(!$('ready'))return;
 $('matched').textContent=hits;$('draniki').textContent=bag.d;$('cakes').textContent=bag.c;
 const ready=canMake('d')+canMake('c');
 $('ready').textContent=ready?'Готовить ×'+ready:'Запасы';
 $('stockStrip').hidden=!bag.i.some(Boolean);
 $('stage').classList.toggle('ready',ready>0);
 $('stage').setAttribute('aria-label','Кухня. Доступно блюд '+ready);
 $('hint').disabled=(!freeHint&&bag.d<1)||locked||state==='done'||!!field.querySelector('.hinted')||(!freeHint&&!tradeAllowed());
 $('hintCost').innerHTML=freeHint?'Бесплатно':'1 '+food('d');
 $('hint').setAttribute('aria-label',freeHint?'Бесплатная подсказка':'Подсказка за один драник');
 $('extra').hidden=!timed;
 $('extra').disabled=!timed||extraUsed||bag.c<1||locked||state!=='playing'||!tradeAllowed();
 $('extraLabel').textContent=extraUsed?'Взято':'+8 сек';
 $('extra').setAttribute('aria-label',extraUsed?'Дополнительное время уже взято':'Добавить 8 секунд за одно пирожное');
 lights.forEach((v,i)=>v.classList.toggle('on',i<hits));
 $('stockStrip').innerHTML=bag.i.map((v,i)=>v?'<span title="'+sellers[i]+' · '+ingredient[i]+'">'+produce(i)+v+'</span>':'').join('');
 $('tip').classList.toggle('combo',ready>0||streak>=2);
 $('tip').textContent=state==='done'?'Игра завершена':status||(selected.length?'Откройте второй кубик':state==='waiting'&&temporary?'Вторая вкладка · временные запасы':ready?'На кухне можно готовить!':state==='waiting'?'Найдите 8 пар · В скобках награда ×2':'Между скобками награда ×2');
 rotors();renderTime();fitStock()
}
function fitStock(){
 const line=$('stockStrip').parentElement;
 line.classList.toggle('tight',line.getBoundingClientRect().bottom+29>innerHeight)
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
 field.classList.remove('aurora');
 el.forEach((b,i)=>{if(b.classList.contains('hinted')){b.classList.remove('hinted');face(i,false)}})
}
function clearUI(){cancelEvent();clearHint();selected=[];el.forEach((b,i)=>face(i,false))}
function reset(){
 locked=false;if(dialog.open)dialog.close();screen='';cancelEvent();
 state='waiting';hits=streak=madeThisGame=chainBonus=0;freeHint=true;extraUsed=false;rem=totalSeconds()*1000;selected=[];status='';
 rng=seed();newHosts();deal();wipeFx()
}
function flashTwin(i){
 const b=el[i];if(!b.classList.contains('double'))return;
 status='Двойная награда!';
 if(reduced.matches)return;
 const box=b.getBoundingClientRect();
 const zone=brackets.find(z=>z.indices.includes(i));
 zone.parts.forEach((v,j)=>{
  v.animate([{scale:1},{scale:1.13,filter:'brightness(1.7)'},{scale:1}],{duration:790,easing:'ease-in-out'});
  const im=document.createElement('canvas');copyPhoto(round[i],im);
  im.className='echo';im.style.cssText='left:'+box.left+'px;top:'+box.top+'px;width:'+box.width+'px;height:'+box.height+'px;background:'+art[round[i]][1];
  document.body.append(im);
  const direction=j?1:-1;
  if(zone.vertical){im.animate([{opacity:0,translate:'0 0',scale:.6},{opacity:1,translate:'0 '+direction*55+'%',scale:.71,offset:.46},{opacity:0,translate:'0 '+direction*76+'%',scale:.64}],{duration:775,delay:125,easing:'ease-out'}).finished.then(()=>im.remove(),()=>im.remove());return}
  const anim=im.animate([{opacity:0,translate:'0 0',scale:.64},{opacity:1,translate:(direction*55)+'% -12%',scale:.71,rotate:(direction*10)+'deg',offset:.36},{opacity:1,translate:(direction*63)+'% -13%',scale:.75,rotate:(direction*12)+'deg',offset:.66},{opacity:0,translate:(direction*70)+'% -28%',scale:.74}],{duration:805,delay:125,easing:'ease-out'});
  anim.finished.finally(()=>im.remove())
 })
}

function begin(){
 if(state==='waiting'){state='playing';last=performance.now();updateHUD()}
}
function pick(i){
 const b=el[i];
 if(!b||screen||tradeOpen||locked||state==='done'||b.disabled||!step())return;
 if(aiming){transfer(i);return}
 if(magnet){pullPair(i);return}
 begin();cancelEvent();clearHint();status='';
 if(!selected.length||selected[0]===i){
  selected=[i];face(i,true);flashTwin(i);sfx('tap',0);updateHUD();note(art[round[i]][0]+'. Найдите пару.');
  schedule(1050+150*winter.sight,()=>{face(i,false);status='';updateHUD()});
  return
 }
 const other=selected[0];
 selected.push(i);locked=true;face(other,true);face(i,true);flashTwin(i);sfx('tap',1);
 const id=round[i];
 if(round[other]===id){match(id);return}
 streak=0;status=cancelRisk()?'Ставка не сыграла':'Разные эмоции. Запомните их!';updateHUD();
 note(art[round[other]][0]+'. '+art[id][0]+'. Разные эмоции.');
 schedule(900,()=>{
  selected=[];face(i,false);face(other,false);locked=false;sfx('miss');status='';updateHUD();step()
 })
}
function match(id){
 const pair=selected.slice(),groups=brackets.filter(z=>z.indices.some(i=>pair.includes(i))),zone=groups[0];
 const type=ingredients[id],qty=zone?4:2;
 streak++;hits++;bag.i[type]+=qty;
 const bonus=streak%2===0;
 if(bonus){bag.i[type^1]++;chainBonus++}
 const final=hits===COUNT;
 if(final)state='celebrating';
 status=ingredient[type]+' +'+qty+(bonus?' · '+ingredient[type^1]+' +1':'');
 scored(!!zone);persist();updateHUD();bump($('stage'));
 note(art[id][0]+'. '+status+'. Найдено пар '+hits+' из 8.');
 schedule(510,()=>{
  celebrate(id,{type,qty,bonus});groups.forEach(z=>payBrackets(z,pair));
  pair.forEach((i,j)=>{el[i].classList.add('hit');burst(el[i],art[id][1]);flyToken(el[i],$('stage'),type,j*85);if(qty===4)flyToken(el[i],$('stage'),type,155+j*85)});
  if(bonus)flyToken(el[pair[1]],$('stage'),type^1,315);
  plus(qty+' '+glyph[type]+(bonus?' +1 '+glyph[type^1]:''));sfx(zone?'stage':'pop',streak-1);
  schedule(reduced.matches?65:250,()=>{
    const focused=pair.includes(el.indexOf(document.activeElement));
    selected=[];
    pair.forEach(i=>{const b=el[i];b.className='tile gone';b.disabled=true;describe(i)});
    locked=false;
    if(final){finish(true);return}
    if(!step())return;
    if(focused)el.find(b=>!b.disabled)?.focus({preventScroll:true});
    updateHUD();
  schedule(1100,()=>{if(!aiming)status='';updateHUD();})
  })
 })
}

function hint(){
 if(aiming||magnet||locked||screen||(!freeHint&&(bag.d<1||!tradeAllowed()))||state==='done'||field.querySelector('.hinted')||!step())return;
 begin();cancelEvent();
 const first=selected[0]??el.findIndex(b=>!b.disabled);
 const other=round.findIndex((n,i)=>n===round[first]&&i!==first&&!el[i].disabled);
 if(other<0)return;
 if(freeHint)freeHint=false;else{bag.d--;persist()}streak=0;cancelRisk();
 for(const i of [first,other]){face(i,true);el[i].classList.add('hinted')}
 status='Запомните эту пару';sfx('tap',2);updateHUD();
 note('Подсказка. Кубики '+(positions[first]+1)+' и '+(positions[other]+1)+'.');
 schedule(1650,()=>{clearHint();status='';updateHUD()})
}
const body=$('modalBody'),actions=$('modalActions');
function action(label,fn,style='secondary',icon=''){
 const b=document.createElement('button');b.type='button';b.className=style;
 if(icon)b.innerHTML='<svg><use href="#i-'+icon+'"/></svg>';
 b.append(label);b.addEventListener('click',fn);actions.append(b);
 return b
}
function balances(){
 return '<div class="myfood"><span>'+food('d')+' Драники <b>'+bag.d+'</b></span><span>'+food('c')+' Пирожные <b>'+bag.c+'</b></span></div>'
}
function flyToken(source,target,content,delay=0,layer=document.body){
 if(reduced.matches||!source||!target)return;
 const from=source.getBoundingClientRect(),to=target.getBoundingClientRect();
 const x=from.left+from.width/2,y=from.top+from.height/2;
 const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y;
 const icon=document.createElement('span');icon.className='flight';
 icon.setAttribute('aria-hidden','true');icon.style.left=x+'px';icon.style.top=y+'px';
 icon.innerHTML=Number.isInteger(content)?produce(content):food(content);
 layer.append(icon);
 const angle=dx<0?-1:1;
 const path=[
  {offset:0,opacity:0,transform:'translate(-50%,-50%) scale(.36)'},
  {offset:.2,opacity:.99,transform:'translate(-50%,-50%) translate('+(dx*.12)+'px,'+(dy*.12-16)+'px) scale(1.05)'},
  {offset:.5,opacity:1,transform:'translate(-50%,-50%) translate('+(dx*.47+angle*15)+'px,'+(dy*.47-30)+'px) rotate('+angle*18+'deg)'},
  {offset:.92,opacity:.98,transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale(.74)'},
  {offset:1,opacity:0,transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale(.25)'}
 ];
 icon.animate(path,{duration:530,delay,fill:'both',easing:'ease-in-out'}).finished.then(()=>icon.remove(),()=>icon.remove());
}
// Each bowl combines equal quantities of the two ingredients in its recipe.
// Raw ingredients and bowls already prepared are kept separately.
const recipePairs=[[0,1],[4,5],[2,3],[6,7]];
const prepName=['Картофельная основа','Тесто','Крошка','Крем'];
const sellers=['Зубр','Аист','Медведь','Манул','Заяц','Снежный барс','Лиса','Амурский тигр'];
const golden={d:false,c:false};
let cookingFrame=0;
function bowl(n){return '<i aria-hidden="true" class="bowl bowl'+n+'"></i>'}
function prepCount(n){const [a,b]=recipePairs[n];return Math.min(bag.i[a],bag.i[b])}
function batches(k,includeRaw=false){
 const x=k==='d'?0:2,qty=n=>bag.prep[n]+(includeRaw?prepCount(n):0);
 return Math.min(qty(x),qty(x+1))
}
function canMake(k){return 3*batches(k,true)}
function makePrep(n){
 if(!tradeAllowed()||screen!=='kitchen')return;
 const qty=prepCount(n);if(!qty)return;
 const [a,b]=recipePairs[n],scroll=dialog.querySelector('.modalContent').scrollTop;
 bag.i[a]-=qty;bag.i[b]-=qty;bag.prep[n]+=qty;
 persist();sfx('tap',2);updateHUD();kitchen(prepName[n]+' +'+qty);
 dialog.querySelector('.modalContent').scrollTop=scroll;
 const row=$('prep'+n).closest('.mixrow');bump(row.querySelector('.bowl'));note(prepName[n]+' +'+qty)
}
function cookFinal(k,bonus){
 if(screen!=='finishcook'||!tradeAllowed())return;
 const amount=batches(k);if(!amount)return;
 cancelAnimationFrame(cookingFrame);const x=k==='d'?0:2;
 const extra=bonus&&!golden[k]?1:0;
 if(extra)golden[k]=true;
 bag.prep[x]-=amount;bag.prep[x+1]-=amount;
 const qty=amount*3+extra;
 bag[k]+=qty;bag.made+=qty;madeThisGame+=qty;giveXP(qty);
 persist();sfx(extra?'win':'stage');updateHUD();
 const summary=(extra?'В яблочко! ':'')+(k==='d'?'Драники':'Пирожные')+' +'+qty+' · +'+qty+' опыта';
 kitchen(summary);note(summary);
 if(reduced.matches)return;
 const icon=body.querySelector('.myfood .food-'+k),dest=icon.parentElement;
 flyToken($('make'+k),icon,k,0,dialog);
 icon.animate([{scale:1,rotate:'0deg'},{scale:1.26,rotate:'9deg',offset:.36},{scale:1,rotate:'0deg'}],{delay:410,duration:450,easing:'ease-out'});
 for(let n=0;n<11;n++){
  const star=document.createElement('i');star.className='sugar';star.setAttribute('aria-hidden','true');
  star.style.background=['#fff5b3','#ffc854','#b6fcff'][n%3];
  dest.append(star);
  const a=n*Math.PI*2/11,r=n%2?34:49;
  star.animate([{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'translate('+Math.sin(a)*r*.65+'px,'+Math.cos(a)*r*.54+'px) scale(1.05)',offset:.32},{opacity:0,transform:'translate('+Math.sin(a)*r*1.3+'px,'+Math.cos(a)*r+'px) rotate(65deg) scale(.26)'}],{delay:425,duration:520,fill:'both',easing:'ease-out'}).finished.then(()=>star.remove(),()=>star.remove())
 }
}
function cookStation(k){
 if(screen!=='kitchen'||!tradeAllowed())return;
 const amount=batches(k),x=k==='d'?0:2;
 if(!amount)return;
 const act=k==='d'?'Жарим драники':'Украшаем пирожные';
 const art='<div class="cookline">'+bowl(x)+'<span>+</span>'+bowl(x+1)+'<span>→</span>'+food(k)+'</div>';
 const title='<p class="yieldline">Наборов '+amount+' × 3 = <b>'+amount*3+'</b> '+food(k)+'</p>';
 const timing='<div class="meter" aria-hidden="true"><div class="sweet"></div><i id="needle"></i></div><p>Остановите стрелку в золотой зоне и получите ещё <b>+1</b>. За промах ничего не теряете.</p>';
 sheet('finishcook',act,'snow',art+title+(golden[k]?'<p>Бонус за это блюдо в этом раунде уже получен.</p>':timing));
 if(!golden[k]){
  const hit=action(k==='d'?'Перевернуть!':'Украсить!',()=>cookFinal(k,hit.dataset.gold==='yes'),'primary');
  hit.id='cookHit';
  const center=42+Math.random()*22,width=reduced.matches?34:25;
  body.querySelector('.sweet').style.cssText='left:'+(center-width/2)+'%;width:'+width+'%';
  const started=performance.now(),duration=reduced.matches?2700:1630;
  let previous=false;
  function tick(t){
   if(screen!=='finishcook'||!hit.isConnected)return;
   const f=Math.max(0,(t-started)/duration)%2,pos=1+98*(f<=1?f:2-f);
   $('needle').style.left=pos+'%';
   const inside=Math.abs(pos-center)<=width/2;
   hit.dataset.gold=inside?'yes':'no';
   if(previous!==inside){previous=inside;hit.setAttribute('aria-label',(inside?'Сейчас! ':'')+hit.textContent)}
   cookingFrame=requestAnimationFrame(tick)
  }
  tick(started)
 }
 const safe=action('Приготовить ×'+(3*amount)+(golden[k]?'':' без бонуса'),()=>cookFinal(k,false),golden[k]?'primary':'secondary');
 safe.id='cookSimple';
 action('Назад на кухню',()=>kitchen(),'linkbutton');openSheet()
}
function kitchen(done=''){
 if(!el.length||locked||tradeOpen||videoOpen||!step())return;
 cancelAnimationFrame(cookingFrame);
 let message=typeof done==='string'?done:'';
 if(!tradeAllowed())message='Завершите обмен, чтобы готовить.';
 const item=n=>'<span title="'+ingredient[n]+' · '+sellers[n]+'">'+produce(n)+' '+ingredient[n]+' <b>'+bag.i[n]+'</b></span>';
 function row(n){
  const qty=prepCount(n),[a,b]=recipePairs[n];
  const label=n?prepName[n]:'<span class="longname">Картофельная </span><span class="basename">основа</span>';
  return '<div class="mixrow"><div class="rawcol">'+item(a)+item(b)+'</div><div class="prepstock">'+bowl(n)+' <span>'+label+' <b>×'+bag.prep[n]+'</b></span></div><button id="prep'+n+'" data-q="'+qty+'" '+(!qty||!tradeAllowed()?'disabled':'')+'>'+(qty?'Смешать ×'+qty:bag.prep[n]?'В запасе':'Не хватает')+'</button></div>'
 }
 const recipes=['d','c'].map((k,j)=>{
  const n=j*2,qty=batches(k),title=j?'Пирожное «Картошка»':'Драники';
  return '<section class="prepgroup"><div class="makehead">'+food(k)+'<b>'+title+'</b><button id="make'+k+'" class="primary" '+(!qty||!tradeAllowed()?'disabled':'')+'>'+(qty?'Готовить ×'+qty*3:'Нужны заготовки')+'</button></div>'+row(n)+row(n+1)+'</section>'
 }).join('');
 sheet('kitchen','Кухня','snow',balances()+'<p class="kitchenmsg" role="status">'+(message||'Смешайте ингредиенты по парам. Две заготовки одного рецепта дают 3 угощения.')+'</p><div class="cookbook">'+recipes+'</div>');
 recipePairs.forEach((v,n)=>$('prep'+n).onclick=()=>makePrep(n));
 ['d','c'].forEach(k=>$('make'+k).onclick=()=>cookStation(k));
 action(state==='done'?'К итогам':'Вернуться к игре',hide,'primary');
 action('Ярмарка и обмен',trade);
 action('Мастерская',()=>workshop(),'linkbutton');
 action('Видеорецепты',collection,'linkbutton','live').id='cookVideo';
 openSheet()
}

function hide(){
 if(tradeOpen||videoOpen)return;
 if(screen==='finishcook'){kitchen();return}
 if(state==='done'){if(screen==='kitchen'||screen==='skills'){resultScreen(over);return}reset();return}
 last=performance.now();screen='';dialog.close();resumeEvent()
}

function sheet(which,title,icon,content){
 if(!screen)freezeEvent();screen=which;dialog.dataset.screen=which;dialog.classList.toggle('won',which==='end'&&icon==='cup');$('modalName').textContent=title;$('badge').querySelector('use').setAttribute('href','#i-'+icon);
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
 if(!el.length||screen||locked||state==='celebrating'||state==='done'||!step())return;
 if(which==='help'){
   sheet('help','Как играть','snow','<div class="examples"><canvas></canvas><canvas></canvas></div>'+
   '<p>Найдите <b>8 пар</b>'+(timed?' за '+totalSeconds()+' с':'')+'. Первый кубик через секунду закроется. Галочка сохранит выбор.</p>'+
   '<p><b>За пару — 2 порции</b>, в голубых скобках — 4. Даже если светятся оба кубика, ×2 действует один раз. Каждая вторая пара подряд даёт ещё один ингредиент.</p><p>Перетащите скобку или нажмите <b>«Сдвиг»</b>. За один драник или одно пирожное можно выделить от одного до трёх кубиков в ряду.</p><p>Кнопки над полем и клавиши <b>1–4</b> включают заклинания. Поворот усиливает столбец, сияние показывает кубики, магнит собирает пару. «Риск» награждает за две пары подряд.</p><p>Кнопка «Заряды» открывает подсказки по магии. Повторное нажатие на «Поворот» или «Магнит» отменяет выбор цели. Клавиша <b>5</b> открывает сдвиг.</p><p>Выполняйте задание и заказы на ярмарке. Нажмите <b>«Ур.»</b>, чтобы прокачать навыки за угощения.</p>'+
   '<p>Нажмите <b>«Кухня»</b> в центре. Смешайте две пары ингредиентов. Из двух заготовок получатся три драника или три пирожных. Золотая зона добавит ещё одно угощение каждого вида раз за раунд. Остатки сохраняются.</p><div class="producers">'+ingredient.map((s,i)=>'<span>'+produce(i)+'<b>'+sellers[i]+'</b>'+s+'</span>').join('')+'</div>'+
   '<p>Первая подсказка бесплатная, следующие стоят по дранику. Пирожное даёт ещё 8 секунд один раз за игру. На паузе можно отключить таймер.</p>');
   body.querySelectorAll('canvas').forEach(c=>copyPhoto(0,c));
   action('Понятно',hide,'primary')
 }else{
   sheet('pause','Пауза','pause','<p>Найдено пар <b>'+hits+' из 8</b></p><p>'+(timed?'Осталось времени <b>'+$('clock').textContent+'</b>':'Игра без таймера')+'</p>');
   action('Продолжить',hide,'primary');action('Начать заново',()=>reset(), 'secondary','redo');modeButton()
 }
 openSheet()
}
async function share(btn){
 const msg='Снежные пары на «Союзном»! Нашлось '+hits+' пар из 8. Приготовлено угощений за игру — '+madeThisGame+'. Попробуй и ты!';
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
function resultScreen(win){
 const available=canMake('d')+canMake('c');
 sheet('end',win?'Все пары найдены!':'Время вышло',win?'cup':'clock',
   '<p>Собрано пар <b>'+hits+' из 8</b> · Бонусов за серии <b>'+chainBonus+'</b></p>'+balances()+'<div class="xpwin"><b>+'+earned+' опыта</b> · '+(startingLevel<lvl()?'Новый уровень '+lvl()+'!':'Уровень '+lvl())+(quest.done?'<small>✓ '+quest.title+' · +6 опыта</small>':'')+(riskWon?'<small>«Риск» принёс 8 ингредиентов</small>':'')+(win?'<small>Новые заказы на ярмарке</small>':'')+'</div>'+
   badgeWin()+'<p>'+(available?'На кухне можно приготовить ещё <b>'+available+'</b>.':'Приготовлено за игру <b>'+madeThisGame+'</b>')+'</p>');
 action(available?'На кухню · '+available:'Кухня и запасы',()=>kitchen(),'primary');
 action('Играть ещё',()=>reset(),'secondary','redo');
 action('Мастерская · уровень '+lvl(),()=>workshop(),'secondary');
 action('Ярмарка и обмен',trade);
 const b=action('Поделиться',()=>share(b),'linkbutton','share');
 const link=document.createElement('a');link.className='linkbutton';link.target='_blank';link.href='https://soyuzny.media/';link.rel='noopener noreferrer';link.innerHTML='<svg><use href="#i-live"/></svg>Смотреть эфир';actions.append(link);openSheet()
}
function finish(win){
 if(state==='done')return;
 if(win){giveXP(8);winter.won++;winter.used=[];if(quest.done&&winter.toys<10){winter.toys++;newToy=true;scene.classList.toggle('polar',winter.toys===10)}persist()}
 state='done';over=win;clearUI();updateHUD();sfx(win?'win':'end');resultScreen(win)
}
$('extra').addEventListener('click',()=>{
 if(!timed||bag.c<1||!tradeAllowed()||extraUsed||locked||screen||state!=='playing'||!step())return;
 bag.c--;persist();extraUsed=true;rem+=8000;updateHUD();bump($('clock'));sfx('stage');note('Плюс восемь секунд.')
});
$('trade').addEventListener('click',trade);
$('rank').addEventListener('click',()=>workshop());
$('magic').addEventListener('click',()=>openMagic());
quickSpells.forEach((b,i)=>b.addEventListener('click',()=>quickSpell(i)));
$('shiftQuick').addEventListener('click',()=>quickSpell(4));
$('clips').addEventListener('click',collection);
$('stash').addEventListener('click',()=>kitchen());
$('sound').addEventListener('click',()=>{sound=!sound;save('sound',sound?'on':'off');changeSound();if(sound)sfx('tap',2);else audio.mute()});
$('pause').addEventListener('click',()=>show('pause'));$('help').addEventListener('click',()=>show('help'));$('hint').addEventListener('click',()=>{if(el.length)hint()});
$('close').addEventListener('click',hide);
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()});
dialog.addEventListener('click',e=>{if(e.target===dialog&&screen!=='end')hide()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&state==='playing'&&!screen&&!locked)show('pause');
 if(document.hidden)audio.mute()
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||tradeOpen||screen||!el.length||e.repeat)return;
 if(/^[1-5]$/.test(e.key)&&!e.shiftKey){e.preventDefault();quickSpell(Number(e.key)-1);return}
 if(e.key==='Escape'&&(aiming||magnet)){e.preventDefault();clearTarget();return}
 if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();show('pause');return}
 if(tradeOpen)return;
 const b=document.activeElement;
 if(field.contains(b)&&e.key.startsWith('Arrow')){
   e.preventDefault();const step={ArrowUp:-5,ArrowDown:5,ArrowLeft:-1,ArrowRight:1}[e.key];
   let p=[...field.children].indexOf(b);
   for(let k=0;k<25;k++){
    p=(p+step+25)%25;
    const dest=field.children[p];
    if(dest&&dest!==b&&!dest.disabled&&!dest.classList.contains('bracket')){dest.focus({preventScroll:true});return}
   }
   el.find(v=>!v.disabled&&v!==b)?.focus({preventScroll:true})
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
 for(let j=0;j<12;j++){
   const a=j*2.4,v=box.width*(.42+Math.random()*1.65),d=box.width*.13;
   pieces.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,life:.36+Math.random()*.32,t:0,r:(.035+Math.random()*.067)*box.width,spin:(Math.random()-.5)*17,angle:a,c:['#fff',color,'#ffec82','#a5edff'][j%4],spark:j%3===0})
 }
}
function plus(amt){
 if(reduced.matches)return;
 const b=field.getBoundingClientRect();
 pieces.push({label:'+'+amt,x:b.x+b.width/2,y:b.y+b.height*.48,life:.72,t:0,vy:-98,vx:0,r:b.width*.063})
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
addEventListener('resize',fitStock);
document.fonts.ready.then(fitStock);
if(reduced.addEventListener)reduced.addEventListener('change',snow);
function loadImage(image,src){
 return new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail;image.src=src})
}
Promise.all([loadImage(asset,PORTRAITS),loadBag(),...atlas.map((im,i)=>loadImage(im,sheetURLs[i]))]).then(()=>{
 prepGifts();mount();connectLobby();changeSound();snow();reset();
 setInterval(()=>{if(state==='playing'&&timed&&!screen)step()},100)
}).catch(err=>{console.error(err);$('instruction').textContent='Не удалось загрузить картинки. Обновите страницу.'});
})();

document.getElementById('stockStrip').addEventListener('click',()=>document.getElementById('stash').click());
