(()=>{
'use strict';
const $=s=>document.getElementById(s);
const field=$('board'),dialog=$('modal'),audio=window.Chimes;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Touch phones start with a quiet scene. A manual choice survives reloads.
const mobileDefault=matchMedia('(pointer:coarse), (max-width:760px)').matches||navigator.connection?.saveData;
let lite=get('lite',mobileDefault?'on':'off')==='on';
document.documentElement.classList.toggle('lite',lite);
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
 const patches=svgNode('g',{class:'brand-patch'});
 for(const [px,py,size,deg,kind] of insignia(id,true)){
  const position=svgNode('g',{transform:'translate('+px+' '+py+') rotate('+deg+') scale('+(mirror?-size/100:size/100)+' '+size/100+')'});
  for(const {d,fill,opacity,stroke,sw,dash} of trim(kind,px)){
   position.append(svgNode('path',{d,fill,opacity,stroke,'stroke-width':sw,'stroke-linejoin':'round','stroke-dasharray':dash||'none'}))
  }
  position.append(svgNode('path',{d:crest,transform:'scale(.32253) translate(-155.024 -155.024)',fill:fabric[kind][0]}));
  patches.append(position)
 }
 frame.append(photo,patches);person.append(frame);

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
 actor.animate(loop.map(f=>({...f,easing:'ease-in-out'})),{id:'cheer',duration:655,iterations:lite?1:2,delay:side*66});
 if(lite)return;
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
 tellTale.hide();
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
  for(let k=0;k<(lite?2:7);k++){
   const a=k*2.39,v=(.15+Math.random()*.49)*Math.min(290,b.width);
   particle({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.71-v,life:.46+Math.random()*.58,t:0,r:(.035+Math.random()*.04)*Math.min(245,b.width),spin:(Math.random()-.5)*8,angle:a,c:['#fff','#ffca41','#fded9f'][k%3],spark:true})
  }
 }
}

