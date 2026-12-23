(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const root=document.documentElement;
  const winter=$('#holiday'), theme=$('#theme'), canvas=$('#weather');
  const menu=$('#sections'), find=$('#findbar'), query=$('#query'), rubric=$('#rubric');
  const video=$('#broadcast'), still=$('#still'), fallback=$('#backup');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const active=()=>root.dataset.winter==='on';
  const ctx=canvas.getContext('2d',{alpha:true});
  const engine=ctx && new SoyuzSnow(ctx);
  const films=all('.film');
  const bankNodes=all('[data-bank]');
  const masked=all('[data-clear],.poster,.lead,#sections');
  let needsLayout=true, raf=0, lastTime=0, lastDraw=0;
  let scrollX0=0,scrollY0=0,lastPointer=null;
  let screenName='media',viewing=true,usingFallback=false,videoReady=false,turn=0;
  const save=(key,value)=>{try {localStorage.setItem('soyuzny.'+key,value);} catch {}};
  all('a[href^="https://"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer';});
  function readLayout() {
    needsLayout=false;
    const w=root.clientWidth, h=window.innerHeight;
    const dpr=Math.min(window.devicePixelRatio || 1, 2,Math.max(1,Math.sqrt(4200000/(w*h))));
    const light=root.dataset.theme==='light';
    const banks=[],masks=[];
    scrollX0=window.scrollX;scrollY0=window.scrollY;
    bankNodes.forEach((node,id)=>{
      const r=node.getBoundingClientRect();
      if(!(r.width>0 && r.height>0))return;
      const type=node.dataset.bank;
      const y=type==='line'?r.bottom-1:r.top;
      banks.push({id:id+1,type,x:r.left,w:r.width,y});
    });
    masked.forEach(el=>{
      const r=el.getBoundingClientRect();
      if(!(r.width>0 && r.height>0))return;
      const pad=el.matches('.poster,.lead')?0:4;
      masks.push({x:r.left-pad,y:r.top-pad,w:r.width+2*pad,h:r.height+2*pad});
    });
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw || canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
    engine.layout({w,h,dpr,light,banks,masks});
  }
  function frame(now){
    raf=0;
    if(!active() || document.hidden || !engine)return;
    const stillMode=reduced.matches;
    const interval=window.innerWidth<680?31:16;
    if(needsLayout || stillMode || now-lastDraw>=interval){
      if(needsLayout) readLayout();
      if(!stillMode)engine.step(lastTime?(now-lastTime)/1000:0);
      engine.paint(stillMode);
      lastTime=lastDraw=now;
    }
    if(!stillMode)raf=requestAnimationFrame(frame);
  }
  function requestLayout(){
    needsLayout=true;
    if(!raf && engine && active() && !document.hidden)raf=requestAnimationFrame(frame);
  }
  function updateScroll(){
    if(!engine || !active() || needsLayout)return;
    const x=scrollX0-window.scrollX,y=scrollY0-window.scrollY;
    scrollX0=window.scrollX; scrollY0=window.scrollY;
    for(const b of engine.banks){ b.x+=x; b.y+=y; }
    for(const m of engine.masks){ m.x+=x; m.y+=y; }
    if(reduced.matches && !raf)raf=requestAnimationFrame(frame);
  }
  function pointer(e){
    if(!active() || reduced.matches || !engine || document.hidden)return;
    const recent=lastPointer && e.timeStamp-lastPointer.t<90;
    const x=e.clientX,y=e.clientY;
    engine.touch(x,y,recent?x-lastPointer.x:0,recent?y-lastPointer.y:0);
    lastPointer={x,y,t:e.timeStamp};
  }
  function canRunLogo(){return active() && !reduced.matches && !document.hidden && viewing;}
  function showLogo(node){
    for(const item of [video,still,fallback])item.hidden=item!==node;
  }
  function useWebP(){
    if(!canRunLogo())return;
    usingFallback=true;
    video.pause();
    showLogo(still);
    if(!fallback.hasAttribute('src'))fallback.src=fallback.dataset.file;
    if(fallback.complete && fallback.naturalWidth)showLogo(fallback);
  }
  fallback.addEventListener('load',()=>{if(canRunLogo() && usingFallback)showLogo(fallback);});
  fallback.addEventListener('error',()=>showLogo(still));
  video.addEventListener('error',useWebP);
  video.addEventListener('playing',()=>{
    if(!canRunLogo() || usingFallback){video.pause();return;}
    // Some WebM decoders handle VP9 colours but omit its alpha plane.
    if(!videoReady){
      try{
        const probe=document.createElement('canvas');
        probe.width=probe.height=2;
        const p=probe.getContext('2d',{willReadFrequently:true});
        p.drawImage(video,0,0,2,2,0,0,2,2);
        if(p.getImageData(0,0,1,1).data[3]>160){useWebP();return;}
      }catch{useWebP();return;}
    }
    videoReady=true;
    showLogo(video);
  });
  function syncLogo(){
    const token=++turn;
    if(!canRunLogo()){
      video.pause();
      if(fallback.hasAttribute('src'))fallback.removeAttribute('src');
      if(!active() || reduced.matches){
        if(video.readyState>0)video.currentTime=0;
        showLogo(still);
      }
      return;
    }
    if(usingFallback || !video.canPlayType('video/webm; codecs="vp9"')){useWebP();return;}
    video.muted=true;
    if(!video.hasAttribute('src'))video.src=video.dataset.file;
    if(videoReady)showLogo(video);
    video.play().catch(err=>{if(token===turn && err.name!=='AbortError')useWebP();});
  }
  function syncWeather(){
    winter.setAttribute('aria-checked',String(active()));
    theme.setAttribute('aria-checked',String(root.dataset.theme==='dark'));
    theme.querySelector('use').setAttribute('href',root.dataset.theme==='dark'?'#moon':'#sun');
    if(raf)cancelAnimationFrame(raf);
    raf=lastTime=0;
    lastPointer=null;
    if(!active() || document.hidden) {
      if(engine && !active()){
        ctx.clearRect(0,0,canvas.width,canvas.height);
        engine.dust.length=0;engine.pointer=null;
      }
    } else requestLayout();
    syncLogo();
  }
  function setMenu(open){
    menu.hidden=!open;
    all('[aria-controls="sections"]').forEach(el=>el.setAttribute('aria-expanded',String(open)));
    requestLayout();
  }
  function filterCards(){
    const needle=query.value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
    let shown=0;
    for(const film of films) {
      const match=film.textContent.toLocaleLowerCase('ru').replaceAll('ё','е').includes(needle);
      const group=film.querySelector('.by span').textContent;
      film.hidden=!(match && (screenName!=='archive'|| !rubric.value || rubric.value===group));
      if(!film.hidden)shown++;
    }
    $('#empty').hidden=shown>0;
    requestLayout();
  }
  function showFind(open){
    if(open && screenName==='home') screen('media');
    find.hidden=!open;
    $('#searchButton').setAttribute('aria-expanded',String(open));
    setMenu(false);
    if(open)query.focus();
    else {query.value='';filterCards();}
    requestLayout();
  }
  function screen(name) {
    screenName=name;
    const home=name==='home',archive=name==='archive';
    $('#home').hidden=!home;$('#media').hidden=home;
    $('#archiveOpen').hidden=archive;$('#return').hidden=!archive;
    $('.calendar').hidden=!archive;
    rubric.value='';
    const order=archive?[...films].sort((a,b)=>Number(b.dataset.date)-Number(a.dataset.date)):films;
    const parent=$('#cards');
    order.forEach(card=>parent.appendChild(card));
    setMenu(false);showFind(false);requestLayout();
  }
  winter.addEventListener('click',()=>{
    root.dataset.winter=active()?'off':'on';
    save('winter',root.dataset.winter);
    syncWeather();
  });
  theme.addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    save('skin',root.dataset.theme);
    theme.setAttribute('aria-checked',String(root.dataset.theme==='dark'));
    theme.querySelector('use').setAttribute('href',root.dataset.theme==='dark'?'#moon':'#sun');
    requestLayout();
  });
  all('[data-screen]').forEach(el=>el.addEventListener('click',()=>screen(el.dataset.screen)));
  all('[aria-controls="sections"]').forEach(el=>el.addEventListener('click',()=>setMenu(menu.hidden)));
  document.addEventListener('click',event=>{
    if(!menu.hidden && !event.target.closest('#sections,[aria-controls="sections"]'))setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!menu.hidden){setMenu(false);$('#menuButton').focus();}
      else if(!find.hidden){showFind(false);$('#searchButton').focus();}
    }
  });
  $('#searchButton').addEventListener('click',()=>showFind(find.hidden));
  $('#clearFind').addEventListener('click',()=>{showFind(false);$('#searchButton').focus();});
  query.addEventListener('input',filterCards);
  rubric.addEventListener('change',filterCards);
  window.addEventListener('resize',requestLayout,{passive:true});
  window.addEventListener('scroll',updateScroll,{passive:true});
  window.addEventListener('pointermove',pointer,{passive:true});
  window.addEventListener('pointerdown',pointer,{passive:true});
  document.addEventListener('visibilitychange',syncWeather);
  window.addEventListener('pageshow',syncWeather);
  if(reduced.addEventListener)reduced.addEventListener('change',syncWeather);
  else reduced.addListener(syncWeather);
  if('ResizeObserver' in window) {
    const ro=new ResizeObserver(requestLayout);
    [$('#paper'),$('header'),$('main'),...bankNodes].forEach(el=>ro.observe(el));
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(items=>{
      const next=items[0].isIntersecting;
      if(next!==viewing){viewing=next;syncLogo();}
    }).observe($('#brand'));
  }
  document.fonts?.ready.then(requestLayout);
  syncWeather();
})();
