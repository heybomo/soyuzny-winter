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
art.push(...guests,
 ['Медведь в новогодней шапке','#ef627f','#ffc7cc','#9f2550',4,null,[802,17,707,673]],
 ['Зубр в красном шарфе','#49dcec','#c8fcff','#087ab4',4,null,[36,22,701,668]]
);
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
 if(id>=16)id-=16;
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
 quote.textContent=cheers[id%16];quote.hidden=false;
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
   const items=Array(loot.qty).fill(loot.type);
   const layout=[[],[[280,166,337,-4]],[[157,177,280,-10],[399,165,279,8]],[[134,200,246,-15],[284,121,244,4],[423,195,245,12]],
   [[185,111,205,-13],[370,111,205,8],[154,222,228,-10],[406,213,218,12]],
   [[176,105,205,-13],[378,105,204,9],[99,219,193,-8],[278,219,208,2],[451,220,195,14]],
    [[129,110,175,-14],[280,95,183,6],[434,110,175,8],[110,223,181,-8],[278,220,196,2],[450,220,182,14]],
    [[129,92,162,-14],[280,81,172,6],[434,92,162,8],[76,218,162,-8],[211,213,167,2],[352,217,167,-6],[484,215,164,14]]][items.length];
   items.forEach((type,j)=>{
    const [x,y,size,tilt]=layout[j];
    const pose=svgNode('g',{transform:'translate('+x+' '+y+') rotate('+tilt+')'});
    const frame=svgNode('svg',{class:'resource','data-type':type,x:-size/2,y:-size/2,width:size,height:size,viewBox:(type*887)+' 0 887 887',overflow:'hidden'});
    frame.style.width=frame.style.height=size+'px';frame.append(svgNode('use',{href:'#treats'}));pose.append(frame);root.append(pose);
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
let sound=get('sound','off')==='on';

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


function note(msg){$('ann').textContent=msg}
function sfx(name,k){if(sound){audio.set(true);audio.play(name,k)}}
function changeSound(){
 $('sound').querySelector('use').setAttribute('href',sound?'#i-sound':'#i-muted');
 $('sound').title=sound?'Выключить звук':'Включить звук';
 $('sound').setAttribute('aria-label',$('sound').title);
 $('sound').setAttribute('aria-pressed',String(sound));
}
function bump(elem){if(!reduced.matches)elem.animate([{scale:1.2,color:'#ffdb63'},{scale:1}],{duration:300,easing:'ease-out'})}
function action(label,fn,style='secondary',icon=''){
 const b=document.createElement('button');b.type='button';b.className=style;
 if(icon)b.innerHTML='<svg><use href="#i-'+icon+'"/></svg>';
 b.append(label);b.addEventListener('click',fn);actions.append(b);
 return b
}
function flyToken(source,target,content,delay=0,layer=document.body){
 if(reduced.matches||!source||!target)return;
 const from=source.getBoundingClientRect(),to=target.getBoundingClientRect();
 const x=from.left+from.width/2,y=from.top+from.height/2;
 const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y;
 const icon=document.createElement('span');icon.className='flight';
 icon.setAttribute('aria-hidden','true');icon.style.left=x+'px';icon.style.top=y+'px';
 icon.innerHTML=food(content);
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

function food(k){return '<i aria-hidden="true" class="dish food-'+k+'"></i>'}
// An attempt consists of two distinct tiles. Pauses never forfeit an attempt.
const body=$('modalBody'),actions=$('modalActions');
const api='https://soyuzny-pairs-scores.steelybookmark128.chatgpt.site/scores';
const online=location.protocol==='https:'&&location.hostname==='heybomo.github.io';
const scoreKey='soyuzny.pairs.scores.v1',resumeKey='soyuzny.pairs.run.v1';
const memoRead=(db,key,def)=>{try{return JSON.parse(window[db].getItem(key))??def}catch{return def}};
function memoWrite(db,key,value){try{window[db].setItem(key,JSON.stringify(value));return true}catch{return false}}
const lastPage=boards.length-1;
let run,level=0,round=[],hits=0,selected=null,streak=0,locked=true,screen='',videoOpen=false;
let wallet={d:0,c:0,moves:0},lost=new Set(),tiles=[],hinted=[],hintTimer=0,firstTimer=0;
let message='',previous={d:0,c:0},sortBy='d',requestSeq=0;
const opposite=k=>k==='d'?'c':'d';
function nice(n,one,two,many){return n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?two:many}
function amount(k,n){return n+' '+(k==='d'?nice(n,'драник','драника','драников'):nice(n,'пирожное','пирожных','пирожных'))}
function saveRun(){memoWrite('sessionStorage',resumeKey,run)}
function start(){
 run={runId:crypto.randomUUID(),levels:[[]],hints:[]};
 saveRun();enter()
}
function restore(){
 run=memoRead('sessionStorage',resumeKey,null);
 if(!run||typeof run.runId!=='string'||!Array.isArray(run.levels)||!run.levels.length||run.levels.length>boards.length||!Array.isArray(run.hints))return start();
 try{enter()}catch{start()}
}
function compute(){
 wallet={d:0,c:0,moves:0};
 for(let j=0;j<run.levels.length;j++){
  previous={d:wallet.d,c:wallet.c};round=deal(j,run.runId);streak=hits=0;lost.clear();
  for(const [a,b] of run.levels[j]){
   if(!Number.isInteger(a)||!Number.isInteger(b)||a===b||a<0||b<0||a>=round.length||b>=round.length||lost.has(a)||lost.has(b))throw Error('Invalid saved move');
   credit(a,b)
  }
  if(j<level&&lost.size!==round.length)throw Error('Unfinished field')
 }
}
function credit(a,b){
 wallet.moves++;
 if(round[a]!==round[b]){streak=0;return null}
 const earned=reward(round[a],++streak);
 lost.add(a);lost.add(b);hits++;
 wallet.d+=earned.d;wallet.c+=earned.c;
 return earned
}
function enter(){
 closeSheet();clearTimeout(firstTimer);clearHints();locked=false;selected=null;
 level=run.levels.length-1;compute();newHosts();wipeFx();
 const [cols,rows]=boards[level];
 field.style.setProperty('--cols',cols);field.style.setProperty('--rows',rows);
 field.parentElement.style.setProperty('--long',Math.max(cols,rows));
 field.parentElement.style.setProperty('--ratio',cols/rows);
 field.setAttribute('aria-label','Поле '+cols+' на '+rows+'. Найдите одинаковые картинки.');
 $('levelLabel').textContent='Уровень '+(level+1)+' из '+boards.length;
 $('dimensions').textContent=cols+' × '+rows;
 $('trail').innerHTML=boards.map((_,j)=>'<i class="'+(j===level?'now':j<level?'past':'')+'"></i>').join('');
 $('pairCount').textContent=round.length/2;
 $('lights').innerHTML='<i></i>'.repeat(round.length/2);
 field.replaceChildren();
 tiles=round.map((id,i)=>{
  const b=document.createElement('button');b.type='button';b.className='tile';b.dataset.id=id;b.dataset.cell=i+1;
  b.innerHTML='<span class="turn" aria-hidden="true"><span class="back"><span class="ice-glints"></span></span><span class="portrait"><canvas></canvas></span></span><span class="tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span>';
  ['--bg','--light','--edge'].forEach((key,n)=>b.style.setProperty(key,art[id][n+1]));
  b.style.setProperty('--glint',((i%cols)*.14+Math.floor(i/cols)*.13-.23)+'s');
  copyPhoto(id,b.querySelector('canvas'));
  if(lost.has(i)){b.disabled=true;b.classList.add('gone')}
  b.onclick=e=>{b.dataset.keyboard=String(e.detail===0);pick(i)};
  field.append(b);return b
 });
 message=hits?'Продолжайте собирать пары':level===lastPage?'Последнее поле · найдите 18 пар':'Откройте две одинаковые картинки';
 refresh();note('Уровень '+(level+1)+'. '+message);
 if(lost.size===round.length)finishLevel()
}
function refresh(){
 $('draniki').textContent=wallet.d;$('cakes').textContent=wallet.c;
 $('matched').textContent=hits;$('moves').textContent=wallet.moves;
 [...$('lights').children].forEach((v,i)=>v.classList.toggle('on',i<hits));
 $('tip').textContent=message;
 $('tip').classList.toggle('combo',streak>1);
 const hint=$('hint'),used=run.hints.includes(level);
 hint.disabled=locked||used||lost.size===round.length;
 hint.querySelector('span').textContent=used?'Использована':'Подсказка';
 hint.title=used?'Новая подсказка на следующем уровне':'Одна бесплатная подсказка на уровень';
 tiles.forEach((b,i)=>{
  const chosen=selected===i,open=b.classList.contains('open');
  b.classList.toggle('selected',chosen);
  b.setAttribute('aria-pressed',String(chosen));
  b.setAttribute('aria-label',(i+1)+'. '+(b.disabled?'Пара собрана':(open?art[round[i]][0]:'Закрытый кубик')+(chosen?', выбран':'')))
 })
}
function clearHints(){
 clearTimeout(hintTimer);
 for(const i of hinted){tiles[i]?.classList.remove('hinted','open')}
 hinted=[]
}
function canPlay(){return run&&!locked&&!screen&&!videoOpen&&lost.size<round.length}
function hint(){
 if(!canPlay()||run.hints.includes(level))return;
 clearTimeout(firstTimer);clearHints();
 const a=selected??round.findIndex((v,i)=>!lost.has(i)),b=round.findIndex((v,i)=>v===round[a]&&a!==i);
 hinted=[a,b];hinted.forEach(i=>tiles[i].classList.add('hinted','open'));
 run.hints.push(level);saveRun();message='Запомните эту пару';refresh();sfx('tap',1);
 note('Подсказка. Карточки '+(a+1)+' и '+(b+1)+'.');
 hintTimer=setTimeout(()=>{clearHints();message=selected!==null?'Откройте вторую карточку':'Найдите пару по памяти';refresh()},1600)
}
function pick(i){
 if(!canPlay()||lost.has(i))return;
 window.Delivery?.close();clearTimeout(firstTimer);clearHints();
 const b=tiles[i];b.classList.add('open');sfx('tap',selected===null?0:1);
 if(selected===null||selected===i){
  selected=i;message='Найдите вторую такую же картинку';refresh();note(art[round[i]][0]+'. '+message);
  firstTimer=setTimeout(()=>{b.classList.remove('open');message='Галочка отмечает ваш выбор';refresh()},1100);
  return
 }
 const a=selected,id=round[i],pair=[tiles[a],b];
 selected=null;locked=true;
 pair[0].classList.add('open');run.levels[level].push([a,i]);
 const points=credit(a,i);saveRun();
 if(!points){
  message='Попробуйте ещё раз';refresh();sfx('miss');
  setTimeout(()=>{pair.forEach(t=>t.classList.remove('open'));locked=false;refresh()},reduced.matches?150:740);
  return
 }
 const kind=points.d?'d':'c',qty=points[kind],bonus=qty-heroes[species[id]][2];
 const icon=$(kind==='d'?'showD':'showC');
 message=heroes[species[id]][0]+' · +'+amount(kind,qty)+(bonus?' · серия ×'+streak:'');
 refresh();note(message);bump(icon.querySelector('strong'));
 setTimeout(()=>{
  celebrate(id,{type:kind==='d'?0:1,qty});
  for(const [n,t] of pair.entries()){t.classList.add('hit');burst(t,art[id][1]);flyToken(t,icon,kind,n*90)}
  sfx(streak>1?'stage':'pop',Math.min(5,streak-1));plus(qty);
  setTimeout(()=>{
   const focus=pair.includes(document.activeElement);
   pair.forEach(t=>{t.className='tile gone';t.disabled=true});
   locked=false;refresh();
   if(lost.size===round.length)finishLevel();
   else if(focus&&pair.some(t=>t.dataset.keyboard==='true'))tiles.find(t=>!t.disabled)?.focus({preventScroll:true})
  },reduced.matches?65:300)
 },reduced.matches?60:430)
}
function closeSheet(){
 requestSeq++;screen='';if(dialog.open)dialog.close()
}
function modal(which,title,icon,content){
 window.Delivery?.close();clearHints();
 screen=which;dialog.dataset.screen=which;dialog.classList.toggle('won',which==='final');
 $('modalName').textContent=title;
 $('badge').querySelector('use').setAttribute('href','#i-'+icon);
 $('close').hidden=which==='between'||which==='final';
 body.innerHTML=content;actions.replaceChildren()
}
function showSheet(){
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('.modalContent').scrollTop=0;actions.firstElementChild?.focus({preventScroll:true})
}
function hide(){
 if(videoOpen||!screen||screen==='between'||screen==='final')return;
 if(screen==='leaders'&&lost.size===round.length){requestSeq++;finishLevel(true);return}
 closeSheet()
}
function scores(d,c){
 return '<div class="payout"><div>'+food('d')+'<span>Драники<b>'+d+'</b></span></div><div>'+food('c')+'<span>Пирожные<b>'+c+'</b></span></div></div>'
}
function finishLevel(silent=false){
 if(!silent)sfx(level===lastPage?'win':'stage');
 if(level!==lastPage){
  const next=boards[level+1];
  modal('between','Уровень '+(level+1)+' пройден!','star','<p>Награда за уровень</p>'+scores('+'+(wallet.d-previous.d),'+'+(wallet.c-previous.c))+
    '<p class="bank">Всего в копилке · '+wallet.d+' '+food('d')+' и '+wallet.c+' '+food('c')+'</p>'+
    '<p>Следующее поле <b>'+next.join(' × ')+'</b> · '+(next[0]*next[1]/2)+' '+nice(next[0]*next[1]/2,'пара','пары','пар')+'</p>');
  action(level===lastPage-1?'На финальный уровень':'На уровень '+(level+2),()=>{run.levels.push([]);saveRun();enter()},'primary').id='nextLevel';
  showSheet();return
 }
 const saved=!!run.published;
 modal('final','Все семь уровней пройдены!','cup',
  '<p>62 пары · '+wallet.moves+' '+nice(wallet.moves,'ход','хода','ходов')+'</p>'+scores(wallet.d,wallet.c)+
  (saved?'<p>Ваш результат сохранён.</p>':'<label class="nickname" for="scoreName">Ник для рейтинга</label><input id="scoreName" type="text" autocomplete="off" maxlength="22" placeholder="Например, Снежок">'+
   '<p id="saveNote" role="status">'+(online?'В общем рейтинге будут видны ник, обе награды и число ходов. Для проверки отправим ходы.':'Результат сохранится в этом браузере.')+'</p>'));
 if(!saved){
  $('scoreName').value=run.name||get('nickname','');
  $('scoreName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submitScore()}};
  action(online?'Опубликовать результат':'Записать результат',submitScore,'primary').id='saveScore'
 }
 action('Рейтинг',()=>leaders('d'),saved?'primary':'secondary');
 action('Начать заново',start,'linkbutton','redo').id='newRun';showSheet()
}
function rules(){
 if(!canPlay())return;
 modal('rules','Как играть','snow','<p>Найдите две одинаковые эмоции. Через секунду первая карточка закроется, а галочка укажет на ваш выбор.</p>'+
 '<p>Пройдите семь полей от 2 × 2 до 6 × 6. У каждого героя своя награда за пару.</p><div class="heroes">'+
 heroes.map(([name,k,n],i)=>'<div><canvas aria-hidden="true" data-hero="'+i+'"></canvas><span>'+name+'</span><b>+'+n+'</b>'+food(k)+'</div>').join('')+
 '</div><p>За вторую и третью пары подряд вы получите ещё по одному угощению, с четвёртой — по два. Ошибка сбрасывает серию.</p>'+
 '<p>Одна подсказка на уровень. В финале нажмите на название валюты в рейтинге, чтобы увидеть лидеров по ней.</p>');
 body.querySelectorAll('canvas').forEach((c,i)=>{const id=species.indexOf(i);copyPhoto(id,c);c.style.background=art[id][1]});
 action('Понятно',hide,'primary');showSheet()
}
function pause(){
 if(!canPlay())return;
 modal('pause','Пауза','pause','<p>Уровень '+(level+1)+' из 7 · пар '+hits+' из '+(round.length/2)+'</p>'+scores(wallet.d,wallet.c)+'<p>Прогресс сохранён в этой вкладке.</p>');
 action('Продолжить',hide,'primary');
 action('Начать заново',()=>{
   modal('restart','Начать заново?','redo','<p>Уровни и угощения текущей игры обнулятся. Рекорды сохранятся.</p>');
   action('Вернуться к игре',hide,'primary');action('Сбросить партию',start);showSheet()
 });showSheet()
}

function localScores(){
 const a=memoRead('localStorage',scoreKey,[]);return Array.isArray(a)?a.filter(isScore):[]
}
function isScore(s){
 return s&&typeof s.name==='string'&&s.name.length<=44&&[s.d,s.c,s.moves].every(n=>Number.isSafeInteger(n)&&n>=0)
}
function top(list,key){
 const second=opposite(key),seen=new Set();
 return list.filter(isScore).sort((a,b)=>b[key]-a[key]||b[second]-a[second]||a.moves-b.moves).filter(entry=>{
  const id=entry.name.normalize('NFC').trim().replace(/ +/g,' ').toLowerCase();
  if(seen.has(id))return false;
  seen.add(id);return true
 }).slice(0,50)
}
async function request(url,options={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  const res=await fetch(url,{...options,signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('Status '+res.status);
  return await res.json()
 }finally{clearTimeout(timer)}
}
async function submitScore(){
 const input=$('scoreName'),btn=$('saveScore');
 if(screen!=='final'||run.published||!btn||btn.disabled)return;
 const name=input.value.trim().normalize('NFC').replace(/ +/g,' ');
 if(!/^[\p{L}\p{M}\p{N} ._-]{1,22}$/u.test(name)||!/[\p{L}\p{N}]/u.test(name)){
  $('saveNote').textContent='Введите ник до 22 знаков. Подойдут буквы, цифры, пробел, точка, дефис и подчёркивание.';input.focus();return
 }
 const row={name,...wallet,runId:run.runId};
 run.name=name;saveRun();save('nickname',name);
 const all=[row,...localScores().filter(r=>r.runId!==run.runId)].slice(0,200);
 const local=memoWrite('localStorage',scoreKey,all);
 if(online){
  actions.querySelectorAll('button').forEach(b=>b.disabled=true);
  input.disabled=true;btn.textContent='Проверяем партию…';
  try{
   const {score}=await request(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,runId:run.runId,levels:run.levels})});
   if(!isScore(score)||['name','d','c','moves'].some(k=>score[k]!==row[k]))throw Error('Unexpected result')
  }catch{
   input.disabled=false;actions.querySelectorAll('button').forEach(b=>b.disabled=false);btn.textContent='Повторить отправку';
   $('saveNote').textContent=(local?'Копия сохранена на устройстве. ':'')+'Сервер не подтвердил запись. Попробуйте ещё раз с тем же ником.';
   return
  }
 }else if(!local){$('saveNote').textContent='Сохранение в этом браузере отключено.';return}
 run.published=true;saveRun();leaders('d')
}
function leaders(k){
 if(!run||locked||videoOpen)return;
 sortBy=k;
 modal('leaders','Рейтинг игроков','cup',
  '<p id="ratingScope" role="status"></p><div class="leaderlist"><table><thead><tr><th>№</th><th>Игрок</th>'+
  ['d','c'].map(key=>'<th scope="col"><button data-sort="'+key+'">'+food(key)+'<span>'+(key==='d'?'Драники':'Пирожные')+'</span></button></th>').join('')+
  '</tr></thead><tbody id="results"></tbody></table></div><p class="rankHelp">Нажмите на валюту для сортировки по убыванию. Для каждого ника учитывается лучшая партия по выбранной валюте.</p>');
 body.querySelectorAll('[data-sort]').forEach(button=>button.onclick=()=>loadLeaders(button.dataset.sort));
 if(lost.size===round.length&&run.published)action('Новая игра',start,'primary').id='newRun';
 action(lost.size===round.length?'К итогам':'Вернуться к игре',hide,run.published?'secondary':'primary');showSheet();loadLeaders(k)
}
async function loadLeaders(key){
 sortBy=key;
 const token=++requestSeq;
 for(const b of body.querySelectorAll('[data-sort]')){
  const active=b.dataset.sort===key;b.setAttribute('aria-pressed',String(active));b.parentElement.setAttribute('aria-sort',active?'descending':'none')
 }
 let list=localScores(),title='На этом устройстве · Топ-50';
 if(online){
  $('ratingScope').textContent='Загружаем результаты…';$('results').replaceChildren();
  try{
   const response=await request(api+'?sort='+key);
   if(!Array.isArray(response.scores))throw Error('Invalid ranking');
   list=response.scores;title='Все игроки · Топ-50'
  }catch{title='Сервер недоступен · результаты на устройстве'}
 }
 if(token!==requestSeq||screen!=='leaders')return;
 $('ratingScope').textContent=title;
 const table=$('results');table.replaceChildren();table.parentElement.parentElement.scrollTop=0;
 const entries=top(list,key);
 if(!entries.length){
  const cell=table.insertRow().insertCell();cell.colSpan=4;cell.className='empty';cell.textContent='Здесь пока нет результатов. Пройдите семь уровней и запишите свой рекорд.';return
 }
 entries.forEach((v,i)=>{
  const row=table.insertRow();row.classList.toggle('mine',v.name===get('nickname',''));
  [i+1,v.name,v.d,v.c].forEach((value,j)=>{
   const cell=row.insertCell();cell.textContent=value;
   if(j===(key==='d'?2:3))cell.classList.add('topFood');
   if(j===1){const moves=document.createElement('small');moves.textContent=v.moves+' '+nice(v.moves,'ход','хода','ходов');cell.append(moves)}
  })
 })
}
$('leaderboard').onclick=()=>leaders('d');
$('sound').onclick=()=>{sound=!sound;save('sound',sound?'on':'off');changeSound();if(sound)sfx('tap',2);else audio.mute()};
$('clips').onclick=()=>{
 if(!canPlay()||!window.WinterVideos)return;
 videoOpen=true;window.Delivery?.close();
 const back=()=>{videoOpen=false};
 try{window.WinterVideos.open({close:back,saved:()=>sfx('stage')})}catch{back()}
};
$('hint').onclick=hint;$('pause').onclick=pause;$('help').onclick=rules;$('close').onclick=hide;
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()});
dialog.onclick=e=>{if(e.target===dialog)hide()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.mute()});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.repeat||videoOpen||screen||!run||locked)return;
 if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
 if(!field.contains(document.activeElement)||!e.key.startsWith('Arrow'))return;
 const [cols]=boards[level],delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
 if(!delta)return;
 e.preventDefault();
 let i=tiles.indexOf(document.activeElement);
 for(let j=0;j<tiles.length;j++){
  i=(i+delta+tiles.length)%tiles.length;
  if(!tiles[i].disabled){tiles[i].focus({preventScroll:true});break}
 }
});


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

if(reduced.addEventListener)reduced.addEventListener('change',snow);
function loadImage(image,src){
 return new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail;image.src=src})
}
Promise.all([loadImage(asset,PORTRAITS),...atlas.map((im,i)=>loadImage(im,sheetURLs[i]))]).then(()=>{
 prepGifts();for(let i=0;i<art.length;i++)sprites.push(makePortrait(i));
 changeSound();snow();restore();
 if(location.hash==='#leaders')leaders('d');
 addEventListener('hashchange',()=>{if(location.hash==='#leaders')leaders('d')})
}).catch(err=>{console.error(err);$('tip').textContent='Не удалось загрузить игру. Обновите страницу.'});
})();