// Baked 3D ornaments use the three original signs as textures.
const svgDefs=document.querySelector('.icons defs');
function setGiftQuality(){
 for(const frame of document.querySelectorAll('.gift .resource')){
  const type=frame.dataset.type;
  // Skip seven alpha masks per pastry on small screens. Keep the same sprite.
  frame.setAttribute('overflow',lite?'hidden':'visible');
  frame.setAttribute('viewBox',lite?(Number(type)*887)+' 0 887 887':'0 0 887 887');
  frame.firstElementChild.setAttribute('href',lite?'#treats':'#treat-model'+type)
 }
}
function prepGifts(){
 const markup=`
 <linearGradient id="glint" x1="0%" y1="0%" x2="95%" y2="10%"><stop stop-color="#b4651c"/><stop offset=".18" stop-color="#ffdc73"/><stop offset=".33" stop-color="#fffdd5"/><stop offset=".54" stop-color="#f6ad2a"/><stop offset=".87" stop-color="#ffe889"/><stop offset="1" stop-color="#be6112"/></linearGradient>
 <linearGradient id="ribbon" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#ffd151"/><stop offset=".35" stop-color="#fff4b8"/><stop offset=".86" stop-color="#e7951d"/><stop offset="1" stop-color="#8c3306"/></linearGradient>
 <linearGradient id="berry"><stop stop-color="#830a30"/><stop offset=".15" stop-color="#d41138"/><stop offset=".5" stop-color="#f22c49"/><stop offset=".88" stop-color="#b00b2d"/><stop offset="1" stop-color="#6b0724"/></linearGradient>
 <g id="boxbase"><path d="M18 281L68 214H493L542 281V331H18Z" fill="#6d0827" stroke="#ffbf5d" stroke-width="7"/></g>
 <g id="boxfront" stroke-linejoin="round"><path d="M28 306L534 306L515 450Q277 484 46 450Z" fill="url(#berry)" stroke="#5d1230" stroke-width="5"/>
 <path d="M40 423Q278 450 523 423M38 435Q278 462 518 435" fill="none" stroke="#fdd070" stroke-width="4"/>
 <path d="M17 290Q272 306 541 290L537 335Q293 354 23 335Z" fill="url(#berry)" stroke="#70162b" stroke-width="4"/>
 <path d="M22 292Q272 309 538 292L537 305Q268 320 22 305ZM24 328Q276 348 536 328L536 338Q270 355 24 338Z" fill="url(#ribbon)"/>
 <path d="M246 302H314V464H246Z" fill="url(#glint)"/>
 <g fill="#ffeca1"><path d="M155.024 0C239.491 0 308.176 67.5526 310.009 151.579H189.304C187.575 134.171 172.888 120.574 155.024 120.574C135.998 120.574 120.574 135.998 120.574 155.024C120.574 174.051 135.998 189.475 155.024 189.475C172.888 189.475 187.575 175.878 189.304 158.47H310.009C308.177 242.496 239.491 310.049 155.024 310.049C69.4068 310.049 0 240.642 0 155.024C9.07125e-05 69.4068 69.4068 9.07361e-05 155.024 0Z" transform="translate(121 355) scale(.187)"/>
 <path d="M155.024 0C239.491 0 308.176 67.5526 310.009 151.579H189.304C187.575 134.171 172.888 120.574 155.024 120.574C135.998 120.574 120.574 135.998 120.574 155.024C120.574 174.051 135.998 189.475 155.024 189.475C172.888 189.475 187.575 175.878 189.304 158.47H310.009C308.177 242.496 239.491 310.049 155.024 310.049C69.4068 310.049 0 240.642 0 155.024C9.07125e-05 69.4068 69.4068 9.07361e-05 155.024 0Z" transform="translate(381 355) scale(.187)"/></g>
 <path d="M280 347C133 334 186 241 276 326C364 239 437 333 280 347Z" fill="url(#glint)" stroke="#8f381a" stroke-width="4"/>
 <path d="M197 309Q222 291 263 330Q209 333 197 309M360 307Q323 304 294 331Q350 334 360 307" fill="#a54312"/>
 <path d="M265 332L230 416 261 403 275 425 280 343 305 421 318 404 348 414 293 329Z" fill="url(#glint)" stroke="#a75412" stroke-width="2"/>
 <rect x="259" y="316" width="43" height="35" rx="12" fill="url(#glint)" stroke="#96360f" stroke-width="3"/></g>
 `;
 svgDefs.insertAdjacentHTML('beforeend',markup);
 // Each edge follows the alpha of the original drawing, including the radial slot.
 svgDefs.insertAdjacentHTML('beforeend',`
   <linearGradient id="warmRim" x1="0%" x2="95%" y1="0%" y2="10%">
    <stop stop-color="#6c2208"/><stop offset=".14" stop-color="#c8580d"/>
    <stop offset=".31" stop-color="#ffb332"/><stop offset=".64" stop-color="#b54204"/><stop offset="1" stop-color="#692011"/>
   </linearGradient>
   <linearGradient id="gingerRim" x1="0%" x2="95%" y1="0%" y2="10%">
    <stop stop-color="#38140c"/><stop offset=".2" stop-color="#8f3010"/>
    <stop offset=".35" stop-color="#c46629"/><stop offset=".64" stop-color="#7f2a0a"/><stop offset="1" stop-color="#431105"/>
   </linearGradient>
   <linearGradient id="pastryLight" x1="29%" x2="73%" y1="0%" y2="100%">
    <stop stop-color="#fff5c3" stop-opacity=".47"/><stop offset=".31" stop-color="#ffecb3" stop-opacity=".06"/>
    <stop offset=".55" stop-color="#764010" stop-opacity=".02"/><stop offset="1" stop-color="#5a1500" stop-opacity=".27"/>
   </linearGradient>`);
 for(const t of [0,1]){
  const mask=svgNode('mask',{id:'crust'+t,maskUnits:'userSpaceOnUse',x:0,y:0,width:887,height:887,style:'mask-type:alpha'});
  mask.append(svgNode('use',{href:'#treats',x:-t*887}));
  const face=svgNode('g',{id:'baked'+t,mask:'url(#crust'+t+')'});
  face.append(svgNode('use',{href:'#treats',x:-t*887}),svgNode('rect',{width:887,height:887,fill:'url(#pastryLight)'}));
  const edge=svgNode('rect',{id:'breadth'+t,width:887,height:887,mask:'url(#crust'+t+')'});
  const model=svgNode('g',{id:'treat-model'+t});
  const surface=t?'url(#gingerRim)':'url(#warmRim)';
  for(const z of [89,76,58,40,22,6]){
   model.append(svgNode('use',{href:'#breadth'+t,x:z*.135,y:z,fill:z===89?'#3c1408':surface}));
  }
  model.append(svgNode('use',{href:'#baked'+t}));
  svgDefs.append(mask,edge,face,model);
 }


}
function showOrnaments(){
 if($('ornaments-0'))return;
 ['ornaments-0.webp','ornaments-1.webp'].forEach((src,i)=>{
  svgDefs.append(svgNode('image',{id:'ornaments-'+i,x:-20,y:-16,width:600,height:368,href:src}))
 })
}
function addGift(actor,id,side,loot){
 const isOriginal=id<8,ox=isOriginal?(id%2?421:354):id===11?342:380;
 const left=id<8?id%2===1:!(id%2);
 const cx=(left!==!side)?760-ox:ox;
 const oy=id===10?629:id===11?620:[14,15].includes(id)?580:id===12?563:id===8?487:id===9?474:id===13?472:443;
 const scale=id===10?.80:id===11?.82:[14,15].includes(id)?.89:id===12?.90:isOriginal?.94:.985;
 const root=svgNode('g',{class:'gift',transform:'translate('+(cx-280*scale)+' '+oy+') scale('+scale+')'});
 const use=name=>svgNode('use',{href:'#'+name});
 if([10,11,14,15].includes(id)){
  const lid=svgNode('g',{class:'box-lining'});
  lid.append(svgNode('path',{d:'M23 277L7 9Q5 -15 30 -15Q280 -37 530 -15Q555 -15 553 9L537 277Z',fill:'#bb1739',stroke:'#661833','stroke-width':5}));
  lid.append(svgNode('path',{d:'M36 271L21 12Q20 -1 35 -1Q280 -21 525 -1Q540 -1 539 12L524 271Z',fill:'#730e2b',stroke:'#ffce67','stroke-width':5}));
  root.append(lid)
 }
 root.append(use('boxbase'));
 if(!loot){
  // Back rim, recessed lining, enamel ornaments, then the front lip and paws.
  const lining=svgNode('g',{class:'gift-interior'});
  lining.innerHTML='<path d="M22 293L59 166Q63 149 95 141Q281 107 462 139Q496 145 501 164L539 293Z" fill="#68102e" stroke="#ab1838" stroke-width="13"/>'+
   '<path d="M20 293L59 166Q63 149 95 141Q281 107 462 139Q496 145 501 164L541 293" fill="none" stroke="#ffcf70" stroke-width="4"/>';
  root.append(lining);
  const pile=use('ornaments-'+side);
  pile.setAttribute('class','ornament-pile');pile.setAttribute('data-count','10');
  pile.style.filter='drop-shadow(0 6px 5px #2606216b)';
  root.append(pile);
 }else{
   // Burgundy tray under the illustrated treats, tucked behind the paws.
   const tray=svgNode('g',{class:'treat-tray'});
   tray.innerHTML='<path d="M22 296L47 211Q52 193 78 189Q264 160 484 189Q511 192 515 211L539 296Z" fill="#70112b" stroke="#551329" stroke-width="6"/>'+
    '<path d="M28 293L53 212Q55 201 78 196Q264 167 484 196Q503 198 509 212L533 293" fill="none" stroke="#ffce6c" stroke-width="5"/>';
   root.append(tray);
   const items=Array(loot.qty).fill(loot.type);
   const layout=[[],[[280,166,337,-4]],[[157,177,280,-10],[399,165,279,8]],[[134,200,246,-15],[284,121,244,4],[423,195,245,12]],
   [[185,111,205,-13],[370,111,205,8],[154,222,228,-10],[406,213,218,12]],
   [[176,105,205,-13],[378,105,204,9],[99,219,193,-8],[278,219,208,2],[451,220,195,14]],
    [[129,110,175,-14],[280,95,183,6],[434,110,175,8],[110,223,181,-8],[278,220,196,2],[450,220,182,14]],
    [[129,92,162,-14],[280,81,172,6],[434,92,162,8],[76,218,162,-8],[211,213,167,2],[352,217,167,-6],[484,215,164,14]]][items.length];
   items.forEach((type,j)=>{
    const [x,y,d,tilt]=layout[j],size=d*1.04;
    const skew=(x-280)/48;
    const foreshorten=(y>164?.81:.88)+(j%2?.014:-.014);
    const pose=svgNode('g',{transform:'translate('+x+' '+y+') rotate('+tilt+') skewX('+skew+') scale(1 '+foreshorten+')'});
    const frame=svgNode('svg',{class:'resource','data-type':type,x:-size/2,y:-size*.56,width:size,height:size,viewBox:'0 0 887 887',overflow:'visible'});
    frame.style.width=frame.style.height=size+'px';
    if(lite){
     frame.setAttribute('overflow','hidden');
     frame.setAttribute('viewBox',(type*887)+' 0 887 887')
    }
    frame.append(use(lite?'treats':'treat-model'+type));
    pose.append(frame);
    pose.style.filter='drop-shadow(0 9px 5px #36101f8a)';
    root.append(pose);

    if(!lite&&!reduced.matches)pose.animate([{translate:'0 36px',opacity:.1},{translate:'0 -8px',offset:.63,opacity:1},{translate:'0 0',opacity:1}],{duration:380,delay:60*j,fill:'backwards',easing:'ease-out'})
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
// Costumes are anchored in the original portrait sheets. The mark is the path
// from ЗНАК.svg. Reflect the placement, not the lettering, for facing players.
const crest='M155.024 0C239.491 0 308.176 67.5526 310.009 151.579H189.304C187.575 134.171 172.888 120.574 155.024 120.574C135.998 120.574 120.574 135.998 120.574 155.024C120.574 174.051 135.998 189.475 155.024 189.475C172.888 189.475 187.575 175.878 189.304 158.47H310.009C308.177 242.496 239.491 310.049 155.024 310.049C69.4068 310.049 0 240.642 0 155.024C9.07125e-05 69.4068 69.4068 9.07361e-05 155.024 0Z';
const winterGear=[
 [[214.5,180,40,-37,'knit'],[302,123,39,-20,'knit']],
 [[1214,124,54,10,'fir']],
 [[314,584,34,14,'crimson']],
 [[1092,652,38,-30,'honey']],
 [[325,509,40,25,'azure']],
 [[1211,134,54,15,'fur']],
 [[358,521,39,-30,'honey']],
 [[1094,521,39,-30,'honey']],
 [[1184,181,52,15,'fur']],
 [[253,394,45,24,'crimson']]
];
const clothes=[
 [748,998,25,-12,'jacket'],[1526,683,19,-31,'buckle'],
 [350,999,25,-12,'jacket'],[1524,981,19,-17,'buckle'],
 [350,666,25,-12,'jacket'],[1002,670,20,-2,'buckle'],
 [745,666,25,-12,'jacket'],[1011,977,19,-4,'buckle']
];
function insignia(id,sideView){
 if(id<8)return sideView?winterGear[id%2+8]:[clothes[id]];
 if(id===9&&!sideView)return [[1244,124,54,10,'fir']];
 return winterGear[id-8]
}
const fabric={
 jacket:['#ffcefc','#5f1576','#290733','#bb62c8'],
 buckle:['#effaff','#236198','#0d2546','#699acc'],
 crimson:['#ffdf93','#9f1422','#601520','#fa8b65'],
 azure:['#e8f7ff','#163582','#081a4a','#759dee'],
 honey:['#833612','#ffaf16','#a7490d','#fcec98'],
 fir:['#ffce66','#194a2e','#103622','#ffce66'],
 knit:['#ffebd4','#075565','#063943','#ffebd4'],
 fur:['#b51c2d','#ffe4c8','#8e1025','#c22f38']
};
function trim(kind,x){
 const [ink,base,shade,rim]=fabric[kind],paths=[];
 const add=(d,fill,opacity=1,stroke='none',sw=0,dash='')=>paths.push({d,fill,opacity,stroke,sw,dash});
 if(kind==='knit'||kind==='fir'){
  const [a,b]=kind==='fir'?[82,66]:x>240?[86,66]:[79,65];
  add('M-'+a+' 0a'+a+' '+b+' 0 1 0 '+a*2+' 0a'+a+' '+b+' 0 1 0 -'+a*2+' 0',base);
 }
 if(kind==='jacket'){
  const shape='M-81 -59Q-76 -67 0 -81Q79 -67 81 -59L75 18Q71 62 0 91Q-71 62 -75 18Z';
  add(shape,base,1,shade,8);add(shape,'none',1,rim,4,'10 5');
 }else if(kind==='buckle'){
  add('M-54 -76H54Q79 -76 79 -53V55Q79 80 54 80H-54Q-79 80 -79 55V-53Q-79 -76 -54 -76',base,1,shade,8);
  add('M-61 -46V-54Q-61 -61 -52 -61H52Q61 -61 61 -55V-46M-60 61H60','none',.94,rim,6)
 }else if(kind==='crimson'||kind==='azure'||kind==='honey'){
  add('M-87 -68Q-109 -3 -88 67Q0 77 88 67Q109 -3 87 -68Q0 -77 -87 -68',base,.94,shade,4);
  add('M-72 -60Q-90 0 -72 60M72 -60Q90 0 72 60','none',1,rim,5,'9 6')
 }else if(kind==='fur'||kind==='fir'){
  add('M-110 0l17 -17 17 17 -17 17ZM76 0l17 -17 17 17 -17 17Z',rim);
 }
 return paths
}
function stitchPortrait(ctx,id){
 for(const [x,y,size,deg,kind] of insignia(id,false)){
  ctx.save();ctx.translate(x,y);ctx.rotate(deg*Math.PI/180);ctx.scale(size/100,size/100);
  for(const {d,fill,opacity,stroke,sw,dash} of trim(kind,x)){
   const path=new Path2D(d);ctx.globalAlpha=opacity;ctx.lineJoin='round';
   if(fill!=='none'){ctx.fillStyle=fill;ctx.fill(path)}
   if(sw){ctx.setLineDash(dash?dash.split(' ').map(Number):[]);ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke(path)}
  }
  ctx.globalAlpha=1;
  ctx.scale(100/310.049,100/310.049);ctx.translate(-155.024,-155.024);
  ctx.fillStyle=fabric[kind][0];ctx.fill(new Path2D(crest));ctx.restore()
 }
}

function makePortrait(i){
 const a=art[i],c=document.createElement('canvas'),ctx=c.getContext('2d');
 c.width=420;c.height=400;
 if(i>=8){
  const [x,y,w,h]=a[6];
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(atlas[a[4]],x,y,w,h,0,0,c.width,c.height);
  ctx.scale(c.width/w,c.height/h);ctx.translate(-x,-y);stitchPortrait(ctx,i);return c
 }
 const k=400/a[6];ctx.setTransform(k,0,0,k,210-k*a[4],400-k*a[5]);
 const path=new Path2D(a[7]);ctx.save();ctx.clip(path);ctx.drawImage(asset,0,0);ctx.restore();
 ctx.strokeStyle='#211520';ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.stroke(path);stitchPortrait(ctx,i);
 return c
}
function copyPhoto(n,c){
 const columns=mode==='duel'?4:boards[level][0];
 const size=lite?Math.max(120,Math.min(360,Math.round(innerWidth*1.95/columns))):420;
 c.width=size;c.height=Math.round(size*400/420);
 c.getContext('2d').drawImage(sprites[n],0,0,c.width,c.height);
}
function get(key,initial){try{return localStorage.getItem('soyuzny.ny.v1.'+key)??initial}catch{return initial}}
function save(key,v){try{localStorage.setItem('soyuzny.ny.v1.'+key,String(v))}catch{}}
let sound=get('sound','on')==='on';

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


function note(msg){$('ann').textContent=msg}
function sfx(name,k){if(sound&&!document.hidden&&!videoOpen){audio.set(true);audio.play(name,k)}}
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
function amount(k,n){return n+' '+(k==='d'?nice(n,'драник','драника','драников'):nice(n,'пряник','пряника','пряников'))}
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
  if(b.getAttribute('aria-pressed')!==String(chosen))b.setAttribute('aria-pressed',String(chosen));
  const label=(i+1)+'. '+(b.disabled?'Пара собрана':(open?art[round[i]][0]:'Закрытый кубик')+(chosen?', выбран':''));
  if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label)
 })
}
function clearHints(){
 clearTimeout(hintTimer);
 for(const i of hinted){tiles[i]?.classList.remove('hinted','open')}
 hinted=[]
}
function canPlay(){return mode==='solo'&&run&&!locked&&!screen&&!videoOpen&&lost.size<round.length}
function hint(){
 if(!canPlay()||run.hints.includes(level))return;
 clearTimeout(firstTimer);clearHints();
 const a=selected??round.findIndex((v,i)=>!lost.has(i)),b=round.findIndex((v,i)=>v===round[a]&&a!==i);
 hinted=[a,b];hinted.forEach(i=>tiles[i].classList.add('hinted','open'));
 run.hints.push(level);saveRun();message='Запомните эту пару';refresh();sfx('hint');
 note('Подсказка. Карточки '+(a+1)+' и '+(b+1)+'.');
 hintTimer=setTimeout(()=>{clearHints();message=selected!==null?'Откройте вторую карточку':'Найдите пару по памяти';refresh()},1600)
}
function pick(i){
 if(!canPlay()||lost.has(i))return;
 $('rewardToast').hidden=true;
 window.Delivery?.close();clearTimeout(firstTimer);clearHints();
 const b=tiles[i];b.classList.add('open');sfx('turn',i+(selected===null?0:1));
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
  tellTale(kind,hits+decks.slice(0,level).reduce((n,d)=>n+d.length,0),id);
  for(const [n,t] of pair.entries()){t.classList.add('hit');burst(t,art[id][1]);flyToken(t,icon,kind,n*90)}
  sfx(kind==='d'?'dranik':'pryanik',streak);announcePrize(kind,qty,bonus?'В том числе +'+bonus+' за серию':heroes[species[id]][0]+' · пара собрана');
  setTimeout(()=>{
   const focus=pair.includes(document.activeElement);
   pair.forEach(t=>{t.className='tile gone';t.disabled=true});
   locked=false;refresh();
   if(lost.size===round.length){locked=true;setTimeout(()=>{locked=false;finishLevel()},reduced.matches?540:920)}
   else if(focus&&pair.some(t=>t.dataset.keyboard==='true'))tiles.find(t=>!t.disabled)?.focus({preventScroll:true})
  },reduced.matches?65:300)
 },reduced.matches?60:430)
}
function closeSheet(){
 window.Delivery?.close();requestSeq++;screen='';if(dialog.open)dialog.close()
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
 dialog.querySelector('.modalContent').scrollTop=0;actions.firstElementChild?.focus({preventScroll:true});
 window.Delivery?.bindRewards(body)
}
function hide(){
 if(videoOpen||!screen||screen==='between'||screen==='final')return;
 if(mode==='solo'&&screen==='leaders'&&lost.size===round.length){requestSeq++;finishLevel(true);return}
 closeSheet()
}
function scores(d,c){
 const rewardButton=(type,label,value)=>'<button type="button" data-dish="'+type+'" aria-expanded="false" aria-controls="delivery" aria-label="'+label+' '+value+'. Показать коробку и видеорецепт">'+food(type)+'<span>'+label+'<b>'+value+'</b></span></button>';
 return '<div class="payout">'+rewardButton('d','Драники',d)+rewardButton('c','Пряники',c)+'</div>'
}
function finishLevel(silent=false){
 if(!silent)sfx(level===lastPage?'win':'stage');
 if(level!==lastPage){
  const next=boards[level+1];
  modal('between','Уровень '+(level+1)+' пройден!','star','<p>Награда за уровень</p>'+scores('+'+(wallet.d-previous.d),'+'+(wallet.c-previous.c))+
    '<p class="bank">Всего в копилке · '+wallet.d+' '+food('d')+' и '+wallet.c+' '+food('c')+'</p>'+
    '<p>Следующее поле <b>'+next.join(' × ')+'</b> · '+(next[0]*next[1]/2)+' '+nice(next[0]*next[1]/2,'пара','пары','пар')+'</p>');
  const nextFaces=decks[level+1];
  ensureFaces(nextFaces).catch(()=>{}); // Warm while the reward sheet is visible; retry on demand.
  const advance=action(level===lastPage-1?'На финальный уровень':'На уровень '+(level+2),async()=>{
   if(advance.disabled)return;
   advance.disabled=true;
   try{await ensureFaces(nextFaces)}catch{
    advance.textContent='Повторить загрузку уровня';advance.disabled=false;return
   }
   if(!advance.isConnected||screen!=='between')return;
   run.levels.push([]);saveRun();enter()
  },'primary');advance.id='nextLevel';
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
 if(online)action('В лобби',()=>lobby(),'linkbutton');
 action('Начать заново',start,'linkbutton','redo').id='newRun';showSheet()
}
async function rules(){
 if(!canPlay())return;
 const current=round;
 try{await ensureFaces(decks[3])}catch{note('Не удалось загрузить героев. Нажмите ещё раз.');return}
 if(current!==round||!canPlay())return;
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
 if(online)action('В лобби',()=>lobby());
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
// Only retry reads and submissions keyed by the same runId.
const delayNet=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function request(url,options={}){
 for(let attempt=0;;attempt++){
  try{return await requestOnce(url,options)}
  catch(e){
   if(attempt>=1||e.status<500&&e.status!==429)throw e;
   await delayNet(550+Math.random()*950)
  }
 }
}
async function requestOnce(url,options={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  const res=await fetch(url,{...options,signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Object.assign(Error('Status '+res.status),{status:res.status});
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
 run.published=true;rankingCache.clear();saveRun();leaders('d')
}
function leaders(k){
 if(!run||locked||videoOpen||mode==='lobby'&&fetching)return;
 sortBy=k;
 modal('leaders','Рейтинг игроков','cup',
  '<p id="ratingScope" role="status"></p><div class="leaderlist"><table><thead><tr><th>№</th><th>Игрок</th>'+
  ['d','c'].map(key=>'<th scope="col"><button data-sort="'+key+'">'+food(key)+'<span>'+(key==='d'?'Драники':'Пряники')+'</span></button></th>').join('')+
  '</tr></thead><tbody id="results"></tbody></table></div><p class="rankHelp">Нажмите на валюту для сортировки по убыванию. Для каждого ника учитывается лучшая партия по выбранной валюте.</p>');
 body.querySelectorAll('[data-sort]').forEach(button=>button.onclick=()=>loadLeaders(button.dataset.sort));
 if(mode==='solo'&&lost.size===round.length&&run.published)action('Новая игра',start,'primary').id='newRun';
 action(mode==='lobby'?'В лобби':lost.size===round.length?'К итогам':'Вернуться к игре',hide,run.published?'secondary':'primary');showSheet();loadLeaders(k)
}
const rankingCache=new Map();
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
   const hit=rankingCache.get(key);
   const response=hit&&Date.now()-hit.at<4500?hit.response:await request(api+'?sort='+key);
   if(!Array.isArray(response.scores))throw Error('Invalid ranking');
   rankingCache.set(key,{response,at:hit?.response===response?hit.at:Date.now()});list=response.scores;title='Все игроки · Топ-50'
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
$('sound').onclick=()=>{sound=!sound;save('sound',sound?'on':'off');changeSound();updateMix();if(sound)sfx('tap',2)};
document.addEventListener('recipeplaying',e=>{videoOpen=e.detail;updateMix()});
$('clips').onclick=()=>{
 if((!canPlay()&&(mode!=='lobby'||fetching))||!window.WinterVideos)return;
 videoOpen=true;updateMix();window.Delivery?.close();
 const back=()=>{videoOpen=false;updateMix()};
 try{window.WinterVideos.open({close:back,saved:()=>sfx('stage')})}catch{back()}
};
$('hint').onclick=hint;$('pause').onclick=pause;$('help').onclick=rules;$('close').onclick=hide;
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()});
dialog.onclick=e=>{if(e.target===dialog)hide()};

document.addEventListener('keydown',e=>{
 if(mode!=='solo'||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.repeat||videoOpen||screen||!run||locked)return;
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


// Lobby and head-to-head play. Hidden portraits are never sent to either client.
const duelURL=new URL('/duel',api).href;
const arena=document.querySelector('.arena'),foyer=$('foyer'),duelGrid=$('duelGrid'),arena2=$('duelArena');
const codeInLink=()=>new URLSearchParams(location.hash.slice(1)).get('invite')||'';
let mode='solo',snapshot=null,idlePoll,tickTimer,unlockTimer,queueStart,fetching=false,thinking=false;
let retryAt=0,failures=0;
let sequence=0,activeEvent=0,until=0,inviteCode='',lastReward=0,noticeTimer;
const sessionKey='soyuzny.duel.id.v1',activeKey='soyuzny.duel.current.v1';
let playerKey=memoRead('sessionStorage',sessionKey,null);
if(!playerKey||typeof playerKey!=='string')playerKey=crypto.randomUUID();
memoWrite('sessionStorage',sessionKey,playerKey);
function announcePrize(k,qty,extra=''){
 const badge=$('rewardToast');clearTimeout(noticeTimer);
 badge.className=k==='d'?'amberToast':'berryToast';
 badge.innerHTML=food(k)+'<div><strong>+'+amount(k,qty)+'</strong><small></small></div>';
 badge.querySelector('small').textContent=extra;
 badge.hidden=false;badge.getAnimations().forEach(x=>x.cancel());
 if(!reduced.matches)badge.animate([
  {opacity:0,translate:'0 22px',scale:.64},{opacity:1,translate:'0 0',scale:1.10,offset:.12},
  {opacity:1,translate:'0 0',scale:1,offset:.21},{opacity:1,translate:'0 -6px',scale:1,offset:.8},
  {opacity:0,translate:'0 -27px',scale:.94}
 ],{duration:1420,easing:'ease-out',fill:'both'});
 noticeTimer=setTimeout(()=>{badge.hidden=true},1430)
}
function sceneMode(next){
 togglePrefs(false);tellTale.hide();
 mode=next;document.body.dataset.mode=next;
 if(next==='solo'||next==='duel')showOrnaments();
 arena.hidden=mode!=='solo';foyer.hidden=!['lobby','wait'].includes(mode);
 arena2.hidden=mode!=='duel';$('matchIntro').hidden=mode==='wait';
 $('matchWaiting').hidden=mode!=='wait';
 $('playSolo').hidden=mode==='wait'||!!inviteCode;
 $('pause').hidden=mode!=='solo';
 $('clips').hidden=$('leaderboard').hidden=mode==='wait'||mode==='duel';
 $('help').hidden=mode==='wait';
 window.Delivery?.close()
}
function solo(){
 clearNet();closeSheet();sceneMode('solo');memoWrite('sessionStorage','soloOpen',true);
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 enter()
}
function clearNet(){
 sequence++;clearTimeout(idlePoll);clearInterval(tickTimer);clearTimeout(unlockTimer);
 thinking=fetching=false;activeEvent=0;snapshot=null;retryAt=failures=0;
 $('rewardToast').hidden=true;$('duelGrid').replaceChildren();$('duelGrid').classList.remove('myTurn');
 $('duelGrid').parentElement.hidden=false;
 const end=arena2.querySelector('.duelEnd');end.hidden=true;end.replaceChildren()
}
function lobby(msg='',code=''){
 if(!online)return;
 clearNet();clearTimeout(firstTimer);clearHints();closeSheet();wipeFx();newHosts();memoWrite('sessionStorage','soloOpen',false);
 cast(0,1,false,{type:0,qty:4});cast(1,0,false,{type:1,qty:3});
 if(!code&&location.hash&&location.hash!=='#leaders')history.replaceState(null,'',location.pathname+location.search);
 inviteCode=code;sceneMode('lobby');
 $('matchTitle').textContent=code?'Вас зовут на дуэль!':'Дуэль 1 на 1';
 $('matchRules').textContent='Найдите больше пар на поле 4 × 4';
 $('matchMenu').hidden=!!code;$('invited').hidden=!code;
 $('playSolo').querySelector('span').textContent=wallet.moves?'Продолжить игру':'Играть одному';
 $('playSolo').querySelector('small').textContent=wallet.moves?'Уровень '+(level+1):'7 уровней';
 if(!$('duelName').value)$('duelName').value=get('nickname','')||get('duelName','')||'Гость '+Math.floor(1000+Math.random()*9000);
 $('matchNotice').textContent=msg;buttonsEnabled(true)
}
function buttonsEnabled(on){for(const id of ['joinQueue','makeInvite','acceptInvite','playSolo','rejectInvite','duelName'])$(id).disabled=!on}
function waitRoom(state){
 if(screen)closeSheet();
 if(mode!=='wait'){
  sceneMode('wait');copyPhoto(17,$('hostFace'));queueStart=Date.now();
  $('copyInvite').textContent='Скопировать ссылку'
 }
 const privateGame=!!state.invite;
 $('waitHeading').textContent=privateGame?'Ждём друга':'Ищем соперника';
 $('waitText').textContent=privateGame?'Отправьте ссылку другу. Игра начнётся, когда он присоединится.':'Как только найдётся второй игрок, дуэль начнётся автоматически.';
 $('sendInvite').hidden=!privateGame;
 $('cancelMatch').textContent=privateGame?'Закрыть приглашение':'Покинуть очередь';
 if(privateGame)$('inviteLink').value=location.origin+location.pathname+'?v=scale21#invite='+state.invite
}
async function rpc(op,params={}){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8500);
 try{
  const result=await fetch(duelURL,{method:'POST',signal:controller.signal,cache:'no-store',credentials:'omit',
   referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:playerKey,...params})});
  const data=await result.json();
  if(!result.ok)throw Object.assign(Error(data.error||'Ошибка сервера'),{status:result.status});
  if(op==='poll'&&data.same&&snapshot?.rev===data.rev&&params.room===snapshot.room){
   const lockMs=Math.max(0,data.leftMs-30000);
   return {...snapshot,lockMs,remaining:Math.ceil((data.leftMs-lockMs)/1000)}
  }
  if(!['idle','waiting','playing','finished'].includes(data.state))throw Error('Bad state');
  return data
 }finally{clearTimeout(timeout)}
}
function later(ms){
 clearTimeout(idlePoll);
 // Split requests over time. Do not query during the reveal, or keep
 // asking for our own actions. The deadline tick also respects retryAt.
 if(ms==null){
  const jitter=Math.random();
  if(mode==='wait')ms=2200+1000*jitter;
  else if(document.hidden)ms=6000+1800*jitter;
  else if(snapshot.turn===snapshot.me)ms=9000+2000*jitter;
  else ms=snapshot.lockMs+(snapshot.cards.some(v=>v!==null&&v>=0)?900+300*jitter:1500+500*jitter)
 }
 idlePoll=setTimeout(()=>moveNet('poll'),Math.max(ms,retryAt-Date.now()))
}
async function moveNet(op,params={}){
 const admission=['queue','join','create'].includes(op);
 if(op==='poll'){
  if(fetching||snapshot?.state==='finished')return;
  if(Date.now()<retryAt){later(retryAt-Date.now());return}
  if(snapshot?.state==='playing'&&snapshot.room)params={room:snapshot.room,since:snapshot.rev}
 }
 if((op==='leave'||op==='take')&&snapshot?.room){
  params.room=snapshot.room;
  if(op==='leave'&&snapshot.state==='waiting'){params.waitingOnly=true;params.rev=snapshot.rev}
 }
 if(admission){
  const name=$('duelName').value.normalize('NFC').trim().replace(/ +/g,' ');
  if(!/^[\p{L}\p{M}\p{N} ._-]{1,22}$/u.test(name)||!/[\p{L}\p{N}]/u.test(name)){
   $('matchNotice').textContent='Введите ник от 1 до 22 знаков.';$('duelName').focus();return
  }
  save('duelName',name);params.name=name;
  if(op==='join')params.invite=inviteCode;
  $('matchNotice').textContent='Соединяемся…';buttonsEnabled(false)
 }
 const seq=++sequence;clearTimeout(idlePoll);fetching=true;
 if(op==='take')thinking=true;
 try{
  // Load before admission so a slow initial fetch cannot cost a player their first turn.
  if(admission||(op==='poll'&&mode==='lobby')){
   await ensureFaces(decks[3]);if(seq!==sequence)return
  }
  let s;
  try{s=await rpc(op,params)}
  catch(err){
   if(seq!==sequence||err.status<500&&err.status!==429)throw err;
   // A lost response can mask a successful admission. Rejoin using the
   // same key. A move with the same revision can only be applied once.
   if(!admission&&op!=='take'&&op!=='leave')throw err;
   await delayNet(460+Math.random()*950);
   if(seq!==sequence)return;
   s=await rpc(op,params)
  }
  if(seq!==sequence)return;
  fetching=thinking=false;
  failures=retryAt=0;
  if(s.state==='idle'){
   memoWrite('sessionStorage',activeKey,false);lobby(op==='leave'?'':'Ожидание завершено. Можно начать снова.');return
  }
  if(admission&&location.hash)history.replaceState(null,'',location.pathname+location.search);
  memoWrite('sessionStorage',activeKey,s.state!=='finished');
  if(s.state==='waiting'){snapshot=s;waitRoom(s);later();return}
  if(mode!=='duel')beginMatch(s);
  applyMatch(s);
  if(s.state!=='finished')later()
 }catch(err){
  if(seq!==sequence)return;
  fetching=thinking=false;
  if(admission&&err.status&&err.status<500){
    $('matchNotice').textContent=err.message;buttonsEnabled(true);return
  }
  if(mode==='lobby'&&!admission){
   memoWrite('sessionStorage',activeKey,false);lobby('Не удалось восстановить матч. Проверьте соединение.');return
  }
  if(admission){buttonsEnabled(true);$('matchNotice').textContent='Нет связи с сервером. Попробуйте ещё раз.';return}
  $(mode==='wait'?'waitText':'duelLine').textContent='Восстанавливаем связь…';
  const pause=Math.min(8000,950*2**Math.min(4,failures++))*(.8+Math.random()*.4);
  retryAt=Date.now()+pause;later(pause)
 }
}
function beginMatch(s){
 closeSheet();sceneMode('duel');newHosts();wipeFx();sfx('stage');
 $('duelLine').textContent='Соберите больше пар';
 $('playerList').innerHTML=[s.me,1-s.me].map(n=>'<div class="duelist" id="seat'+n+'"><div class="seatName"><strong></strong><b></b></div><div class="duelPurse">'+['d','c'].map(k=>'<span class="pocket pocket-'+k+'">'+food(k)+'<b>0</b></span>').join('')+'</div></div>').join('');
 for(let i=0;i<2;i++){
  const name=$('seat'+i).querySelector('strong');name.textContent=i===s.me?'Вы · '+s.names[i]:s.names[i];name.title=s.names[i]
 }
 duelGrid.replaceChildren();
 for(let i=0;i<16;i++){
  const tile=document.createElement('button');tile.className='tile';tile.type='button';
  tile.style.setProperty('--glint',i*.102+'s');
  tile.innerHTML='<span class="turn" aria-hidden="true"><span class="back"><span class="ice-glints"></span></span><span class="portrait"><canvas></canvas></span></span>';
  tile.onclick=()=>{
   if(!snapshot||snapshot.state!=='playing'||snapshot.turn!==snapshot.me||thinking||activeEvent||snapshot.cards[i]!==null)return;
   $('rewardToast').hidden=true;sfx('turn',i);tile.classList.add('sending');moveNet('take',{cell:i,rev:snapshot.rev})
  };
  duelGrid.append(tile)
 }
 clearInterval(tickTimer);tickTimer=setInterval(showClock,200)
}
function showClock(){
 if(mode!=='duel'||snapshot?.state!=='playing')return;
 const left=Math.max(0,Math.ceil((until-Date.now())/1000));
 if($('seconds').textContent!==left+' с'){$('seconds').textContent=left+' с';$('seconds').classList.toggle('urgent',left<=6)}
 if(!left&&!fetching&&Date.now()>=retryAt)moveNet('poll')
}
function renderBoard(s,event=null){
 const mine=s.turn===s.me&&s.state==='playing'&&!event;
 duelGrid.classList.toggle('myTurn',mine);
 for(const [i,tile] of [...duelGrid.children].entries()){
  const inPair=event?.cells.indexOf(i)??-1,id=inPair>=0?event.ids[inPair]:s.cards[i],open=id!==null&&id>=0;
  tile.className='tile'+(id===-1?' gone':open?' open':'');
  if(open){
   ['--bg','--light','--edge'].forEach((key,n)=>tile.style.setProperty(key,art[id][n+1]));
   if(tile.dataset.portrait!==String(id)){copyPhoto(id,tile.querySelector('canvas'));tile.dataset.portrait=id}
  }
  tile.disabled=!mine||id!==null;
  tile.setAttribute('aria-label',(i+1)+'. '+(id===-1?'Пара собрана':open?art[id][0]:'Закрытый кубик'))
 }
}
function updateSeats(s){
 for(let i=0;i<2;i++){
  const seat=$('seat'+i);
  seat.classList.toggle('current',s.turn===i&&s.state==='playing');
  seat.querySelector('.seatName b').textContent=s.pairs[i]+' '+nice(s.pairs[i],'пара','пары','пар');
  for(const k of ['d','c']){
   const target=seat.querySelector('.pocket-'+k+' b');
   if(Number(target.textContent)!==s.scores[i][k])bump(target);
   target.textContent=s.scores[i][k]
  }
 }
}
function applyMatch(s){
 const old=snapshot;snapshot=s;
 until=Date.now()+s.remaining*1000+s.lockMs;showClock();
 if(s.state==='finished'&&screen)closeSheet();
 if(activeEvent)return;
 if(old?.state==='playing'&&old.rev===s.rev&&!duelGrid.querySelector('.sending')){
  if($('duelLine').textContent.startsWith('Восстан'))$('duelLine').textContent='Матч продолжается';return
 }
 const e=s.event;
 if(e&&e.rev!==lastReward&&(s.lockMs>0||old?.state==='playing'&&s.reason!=='left'&&s.reason!=='timeout')){
  lastReward=e.rev;activeEvent=e.rev;renderBoard(s,e);
  const win=e.by===s.me;
  $('whoPlays').textContent=e.match?(win?'Ваша пара!':'Пара соперника'):'Разные картинки';
  $('duelLine').textContent=e.match?'Ещё один ход':'Ход переходит';
  const ms=Math.max(740,s.lockMs);
  const pair=e.cells.map(i=>duelGrid.children[i]);
  if(e.match){
   const kind=e.gain.d?'d':'c',qty=e.gain[kind],id=e.ids[0];
   setTimeout(()=>{
    if(activeEvent!==e.rev)return;
    const target=$('seat'+e.by).querySelector('.pocket-'+kind);
    celebrate(id,{type:kind==='d'?0:1,qty});
    if(win)tellTale(kind,s.pairs[s.me],id);else tellTale.hide();
    announcePrize(kind,qty,win?'Ваша награда':'Награда соперника');
    for(const t of pair){t.classList.add('hit');burst(t,art[id][1]);flyToken(t,target,kind)}
    updateSeats(s);sfx(kind==='d'?'dranik':'pryanik',1)
   },Math.min(460,ms-285))
  }else sfx('miss');
  unlockTimer=setTimeout(()=>{activeEvent=0;settle(snapshot)},ms+60);return
 }
 settle(s)
}
function settle(s){
 renderBoard(s);updateSeats(s);
 if(s.state==='finished'){endMatch(s);return}
 const mine=s.turn===s.me;
 $('whoPlays').textContent=mine?'Ваш ход':'Ход соперника';
 $('duelLine').textContent=mine?(s.cards.some(n=>n!==null&&n>=0)?'Откройте вторую карточку':'Откройте две карточки'):'Запоминайте карточки соперника'
}
function endMatch(s){
 $('seconds').classList.remove('urgent');
 clearInterval(tickTimer);clearTimeout(idlePoll);closeSheet();
 memoWrite('sessionStorage',activeKey,false);lastReward=0;
 const me=s.me,other=1-me,won=s.winner===me;
 const panel=arena2.querySelector('.duelEnd');duelGrid.parentElement.hidden=true;
 $('whoPlays').textContent='Дуэль завершена';$('seconds').textContent=s.pairs[me]+' : '+s.pairs[other];
 panel.hidden=false;panel.innerHTML='<svg><use href="#i-'+(won?'cup':'star')+'"/></svg><h2></h2><p></p>'+scores(s.scores[me].d,s.scores[me].c)+'<button class="primary" id="requeue">ВСТАТЬ В ОЧЕРЕДЬ</button><button class="secondary" id="backHome">В лобби</button>';
 window.Delivery?.bindRewards(panel);
 panel.querySelector('h2').textContent=s.winner===-1?'Ничья!':won?'Вы победили!':'Победил соперник';
 panel.querySelector('p').textContent=(s.reason==='timeout'?(won?'Время соперника вышло. ':'Ваше время вышло. '):s.reason==='left'?(won?'Соперник вышел. ':'Вы вышли. '):s.pairs[me]===s.pairs[other]?'При равенстве пар решает сумма угощений. ':'')+'Ваши награды';
 $('backHome').onclick=()=>lobby();$('requeue').onclick=()=>{lobby();moveNet('queue')};
 sfx(won?'win':'stage')
}
function resign(){
 if(snapshot?.state!=='playing')return;
 modal('leave','Выйти из дуэли?','pause','<p>Победа достанется сопернику. Время хода идёт.</p>');
 action('Продолжить',hide,'primary');
 action('Выйти из матча',()=>{closeSheet();moveNet('leave')}).id='confirmResign';showSheet()
}
function duelRules(){
 modal('duelRules','Дуэль 1 на 1','cup','<p>Нажмите «Встать в очередь» или пригласите друга по ссылке. Вы играете на одном поле, оба видите открытые карточки.</p><p>На две карточки даётся 30 секунд. Нашли пару — получаете угощения и ходите снова. При промахе ход переходит сопернику.</p><p>Побеждает тот, у кого больше пар. При счёте 4:4 решает сумма драников и пряников. Если она тоже одинакова, объявляется ничья.</p><p>В общий рейтинг попадают результаты одиночной игры за семь уровней.</p>');
 action('Понятно',hide,'primary');showSheet()
}
function setupModes(){
 document.body.dataset.mode='solo';
 if(!online)return;
 $('lobbyButton').hidden=false;
 $('playSolo').onclick=solo;
 $('joinQueue').onclick=()=>moveNet('queue');$('makeInvite').onclick=()=>moveNet('create');
 $('acceptInvite').onclick=()=>moveNet('join');$('rejectInvite').onclick=()=>lobby();
 $('cancelMatch').onclick=()=>moveNet('leave');$('resign').onclick=resign;
 $('copyInvite').onclick=async()=>{
  const link=$('inviteLink');
  try{await navigator.clipboard.writeText(link.value);$('copyInvite').textContent='Ссылка скопирована!'}
  catch{link.focus();link.select();$('copyInvite').textContent='Скопируйте выделенную ссылку'}
 };
 $('inviteLink').onclick=e=>e.target.select();
 $('lobbyButton').onclick=()=>{if(canPlay())lobby()};
 $('help').onclick=()=>mode==='solo'?rules():duelRules();
 const code=codeInLink();
 if(location.hash==='#solo'&&!memoRead('sessionStorage',activeKey,false))return;
 if(code){lobby('',code);return}
 if(memoRead('sessionStorage',activeKey,false)){
  lobby('Возвращаемся в матч…');buttonsEnabled(false);moveNet('poll');return
 }
 if(location.hash!=='#leaders'&&wallet.moves&&memoRead('sessionStorage','soloOpen',false))return;
 lobby();
 if(location.hash==='#leaders')leaders('d')
}
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!screen&&mode==='duel'&&!e.defaultPrevented){e.preventDefault();resign()}
});
function resumeNetwork(){
 if((mode==='wait'||mode==='duel')&&!fetching&&snapshot?.state!=='finished')later(100+Math.random()*450)
}
addEventListener('online',resumeNetwork);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeNetwork()});

