// Private cookbook. The only remote media is the sample opened by the player.
// WinterVideos.open({ close(), saved(kind) {} })  kind = 'd' | 'c'.
(() => {
  'use strict';
  const limit = 100 * 1024 * 1024;
  const dishes = {d:'Драники', c:'Пирожное «Картошка»'};
  const formats = {
    'video/mp4':'mp4', 'video/webm':'webm', 'video/quicktime':'mov', 'video/x-m4v':'m4v'
  };
  const sample = location.protocol === 'file:'
    ? 'https://heybomo.github.io/soyuzny-winter/games/snow-triples/recipes.mp4' : 'recipes.mp4';
  const paths = {
    close:'M6 6l12 12M6 18 18 6', back:'M19 12H5m7-7-7 7 7 7',
    add:'M12 5v14M5 12h14', play:'M8 5v14l11-7z',
    upload:'M4 16v4h16v-4M12 4v11m-5-6 5-5 5 5',
    save:'M4 16v4h16v-4M12 4v11m-5-5 5 5 5-5',
    bin:'M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
    film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M3 15h4M17 9h4m-4 6h4',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
  };
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"'+
    (key==='play'?' fill="currentColor"':'')+'/></svg>';
  const plate = k => '<i aria-hidden="true" class="wv-food wv-'+k+'"></i>';
  const mb = bytes => (bytes/1048576).toLocaleString('ru-RU',{maximumFractionDigits:1})+' МБ';
  const size = bytes => bytes<104858 ? Math.max(1,Math.ceil(bytes/1024))+' КБ' : mb(bytes);
  const duration = n => !Number.isFinite(n) || n<=0 ? '' :
    Math.floor(Math.ceil(n)/60)+':'+String(Math.ceil(n)%60).padStart(2,'0');
  const errorText = err => err?.name==='QuotaExceededError'
    ? 'Недостаточно места в браузере. Освободите место или выберите видео поменьше.'
    : 'Браузер не открыл хранилище видео. Разрешите хранение данных сайта или откройте игру в обычном окне.';
  const playable = 'Видео не воспроизводится. Попробуйте другой файл, например MP4 с кодеком H.264.';
  const failed = 'Видео не сохранено. Выберите файл заново и проверьте свободное место.';
  const stamp = new Intl.DateTimeFormat('ru-RU',{day:'numeric', month:'short',year:'numeric'});

  // The gallery reads small thumbnails only. A transaction writes both stores
  // together and resolves after commit, even if the second write fails.
  function database() {
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('soyuzny.winter.recipes',1);
      let blocked=false;
      req.onupgradeneeded=()=>{
        req.result.createObjectStore('covers',{keyPath:'id',autoIncrement:true});
        req.result.createObjectStore('movies');
      };
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>{blocked=true;reject(new Error('blocked'));};
      req.onsuccess=()=>{
        const db=req.result;
        if(blocked){db.close();return;}
        db.onversionchange=()=>db.close();
        resolve(db);
      };
    });
  }
  async function store(op,id,card,clip) {
    const db=await database();
    try {
      return await new Promise((resolve,reject)=>{
        const writing=op==='add'||op==='remove';
        const tx=db.transaction(writing?['covers','movies']:op==='list'?'covers':'movies',writing?'readwrite':'readonly');
        let request, reason;
        tx.oncomplete=()=>resolve(request?.result);
        tx.onabort=()=>reject(reason||tx.error);
        const run=fn=>{
          try{fn();}
          catch(e){reason=e;tx.abort();}
        };
        run(()=>{
          if(op==='list')request=tx.objectStore('covers').getAll();
          if(op==='get')request=tx.objectStore('movies').get(id);
          if(op==='remove'){
            tx.objectStore('covers').delete(id);
            tx.objectStore('movies').delete(id);
          }
          if(op==='add'){
            request=tx.objectStore('covers').add(card);
            request.onsuccess=()=>run(()=>tx.objectStore('movies').add(clip,request.result));
          }
        });
      });
    } finally {db.close();}
  }

  function open(callbacks={}) {
    if(document.getElementById('wv-dialog'))return;
    const prev=document.activeElement, dlg=document.createElement('dialog');
    dlg.id='wv-dialog';
    dlg.setAttribute('aria-labelledby','wv-heading');
    dlg.innerHTML='<div class="wv-head"><button id="wv-back" class="wv-round" aria-label="К коллекции" hidden>'+
      icon('back')+'</button><h2 id="wv-heading" tabindex="-1">Видеорецепты</h2>'+
      '<button class="wv-round" id="wv-close" aria-label="Закрыть видеорецепты">'+icon('close')+
      '</button></div><div id="wv-content"></div>';
    document.body.append(dlg);
    const $=key=>dlg.querySelector('#wv-'+key);
    const content=$('content');
    let page=0, busy=false, release=null;
    const urls=[];
    const link=blob=>{const url=URL.createObjectURL(blob);urls.push(url);return url;};
    function clean() {
      page++;
      release?.();release=null;
      for(const player of dlg.querySelectorAll('video')) {
        player.pause();player.removeAttribute('src');player.load();
      }
      while(urls.length)URL.revokeObjectURL(urls.pop());
    }
    function setBusy(value) {
      busy=value;
      $('back').disabled=$('close').disabled=busy;
      content.setAttribute('aria-busy',String(value));
    }
    function view(title,markup,back=true) {
      clean();setBusy(false);
      $('heading').textContent=title;
      $('back').hidden=!back;
      content.innerHTML=markup;
      content.scrollTop=0;
      $('heading').focus({preventScroll:true});
      return page;
    }
    function note(text='',error=false) {
      const area=$('note');
      area.classList.toggle('wv-warn',error);area.textContent=text;
    }
    const status='<p id="wv-note" role="status" aria-live="polite"></p>';
    const privacy='<div class="wv-private">'+icon('lock')+'<p>Видео остаются в этом браузере. Если очистить данные сайта, коллекция удалится.</p></div>';
    function close(){if(!busy && dlg.open)dlg.close();}
    $('close').onclick=close;
    $('back').onclick=()=>{if(!busy)library();};
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    dlg.addEventListener('cancel',e=>{e.preventDefault();close();});
    dlg.addEventListener('close',()=>{
      clean();dlg.remove();
      if(prev?.isConnected)prev.focus({preventScroll:true});
      callbacks.close?.();
    },{once:true});

    async function library(success='') {
      const revision=view('Видеорецепты',
        '<button id="wv-example"><span class="wv-play">'+icon('play')+'</span>'+
        '<span class="wv-intro"><small>Готовим с «Союзным»</small><strong>Драники и «Картошка»</strong></span>'+
        '<span class="wv-plates">'+plate('d')+plate('c')+'</span></button>'+
        '<div class="wv-row"><h3>Мои видео <span id="wv-total"></span></h3>'+
        '<button class="wv-gold" id="wv-add">'+icon('add')+'Добавить</button></div>'+
        status+'<div id="wv-list"></div>'+privacy,false);
      $('example').onclick=()=>player();
      $('add').onclick=editor;
      note('Открываем коллекцию…');
      try {
        const items=await store('list');
        if(page!==revision)return;
        note(success);
        $('total').textContent=String(items.length);
        if(!items.length){
          $('list').innerHTML='<div class="wv-empty">'+icon('film')+'<strong>Здесь появятся ваши рецепты</strong>'+
            '<p>Добавьте видео с устройства, чтобы посмотреть его в игре.</p></div>';
          return;
        }
        for(const item of items.reverse()){
          const b=document.createElement('button');
          b.className='wv-card';b.dataset.kind=item.kind;
          b.innerHTML='<span class="wv-poster"><img alt=""><span class="wv-play">'+icon('play')+
            '</span><small></small></span><strong dir="auto"></strong><span class="wv-detail">'+plate(item.kind)+'<span></span></span>';
          b.querySelector('img').src=link(item.cover);
          b.querySelector('small').textContent=duration(item.duration)||size(item.size);
          b.querySelector('strong').textContent=item.title;
          b.querySelector('.wv-detail span').textContent=dishes[item.kind];
          b.onclick=()=>player(item);
          $('list').append(b);
        }
      } catch(err) {
        if(page!==revision)return;
        note(errorText(err),true);
        $('add').disabled=true;
        const retry=document.createElement('button');
        retry.className='wv-plain';retry.textContent='Попробовать снова';
        retry.onclick=()=>library();$('list').append(retry);
      }
    }

    function editor() {
      const revision=view('Добавить видео',
        '<form id="wv-form"><fieldset><legend>Что готовим?</legend><div class="wv-choice">'+
        ['d','c'].map(k=>'<button type="button" id="wv-kind-'+k+'" aria-pressed="'+(k==='d')+'">'+
          plate(k)+(k==='d'?'Драники':'«Картошка»')+'</button>').join('')+'</div></fieldset>'+
        '<label for="wv-title">Название</label><input id="wv-title" type="text" maxlength="70" required autocomplete="off" placeholder="Например, бабушкин рецепт">'+
        '<label for="wv-file">Видеофайл</label><input hidden id="wv-file" type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.webm,.mov,.m4v">'+
        '<button id="wv-pick" type="button"><span id="wv-thumb">'+icon('upload')+'</span>'+
        '<span><strong id="wv-filename">Выбрать видео</strong><small id="wv-size">MP4, WebM, MOV, M4V · до 100 МБ</small></span></button>'+
        status+'<button class="wv-gold" type="submit" id="wv-save" disabled>Сохранить в коллекцию</button></form>'+privacy);
      let kind='d', selected=null, token=0;
      const name=$('title'), input=$('file');
      const title=()=>name.value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim();
      const update=()=>{$('save').disabled=busy||!selected||!title();};
      name.oninput=update;
      for(const k of ['d','c'])$('kind-'+k).onclick=()=>{
        kind=k;
        for(const key of ['d','c'])$('kind-'+key).setAttribute('aria-pressed',String(kind===key));
      };
      $('pick').onclick=()=>input.click();
      input.onchange=()=>{
        const file=input.files[0];input.value='';
        if(!file || busy)return;
        const serial=++token;
        const current=()=>page===revision && token===serial;
        release?.();release=null;
        selected=null;update();
        $('thumb').innerHTML=icon('upload');
        $('filename').textContent=file.name;
        $('size').textContent=size(file.size)+' из 100 МБ · Заменить';
        note();
        if(file.size===0)return note('Файл пуст. Выберите другое видео.',true);
        if(file.size>limit)return note('Файл больше 100 МБ. Выберите более короткое видео.',true);
        const ext=file.name.split('.').pop().toLowerCase();
        const type=file.type.toLowerCase() || Object.keys(formats).find(t=>formats[t]===ext);
        if(!Object.prototype.hasOwnProperty.call(formats,type))
          return note('Подойдут видео MP4, WebM, MOV или M4V.',true);
        note('Проверяем видео…');
        const movie=file.slice(0,file.size,type);
        const video=document.createElement('video');
        const url=URL.createObjectURL(movie);
        let done=false;
        const dispose=()=>{
          if(done)return;
          done=true;clearTimeout(timer);
          video.onloadeddata=video.onerror=null;
          video.pause();video.removeAttribute('src');video.load();
          URL.revokeObjectURL(url);
        };
        const bad=()=>{
          if(done)return;
          dispose();if(current())note(playable,true);
        };
        const timer=setTimeout(bad,15000);
        release=dispose;
        video.muted=true;video.playsInline=true;video.preload='auto';
        video.onerror=bad;
        video.onloadeddata=()=>{
          if(!current() || done)return;
          const w=video.videoWidth,h=video.videoHeight;
          if(!w||!h||video.duration===0)return bad();
          const canvas=document.createElement('canvas'), scale=Math.min(1,480/Math.max(w,h));
          canvas.width=Math.max(1,Math.round(w*scale)); canvas.height=Math.max(1,Math.round(h*scale));
          try {
            canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
            const seconds=video.duration;
            canvas.toBlob(cover=>{
              if(done || !current())return;
              if(!cover)return bad();
              dispose();selected={movie,cover,seconds};
              $('thumb').replaceChildren(canvas);
              $('size').textContent=[duration(seconds),size(movie.size)+' из 100 МБ','Заменить'].filter(Boolean).join(' · ');
              note();update();
            },'image/jpeg',.84);
          } catch {bad();}
        };
        video.src=url;video.load();
      };
      $('form').onsubmit=async e=>{
        e.preventDefault();
        if(!selected || !title() || busy)return;
        const {movie,cover,seconds}=selected;
        const card={kind,title:title(),size:movie.size,cover,duration:seconds,created:Date.now()};
        const controls=Array.from(e.target.elements);
        setBusy(true);controls.forEach(b=>b.disabled=true);note('Сохраняем на устройстве…');
        try {await store('add',null,card,movie);}
        catch(err) {
          if(page===revision){
            setBusy(false);controls.forEach(b=>b.disabled=false);update();
            note(err?.name==='QuotaExceededError'?errorText(err):failed,true);
          }
          return;
        }
        if(page!==revision)return;
        library('Видео сохранено.');
        callbacks.saved?.(card.kind);
      };
    }

    async function player(item) {
      const revision=view(item?'Моё видео':'Готовим с «Союзным»',
        '<h3 class="wv-name" dir="auto" id="wv-name"></h3><video id="wv-video" controls playsinline preload="metadata"></video>'+
        status+(item?'<p id="wv-meta"></p><div id="wv-options"><a id="wv-download" class="wv-plain" hidden>'+
          icon('save')+'Скачать</a><button id="wv-delete" class="wv-danger">'+icon('bin')+'Удалить</button></div>'+
          '<div id="wv-question" hidden><h3>Удалить видео из коллекции?</h3>'+
          '<p>Исходный файл на устройстве останется.</p><div class="wv-choice">'+
          '<button id="wv-cancel" class="wv-plain">Отмена</button><button id="wv-confirm" class="wv-danger">Удалить</button></div></div>':''));
      const video=$('video');
      const heading=item?item.title:'Драники и пирожное «Картошка»';
      $('name').textContent=heading;video.setAttribute('aria-label',heading);
      video.onerror=()=>{
        if(page===revision)note(item?playable:'Пример недоступен. Проверьте подключение к интернету и попробуйте ещё раз.',true);
      };
      if(item) {
        $('meta').textContent=[dishes[item.kind],size(item.size),stamp.format(item.created)].join(' · ');
        $('delete').onclick=()=>{
          video.pause();$('question').hidden=false;$('options').hidden=true;$('cancel').focus();
        };
        $('cancel').onclick=()=>{
          $('question').hidden=true;$('options').hidden=false;$('delete').focus();
        };
        $('confirm').onclick=async()=>{
          if(busy)return;
          video.pause();setBusy(true);
          $('confirm').disabled=$('cancel').disabled=true;
          try {
            await store('remove',item.id);
            if(page===revision)library('Видео удалено из коллекции.');
          } catch {
            if(page!==revision)return;
            setBusy(false);$('confirm').disabled=$('cancel').disabled=false;
            note('Не удалось удалить видео. Попробуйте ещё раз.',true);
          }
        };
        try {
          const movie=await store('get',item.id);
          if(page!==revision)return;
          if(!(movie instanceof Blob))return note('Файл недоступен. Откройте коллекцию заново.',true);
          const url=link(movie);
          const download=$('download');
          download.href=url;
          download.download=(item.title.replace(/[\\/:*?"<>|]/g,'-')||'Рецепт')+'.'+formats[movie.type];
          download.hidden=false;
          video.src=url;
        } catch(err) {
          if(page===revision)note(errorText(err),true);
          return;
        }
      } else video.src=sample;
      video.play().catch(()=>{}); // Some browsers require a second tap on the native controls.
    }
    dlg.showModal();
    library();
  }
  window.WinterVideos=Object.freeze({open});
})();