// Show a burst on a real increment. The underlying score stays in its original element.
;(() => {
  const tally = document.querySelector('.tally');
  if (!tally) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function currencyPulse(button, amount) {
    const icon = button.querySelector('.dish');
    if (!icon?.animate || motion.matches || !tally.offsetWidth || document.hidden) return;
    const piece = (type, frames, duration, delay=0, label='') => {
      const fx = document.createElement('i');
      fx.className = 'cash-'+type;
      fx.setAttribute('aria-hidden','true');
      fx.style.fontStyle = 'normal';
      if (label) fx.textContent = label;
      button.append(fx);
      const anim = fx.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});
      anim.onfinish = anim.oncancel = () => fx.remove();
    };
    icon.animate([
      {transform:'rotate(0) scale(1)'},
      {transform:'rotate(-18deg) scale(1.21)',offset:.28},
      {transform:'rotate(9deg) scale(.96)',offset:.63},
      {transform:'rotate(0) scale(1)'}
    ],{duration:480,easing:'ease-out'});
    piece('flare',[
      {opacity:.05,transform:'scale(.98)'},
      {opacity:.94,transform:'scale(1.01)',offset:.24},
      {opacity:0,transform:'scale(1.085)'}
    ],530);
    piece('gain',[
      {opacity:0,transform:'translateY(.45em) scale(.5)'},
      {opacity:1,transform:'translateY(-.32em) scale(1.12)',offset:.22},
      {opacity:1,transform:'translateY(-.58em) scale(1)',offset:.72},
      {opacity:0,transform:'translateY(-1.25em) scale(.86)'}
    ],800,10,'+'+amount);
    for (let n=0;n<(lite?0:6);n++) {
      const a = n*Math.PI/3-.87;
      const x = Math.cos(a)*2.12, y = Math.sin(a)*2.05;
      piece('spark',[
        {opacity:0,transform:'scale(.15)'},
        {opacity:1,transform:'translate('+x*.74+'em,'+y*.74+'em) scale(1) rotate(40deg)',offset:.36},
        {opacity:0,transform:'translate('+x+'em,'+y+'em) scale(.16) rotate(125deg)'}
      ],450+(n%3)*60,25*n);
    }
  }
  for(const counter of tally.querySelectorAll('#draniki,#cakes')) {
    const button = counter.closest('button');
    let previous;
    new MutationObserver(() => {
      const current = Number(counter.textContent), delta = current - previous;
      previous = current;
      if (delta>0 && Number.isSafeInteger(delta) && button && tally.offsetWidth) currencyPulse(button,delta);
    }).observe(counter,{childList:true,characterData:true,subtree:true});
  }
})();

const scene=document.querySelector('.scene');
// hero is a portrait index (0–17), the same id used by celebrate().
function tellTale(kind, count, hero, force = false, tapped) {
  return mascotStories.show(kind, count, hero, force, tapped);
}

const mascotStories = (() => {
  // Setup and punchline are kept together when moving into a level recap.
  const cards=[
    [
      ["Будильник на март.","Запах пряников разбудил в декабре."],
      ["Когда в рецепте «мёд на глаз»","Может, всё-таки в тесто?"],
      ["Мой фитнес-браслет в феврале","«Вы ещё с нами?»"],
      ["Тесто отдыхает 20 минут","Я с ним. Мы команда."],
      ["Мёд сам себя не съест","Вызов принят."],
      ["План на зиму","Шаг 1. Лечь. Шаг 2. Забыл пряник!"],
      ["Шёл за одной ложкой мёда","Взял половник. Технически ложка."],
      ["Главное — спать 8 часов","С 8 ноября по 8 марта."],
      ["Ожидание — медовый пряник","Реальность — я съел мёд на первом шаге."],
      ["Мама спрятала пряники","Я вышел из спячки. Начался квест."],
      ["Я в ноябре. Всё, до весны!","Также я через пять минут. А чем это пахнет?"],
      ["Зима близко.","Пряники ближе. Передай вон тот."]
    ],
    [
      ["Подбросил драник","Ждём. Вы пока чай будете?"],
      ["Когда в рецепте «слегка прижать»","У вас есть ещё сковородка?"],
      ["Я тут самый сильный","Пока не просят посолить щепоткой."],
      ["Первый драник комом.","Второй — в люстру. С третьим будем аккуратнее."],
      ["Шёл на кухню за водой","Вода со сметаной. И шесть драников."],
      ["Никто. Абсолютно никто.","Мои рога в гирлянде за месяц до праздника."],
      ["«Добавь картошки на глаз»","Звоню бабушке по видеосвязи."],
      ["Когда ты зубр кулинарии","А тёрку держишь вверх ногами."],
      ["Я просто помешал тесто","Стол сам переехал в гостиную."],
      ["В лесу — гроза стада","У бабушки — «худой, возьми ещё»."],
      ["Нельзя просто так взять","И съесть ОДИН драник."],
      ["Драник упал сметаной вниз.","Это фиаско, братан."]
    ],
    [
      ["Ваш заказ уже в пути","Курьер зимует в Египте."],
      ["Я у вашей двери","Откройте окно. Я этажом выше."],
      ["Кто-то открыл сметану","Рейс на юг разворачивается."],
      ["Моя вторая нога","Уже в очереди за добавкой."],
      ["«Доставим драники в любое место»","Кто заказал на девятую ёлку?!"],
      ["Когда тёрка заклекотала","Я на всякий случай ответил."],
      ["В навигаторе «поверните направо»","А у меня за спиной клин из 40 птиц."],
      ["История поиска аиста","Как положить драник в клюв и не съесть"],
      ["Везу вам 10 драников","Осталось 9 минут. И 8 драников."],
      ["«У вас есть щипцы?»","У меня базовая комплектация."],
      ["А можно всех посмотреть?","Вы драники заказали или кастинг?"],
      ["Мама, я в телевизоре!","Аист, слезь с антенны. Драники стынут."]
    ],
    [
      ["Я съела только крайние","А средние сами стали крайними!"],
      ["Честно делим драники.","Тебе один. Мне один. Мне ещё один за математику."],
      ["Кто съел все драники?","Не знаю. Я тут вообще хвостом прохожу."],
      ["«Жарьте до золотистого цвета»","Меня позвали как образец."],
      ["Лайфхак от лисы","Плачешь от лука. Получаешь три драника."],
      ["Я на кухню ни лапой","Хвост заходил. С ним и говорите."],
      ["Я оставила тебе половину","Угадай, от какого драника."],
      ["Уровень скрытности — лиса","Уровень улик — сметана на носу."],
      ["План идеальный","Ты их отвлекаешь. Я жую."],
      ["«Где драник со сковородки?»","Он в лучшем месте. Во мне."],
      ["Я художник. Я так вижу.","На твоей тарелке один драник. На моей — семь."],
      ["Ваши доказательства?","Сметана на носу? Это снег."]
    ],
    [
      ["Зашёл за картошкой.","Вышел с морковкой. Стабильность."],
      ["Слух у меня идеальный","Драник пора перевернуть. У соседей."],
      ["«Взбивайте яйцо минуту»","Я закончил. Миска ещё крутится."],
      ["Морковка в рецепт не входит?","Фух. А я её уже съел."],
      ["Поварской колпак для зайца","Пришёл. С двумя рукавами."],
      ["Я никуда не тороплюсь","Просто обогнал курьера. В обе стороны."],
      ["Посадил укроп","Ну? Ну?! Ладно, сбегаю в магазин."],
      ["Лёгкий перекус на бегу","Три круга вокруг сковородки."],
      ["«Дайте драникам остыть»","Уши включены. Турборежим."],
      ["Фокусник ищет меня в шляпе","А я тут. У вас сметана."],
      ["Я скорость.","А сметану опять забыл."],
      ["Я на минуточку на кухню.","Прошло 84 драника…"]
    ],
    [
      ["Тесто подошло","Я попросил его отойти."],
      ["Моя реакция на пряник","Я в восторге. Это максимум."],
      ["Не гладь. Ещё раз не гладь.","Чуть левее."],
      ["У меня всё по плану","Плана нет. Зато есть пряник."],
      ["Ожидание — пушистый котик","Реальность — шерсть в глазури."],
      ["Ты не ты, когда голоден","Я поел. Всё равно недоволен."],
      ["«Ну улыбнись для фото»","Это и есть улыбка."],
      ["Мой пряник на паспорт","Можно без улыбки? Это семейное."],
      ["Чихнул в сахарную пудру","С наступающим."],
      ["Дом, работа, пряник","Уберите второй пункт. Он лишний."],
      ["Наташ, просыпайся!","Мы уронили все пряники. Вообще все."],
      ["У меня лапки.","Это уважительная причина не мыть противень."]
    ],
    [
      ["Покорил семь вершин","До полки с мёдом всё ещё нужен стул."],
      ["Снежный барс в естественной среде","Да, это пакет с мукой."],
      ["Я замёл все следы на снегу","Про муку забыл."],
      ["Я в горах. «Кому пряник?»","Эхо. «Мне! Мне! Мне!»"],
      ["Рецепт — мука горкой","Я уже на вершине. Что дальше?"],
      ["Пряники с горы — бесплатно!","Если вы снизу. Ловите!"],
      ["«Не трогай, это на Новый год»","Я просто проверяю, какой сейчас год."],
      ["Следов не оставил","Корица сдала меня с потрохами."],
      ["На прянике шесть лучей","Было шесть. Теперь пять."],
      ["Зашёл на кухню бесшумно","Снег с крыши — не очень."],
      ["Снег в горах выпал.","А нет. Это я миксер с мукой включил."],
      ["Вижу цель. Не вижу препятствий.","Снимите с меня пакет муки."]
    ],
    [
      ["Я гроза тайги","А за ушком почешешь?"],
      ["Это не я рычу","Это живот. Я сам его боюсь."],
      ["«Нарисуй снежинку глазурью»","Опять полоски. Ну гены."],
      ["Поставил ловушку на сладкоежку.","Сижу в ней. Пряник вкусный."],
      ["Дрессирую пряники","Команду «лежать» освоили все."],
      ["Кто тут съел пряник?","Иду по следу. Так… Это опять я."],
      ["Папа научил рычать","Бабушка научила не за столом."],
      ["Любимый сериал","«Пряники в духовке». Жду второй противень."],
      ["Купили пижаму в полоску","Как понять, я уже одет?"],
      ["Я серьёзный хищник","Бегу на звук открытого варенья."],
      ["Какой ты сегодня котик?","Амурский. Наелся пряников и застрял в коробке."],
      ["Никто. Вообще никто.","Я в три ночи. А что, если сбросить пряник со стола?"]
    ]
  ];
  const bags=cards.map(()=>[]),lastMeme=[];
  function draw(hero){
    const bag=bags[hero],list=cards[hero];
    if(!bag.length){
      bag.push(...list);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]
      }
      if(!lastMeme[hero]){
        // Open with a familiar format, then deal the rest without replacement.
        const first=bag.indexOf(list.at(Math.random()<.5?-1:-2));
        [bag[first],bag[bag.length-1]]=[bag.at(-1),bag[first]];
      }else if(bag.at(-1)===lastMeme[hero])[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];
    }
    return lastMeme[hero]=bag.pop()
  }
  // Pair the punchline with an expression from the original portrait sheet.
  const reactions={
   0:[16,6,2,4,0,6,4,0,6,2,16,4],
   1:[3,7,3,7,5,17,3,1,7,5,1,3],
   5:[11,11,14,15,11,11,11,11,15,14,15,11]
  };
  function reactionFor(record){
   const hero=species[record.id];
   return reactions[hero]?.[cards[hero].indexOf(record.text)]??record.id
  }
  function paintMeme(elem,[tease,punchline]){
   const setup=document.createElement('span'),reaction=document.createElement('strong');
   setup.className='meme-setup';reaction.className='meme-punch';
   setup.textContent=tease;reaction.textContent=punchline;
   elem.replaceChildren(setup,reaction);
   if(elem===words&&current){
    const pic=reactionFor(current);
    copyPhoto(pic,reactionPic);reactionPic.style.background=art[pic][1];
   }
  }

  const aliases = { bear:0, bison:1, zubr:1, stork:8, fox:9, hare:10, rabbit:10,
    manul:14, leopard:12, 'snow-leopard':12, tiger:13, 'amur-tiger':13 };
  const bubble = document.createElement('div');
  bubble.className = 'mascot-tale';
  bubble.hidden = true;
  bubble.setAttribute('role','status');
  bubble.setAttribute('aria-atomic','true');
  const speaker = document.createElement('b'), words = document.createElement('span');
  const nextMeme=document.createElement('button');
  nextMeme.className='meme-next';
  nextMeme.textContent='Ещё мем';
  nextMeme.type='button';
  const reactionPic=document.createElement('canvas');
  reactionPic.className='meme-pic';reactionPic.setAttribute('aria-hidden','true');
  bubble.append(reactionPic,speaker,words,nextMeme);
  nextMeme.onclick=()=>{
    if(!current)return;
    const {side,id,kind}=current;
    sfx('hero',species[id]);show(kind,0,id,true,side);
    if(!reduced.matches)words.animate([{opacity:.55,scale:.94},{opacity:1,scale:1}],{duration:225});
    if(!bubble.hidden&&nextMeme.matches(':focus-visible'))nextMeme.focus({preventScroll:true})
  };
  bubble.onclick=e=>{if(e.target!==nextMeme)nextMeme.click()};
  document.addEventListener('pointerdown',e=>{
    if(current&&!bubble.contains(e.target)&&!e.target.closest('.companion'))hide()
  },true);
  bubble.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hide()}});

  document.body.append(bubble);
  let current = null, expiry, frameId;
  function hide() {
    current = null;
    clearTimeout(expiry);
    cancelAnimationFrame(frameId);
    bubble.hidden = true;
    document.body.classList.remove('tale-live','tale-inset');
  }

  const bound = (v, min, max) => Math.max(min, Math.min(max, v));
  const rect = el => el.getBoundingClientRect();
  function place() {
    if (!current) return;
    const w = document.documentElement.clientWidth, h = innerHeight;
    const hosts = actors.map(rect);
    const central = document.querySelector('.arena:not([hidden]), #duelArena:not([hidden]), #foyer:not([hidden])');
    const column = central && rect(central);
    const brand = document.querySelector('header .brand'), nav = document.querySelector('header nav');
    const brandBox = brand && rect(brand), navBox = nav && rect(nav);
    const portrait = matchMedia('(max-aspect-ratio:4/5)').matches;
    const order = [current.side, 1-current.side];

    bubble.hidden = false;
    document.body.classList.toggle('tale-inset', portrait);
    for (const side of order) {
      const host = hosts[side];
      let left, right, top, bottom;
      if (portrait) {
        // Replace the title briefly, keeping both mascots and all controls visible.
        left = Math.max(5, Math.min(hosts[0].right-4, w*.28));
        right = Math.min(w-5, Math.max(hosts[1].left+4, w*.72));
        top = Math.max(brandBox?.bottom || 0, navBox?.bottom || 0) + 5;
        const progress=central?.querySelector('.journey');
        bottom = Math.min((progress?rect(progress).top:column?.top) || h, host.bottom) - 5;
      } else {
        left = side ? Math.max(column?.right+12 || 0, w*.61) : 10;
        right = side ? w-10 : Math.min(column?.left-12 || w, w*.39);
        top = 9;
        const obstacle = side ? navBox : null;
        if (obstacle && obstacle.width && obstacle.height) {
          if (side && obstacle.height > obstacle.width) right = Math.min(right,obstacle.left-8);
          else top = Math.max(top,obstacle.bottom+9);
        }
        bottom = Math.min(h-6, host.top + host.height*.085);
      }
      let width = Math.min(344, Math.floor(right-left));
      if (width < 108 || bottom-top < 30) continue;
      const small = portrait || width < 203 || bottom-top < 105;
      bubble.classList.toggle('tale-short',small);bubble.classList.remove('minimal-meme');
      bubble.style.width = width+'px';
      const size = Math.round(bound(portrait ? w*.036 : w*.014, 13, portrait ? 18 : 20));
      let fs = size;
      for (; fs >= 11; fs--) {
        bubble.style.fontSize = fs+'px';
        if (bubble.offsetHeight <= bottom-top) break;
      }
      if(fs<11){
        bubble.classList.add('minimal-meme');
        const extra=portrait?Math.min(w-18,Math.max(width,w*.58)):width;
        bubble.style.width=extra+'px';
        if(portrait){left=(w-extra)/2;right=w-left;width=extra}
        for(fs=size;fs>=11;fs--){
          bubble.style.fontSize=fs+'px';
          if(bubble.offsetHeight<=bottom-top)break;
        }
        if(fs<11)continue
      }
      const bh = bubble.offsetHeight;
      const anchor = host.left + host.width*(side ? .44 : .56);
      const x = bound((portrait ? w*.5 : anchor)-width*.5, left, right-width);
      const y = bound(portrait ? host.top+host.height*.39-bh*.5 : host.top-bh-8,top,bottom-bh);
      bubble.dataset.tail = portrait ? (side ? 'right' : 'left') : 'down';
      bubble.style.setProperty('--tail-x',bound(anchor-x,24,width-24)+'px');
      bubble.style.left = Math.round(x)+'px';
      bubble.style.top = Math.round(y)+'px';
      return;
    }
    // In a split-screen window, keep the full joke readable above the board.
    bubble.classList.add('minimal-meme');
    bubble.style.cssText='font-size:13px;width:'+Math.min(340,w-16)+'px;left:'+Math.max(8,(w-340)/2)+'px;top:'+Math.round((navBox?.height<100?navBox?.bottom:0)+6)+'px';
    bubble.dataset.tail='none';
  }

  function show(kind, count, hero, force, tapped) {
    if (kind !== 'd' && kind !== 'c') return false;
    if (!force && (!Number.isInteger(count) || count < 2 || count % 2)) {
      hide();
      return false;
    }
    if (dialog.open || document.hidden) return false;
    const id = aliases[hero] ?? Number(hero);
    if (!Number.isInteger(id) || !heroes[species[id]]) return false;
    hide();
    const match = actors.findIndex(a => Number(a.dataset.id) === id % 16);
    const side = tapped ?? (match >= 0 && actors[0].dataset.id !== actors[1].dataset.id ? match : kind === 'd' ? 0 : 1);
    current = {id, kind, side, name: heroes[species[id]][0], text: draw(species[id])};
    speaker.textContent = current.name; bubble.dataset.side=side;bubble.classList.toggle('by-tap',force);
    paintMeme(words,current.text);
    bubble.dataset.treat = kind;
    document.body.classList.add('tale-live');
    place();
    expiry = setTimeout(hide, force?7800:5500);
    return true;
  }

  // When the winning pair opens the results dialog, keep its line in the reading flow.
  function transfer() {
    if (!current || !dialog.open) return;
    const record = current;
    hide();
    if (!['between','final'].includes(dialog.dataset.screen)) return;
    const content = document.getElementById('modalBody');
    if (!content || content.querySelector('.tale-slip')) return;
    const slip = document.createElement('div'), pic = document.createElement('canvas');
    const copy = document.createElement('div'), name = document.createElement('b');
    slip.className = 'tale-slip';
    slip.dataset.treat = record.kind;
    pic.setAttribute('aria-hidden','true');
    const expression=reactionFor(record);pic.style.background = art[expression][1];
    copyPhoto(expression,pic);
    name.textContent = record.name;
    const line=document.createElement('span');paintMeme(line,record.text);copy.append(name,line);
    slip.append(pic,copy);
    const payout = content.querySelector('.payout');
    if (payout) payout.after(slip); else content.prepend(slip);
  }
  new MutationObserver(transfer).observe(dialog,{attributes:true,attributeFilter:['open','data-screen']});
  new MutationObserver(() => { if (!scene.hasAttribute('data-pair')) hide(); })
    .observe(scene,{attributes:true,attributeFilter:['data-pair']});
  function arrange() {
    if (!current) return;
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(place);
  }
  addEventListener('resize',arrange);
  addEventListener('scroll',arrange,{passive:true});
  document.addEventListener('visibilitychange',() => { if (document.hidden) hide(); });
  return {show,hide};
})();
tellTale.hide = mascotStories.hide;

// Colour, audio and little things to discover in the landscape.
const prefs=$('preferences'),settings=$('settings');
const levelsMix=['musicVol','forestVol','sfxVol'].map((key,i)=>{
 const input=$(key),value=Number(get(key,[32,38,61][i]));
 input.value=Number.isFinite(value)?value:50;
 input.oninput=()=>{
  save(key,input.value);
  if(!sound&&+input.value){sound=true;save('sound','on');changeSound()}
  updateMix()
 };
 input.onchange=()=>{if(key==='sfxVol')sfx('tap',1)};
 return input
});
function updateMix(){
 const [music,forest,fx]=levelsMix.map(el=>{
  el.nextElementSibling.value=el.value+'%';return Number(el.value)/100
 });
 const toggle=$('toggleMusic');
 toggle.setAttribute('aria-pressed',String(sound));
 toggle.querySelector('use').setAttribute('href',sound?'#i-sound':'#i-muted');
 toggle.querySelector('span').textContent=sound?'Выключить звук':'Включить звук';
 audio.mix(sound,music,forest,fx,document.hidden||videoOpen)
}
function sceneStyle(name,live=false){
 const classic=name==='classic';
 if(classic)loadClassicFrame();
 document.body.classList.toggle('classic',classic);
 $('classic').setAttribute('aria-pressed',String(classic));$('tale').setAttribute('aria-pressed',String(!classic));
 if(live){
  save('backdrop',name);sfx('scene');
  if(!reduced.matches)for(const layer of scene.querySelectorAll('.grove,.distant,.near'))layer.animate([{opacity:.44},{opacity:1}],{duration:380,easing:'ease-out'})
 }
}
function loadClassicFrame(){
 const frame=$('winter-art');
 if(!frame.hasAttribute('href'))frame.setAttribute('href',frame.dataset.src)
}
function togglePrefs(show){
 if(show)loadClassicFrame();
 prefs.hidden=!show;settings.setAttribute('aria-expanded',String(show));
 if(show){window.Delivery?.close();tellTale.hide();prefs.scrollTop=0}
}
settings.onclick=()=>togglePrefs(prefs.hidden);
$('closePrefs').onclick=()=>{togglePrefs(false);settings.focus()};
$('classic').onclick=()=>sceneStyle('classic',true);$('tale').onclick=()=>sceneStyle('tale',true);
$('toggleMusic').onclick=()=>$('sound').click();
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
 if(!prefs.hidden&&!prefs.contains(e.target)&&!settings.contains(e.target)&&!$('sound').contains(e.target))togglePrefs(false)
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!prefs.hidden){e.preventDefault();e.stopImmediatePropagation();togglePrefs(false);settings.focus()}
},true);
function placeFriends(){
 const small=matchMedia('(max-aspect-ratio:4/5)').matches;
 for(const [side,host] of actors.entries()){
  const b=host.getBoundingClientRect(),el=$('companion'+side);
  const x=Math.max(0,b.left+b.width*.12),right=Math.min(innerWidth,b.right-b.width*.12);
  const limit=innerWidth*(small?.277:.256);
  const width=Math.min(right-x,limit);
  Object.assign(el.style,{top:(b.top+b.height*.073)+'px',left:(side?right-width:x)+'px',width:width+'px',height:(b.height*(small?.66:.74))+'px'});
  const hero=heroes[species[+host.dataset.id]];if(!hero)continue;
  el.title=hero[0]+' шутит. Нажмите, чтобы увидеть мем';
  el.setAttribute('aria-label',el.title)
 }
}
function iceDust(x,y,n,base,star=false){
 if(reduced.matches||pieces.length>(lite?22:240))return;
 if(lite)n=Math.min(9,n);
 for(let i=0;i<n;i++){
  const a=Math.random()*6.28, speed=40+Math.random()*170;
  particle({x:x+Math.cos(a)*7,y:y+Math.sin(a)*7,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-(star?70:180),t:0,life:.5+Math.random()*.75,r:2+Math.random()*(star?7:4),spark:i%4!==1,spin:(Math.random()-.5)*8,angle:a,c:['#fff',base,'#fff8cd','#b9efff'][i%4]})
 }
}
// The same 18-second alpha master as the holiday site, without the empty broadcast canvas.
function setupLogo(){
 const logo=$('brandLoop'),still=$('brandStill'),webp=$('brandWebp');
 let fallback=false,checked=false,ticket=0;
 const allow=()=>!lite&&!reduced.matches&&!document.hidden;
 const show=el=>{for(const node of [logo,still,webp])node.hidden=node!==el};
 function alternate(){
  fallback=true;logo.pause();show(still);
  if(!allow())return;
  if(!webp.hasAttribute('src'))webp.src=webp.dataset.src;
  if(webp.complete&&webp.naturalWidth)show(webp)
 }
 webp.onload=()=>{if(allow()&&fallback)show(webp)};
 webp.onerror=()=>show(still);
 logo.onerror=alternate;
 logo.onplaying=()=>{
  if(!allow()||fallback){logo.pause();return}
  if(!checked){
   try{
    const c=document.createElement('canvas');c.width=c.height=2;
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(logo,0,0,2,2,0,0,2,2);
    if(ctx.getImageData(0,0,1,1).data[3]>160)return alternate()
   }catch{return alternate()}
   checked=true
  }
  show(logo)
 };
 function sync(){
  const stamp=++ticket;
  if(!allow()){
   logo.pause();show(still);webp.removeAttribute('src');return
  }
  if(fallback||!logo.canPlayType('video/webm; codecs="vp9"'))return alternate();
  if(!logo.hasAttribute('src'))logo.src=logo.dataset.src;
  logo.muted=true;
  logo.play().catch(err=>{if(stamp===ticket&&err.name!=='AbortError')alternate()});
 }
 reduced.addEventListener?.('change',sync);document.addEventListener('visibilitychange',sync);
 const quality=$('lightMode');
 quality.setAttribute('aria-checked',String(lite));
 quality.onclick=()=>{
  lite=!lite;save('lite',lite?'on':'off');
  document.documentElement.classList.toggle('lite',lite);
  quality.setAttribute('aria-checked',String(lite));
  setGiftQuality();snow();sync();
 };
 addEventListener('pageshow',sync);sync()
}

function setupMemeChips(){
 const grin='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#ffcf32" stroke="#fff4b1" stroke-width="2"/><path d="M7.5 13l4-2.6.9 3.4m12.1-.8-4-2.6-.9 3.4" stroke="#542708" stroke-width="2.3" fill="none"/><path d="M6.5 17Q16 19 25.5 17Q23 27 16 26Q8.6 26 6.5 17Z" fill="#592415" stroke="#592415" stroke-width="1"/><path d="M12 24Q16 20 20 24Q16 27 12 24" fill="#ff7c84" stroke="none"/><path d="M3 16Q-2 21 3 21Q7 21 5 15ZM29 16Q34 21 29 21Q25 21 27 15Z" fill="#39ccff" stroke="#a2f8ff" stroke-width="1"/></svg>';
 for(const side of [0,1]){
  const el=$('companion'+side);
  el.innerHTML='<span class="meme-chip" aria-hidden="true">'+grin+'<span><span class="meme-prompt">'+(side?'Жми за ':'Хочешь ')+'</span><b>мем</b><span class="meme-prompt">'+(side?'ом!':'?')+'</span></span></span>';
  el.setAttribute('aria-haspopup','false');
 }
}

function setupScene(){
 setupMemeChips();
 sceneStyle(get('backdrop','tale'));placeFriends();updateMix();
 new ResizeObserver(placeFriends).observe(scene);addEventListener('resize',placeFriends);
 for(const actor of actors)new MutationObserver(placeFriends).observe(actor,{attributes:true,attributeFilter:['data-id']});
 for(const side of [0,1]){
  const face=$('companion'+side),spark=$('spark'+side),star=$('star'+side);
  face.onclick=()=>{
   if(videoOpen||screen||mode==='solo'&&locked)return;
   const actor=actors[side],id=Number(actor.dataset.id),key=species[id];
   clearTimeout(cheerTimer);quote.hidden=true;
   sfx('hero',key);tellTale(heroes[key][1],0,id,true,side);
   const b=face.getBoundingClientRect();iceDust(b.left+b.width*(side?.25:.75),b.top+b.height*.64,12,'#ffc549',true);
   if(!reduced.matches)actor.querySelector('.gift')?.animate([{translate:'0 0'},{translate:'0 -18px',offset:.32},{translate:'0 0'}],{duration:520,easing:'ease-in-out'})
  };
  spark.onclick=()=>{
   sfx('fir',side);const b=spark.getBoundingClientRect();
   iceDust(b.left+b.width*.5,b.top+14,35,'#c7f7ff');
   if(!reduced.matches)for(const branch of scene.querySelectorAll(side?'.near-right':'.near-left'))branch.animate([{rotate:'0deg'},{rotate:side?'3deg':'-3deg',translate:'0 9px'},{rotate:side?'-1.5deg':'1.5deg'},{rotate:'0deg',translate:'0 0'}],{duration:540,easing:'ease-in-out'})
  };
  star.onclick=()=>{
   sfx('wish',side);const b=star.getBoundingClientRect();iceDust(b.left+b.width/2,b.top+b.height/2,24,side?'#6cdeff':'#ffb945',true);
   if(reduced.matches)return;
   star.animate([{rotate:'0deg',scale:1},{rotate:'165deg',scale:1.75},{rotate:'360deg',scale:1}],{duration:720});
   for(let j=1;j<=3;j++)setTimeout(()=>{
    const x=(.12+Math.random()*.17)*innerWidth;
    iceDust(side?innerWidth-x:x,innerHeight*(.14+.15*Math.random()),10,'#ffe48a',true)
   },j*180)
  }
 }
 document.addEventListener('visibilitychange',updateMix);
 addEventListener('pageshow',updateMix);
 addEventListener('pagehide',()=>{
  audio.mix(false,0,0,0,true);
  if(mode==='wait'&&snapshot?.room&&!snapshot.invite)fetch(duelURL,{method:'POST',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'leave',key:playerKey,waitingOnly:true,room:snapshot.room,rev:snapshot.rev})}).catch(()=>{})
 });
 const unlock=e=>{if(e.isTrusted&&!e.target.closest?.('#sound,#toggleMusic'))updateMix()};
 document.addEventListener('pointerdown',unlock,{capture:true,once:true});
 document.addEventListener('keydown',unlock,{capture:true,once:true});
 document.addEventListener('click',unlock,{capture:true,once:true});
 document.addEventListener('click',e=>{
  if(!sound||videoOpen)return;
  const link=e.target.closest('button');
  if(!link||link.matches('.tile,.lucky,.companion,.fir,#sound,#toggleMusic,#hint,#classic,#tale'))return;
  sfx(link.matches('#makeInvite,#joinQueue,#playSolo,#acceptInvite')?'queue':'menu')
 },true)
}

const hover=matchMedia('(hover:hover) and (pointer:fine)');
function depth(x=0,y=0){
 const px=Math.min(9,innerWidth*.006),py=Math.min(5,innerHeight*.006);
 scene.style.setProperty('--shift',(x*px).toFixed(2)+'px');
 scene.style.setProperty('--lift',(y*py).toFixed(2)+'px')
}
let queued=0;
addEventListener('pointermove',ev=>{
 if(lite||reduced.matches||!hover.matches||screen||ev.pointerType!=='mouse')return;
 cancelAnimationFrame(queued);
 queued=requestAnimationFrame(()=>depth(1-2*ev.clientX/innerWidth,1-2*ev.clientY/innerHeight))
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{cancelAnimationFrame(queued);depth()});
addEventListener('resize',()=>depth(),{passive:true});
const sky=$('flakes').getContext('2d'),fx=$('effects').getContext('2d');
let flakes=[],pieces=[],w,h,prevT=0,frameID=0,dirty=false;
function size(){
 w=innerWidth;h=innerHeight;const d=lite?1:Math.min(1.6,devicePixelRatio||1);
 for(const ctx of [sky,fx]){
  ctx.canvas.width=lite&&ctx===sky?1:Math.round(w*d);ctx.canvas.height=lite&&ctx===sky?1:Math.round(h*d);
  ctx.setTransform(d,0,0,d,0,0)
 }
 flakes=lite?[]:Array.from({length:Math.min(135,Math.ceil(w*h/13500))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.75+.65,v:Math.random()*24+15,p:Math.random()*7}));
}
function wipeFx(){pieces=[];fx.clearRect(0,0,w,h);dirty=false}
function burst(b,color){
 if(reduced.matches)return;
 const box=b.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
 for(let j=0;j<(lite?5:12);j++){
   const a=j*2.4,v=box.width*(.42+Math.random()*1.65),d=box.width*.13;
   particle({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,life:.36+Math.random()*.32,t:0,r:(.035+Math.random()*.067)*box.width,spin:(Math.random()-.5)*17,angle:a,c:['#fff',color,'#ffec82','#a5edff'][j%4],spark:j%3===0})
 }
}
function plus(amt){
 if(reduced.matches)return;
 const b=field.getBoundingClientRect();
 particle({label:'+'+amt,x:b.x+b.width/2,y:b.y+b.height*.48,life:.72,t:0,vy:-98,vx:0,r:b.width*.063})
}
function particle(p){
 pieces.push(p);
 if(!frameID&&!reduced.matches&&!document.hidden)frameID=requestAnimationFrame(paint)
}
function paint(now){
 frameID=0;
 if(document.hidden||reduced.matches)return;
 const dt=Math.max(0,Math.min(.075,(now-prevT)/1000));
 if((!screen||pieces.length||dirty)&&dt>=.03){
  prevT=now;
  if(!lite){sky.clearRect(0,0,w,h);sky.fillStyle='#edfcff'}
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
 if(!lite||pieces.length||dirty)frameID=requestAnimationFrame(paint)
}
function snow(){
 cancelAnimationFrame(frameID);frameID=0;size();wipeFx();
 if(!lite&&!document.hidden&&!reduced.matches)frameID=requestAnimationFrame(paint)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelAnimationFrame(frameID);frameID=0;wipeFx()}
 else if(!lite&&!reduced.matches&&!frameID)frameID=requestAnimationFrame(paint)
});
addEventListener('resize',size);

if(reduced.addEventListener)reduced.addEventListener('change',snow);
function loadImage(image,src){
 return new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail;image.src=src})
}
// A board is never exposed until both its portraits and side characters are available.
const loadingSheets=new Map();
function needSheet(i){
 if(!loadingSheets.has(i)){
  const job=loadImage(atlas[i],sheetURLs[i]).then(()=>{
   for(let id=8;id<art.length;id++)if(art[id][4]===i)sprites[id]=makePortrait(id)
  }).catch(err=>{loadingSheets.delete(i);throw err});
  loadingSheets.set(i,job)
 }
 return loadingSheets.get(i)
}
function ensureFaces(ids){
 const needed=new Set([4]); // The two hosts and their winter reactions.
 for(const id of ids){
  if(id>=8)needed.add(art[id][4]);
  if(id===8||id===9)needed.add(5); // Full-size stork and fox.
  if(species[id]===5){needed.add(1);needed.add(3)} // All three manul reactions.
 }
 return Promise.all(Array.from(needed,needSheet))
}
const restoredDeck=decks[memoRead('sessionStorage',resumeKey,null)?.levels?.length-1]||decks[0];
Promise.all([loadImage(asset,PORTRAITS),ensureFaces(restoredDeck)]).then(()=>{
 prepGifts();for(let i=0;i<8;i++)sprites[i]=makePortrait(i);
 changeSound();snow();restore();
 setupModes();if(mode==='solo')showOrnaments();setupScene();setupLogo();
 addEventListener('hashchange',()=>{if(mode==='wait'||mode==='duel'||locked)return;if(codeInLink())lobby('',codeInLink());else if(location.hash==='#leaders')leaders('d')})
}).catch(err=>{console.error(err);$('tip').textContent='Не удалось загрузить игру. Обновите страницу.'});
})();
