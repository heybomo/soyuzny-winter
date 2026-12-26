// Trading UI. TradeNet only connects after an explicit click on the online button.
(() => {
  'use strict';
  const storage = 'soyuzny.ny.v1.profile';
  const roster = new Map([[0,'Медведь'],[1,'Зубр'],[8,'Аист'],[9,'Лиса'],[10,'Заяц'],[11,'Манул'],[12,'Снежный барс'],[13,'Амурский тигр']]);
  const bot = {name:'Манул',avatar:11,bot:true};
  const item = {d:'драник', c:'пирожное'};
  const opposite = k => k === 'd' ? 'c' : 'd';
  const clean = text => Array.from(String(text || '').replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').replace(/ +/g,' ').trim()).slice(0,22).join('');
  let profile = {name:'Снежок', avatar:0};
  try {
    const saved=JSON.parse(localStorage.getItem(storage));
    if (clean(saved?.name) && roster.has(saved.avatar)) profile={name:clean(saved.name),avatar:saved.avatar};
  } catch {}
  let api, net, dialog, draft, target='', give='d', isOnline=false, invitation=false;
  let s={status:'offline',players:[],pending:null}, busy=false, result='', failed=false;
  let savedFocus, lastActive=false, botN=0, pressedOffer=null;
  const $ = id => dialog.querySelector('#ex-'+id);
  const title = (id,value) => {const node=$(id);if(node.textContent!==value)node.textContent=value;};
  const visible = (id,yes) => $(id).hidden=!yes;
  const markup = [
    '<div class="ex-head"><h2 id="ex-heading">Обмен угощениями</h2><button id="ex-close" class="ex-round" aria-label="Закрыть обмен"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>',
    '<div id="ex-body">',
    '<div id="ex-identity" class="ex-row"><span id="ex-avatar" class="ex-face"></span><div class="ex-flex"><div class="ex-caption">Игрок</div><strong id="ex-name"></strong></div><button class="ex-outline" id="ex-edit">Изменить</button></div>',
    '<form id="ex-profile" class="ex-block" hidden><label for="ex-nick">Ваше имя в игре</label><input id="ex-nick" maxlength="22" required autocomplete="off" spellcheck="false" placeholder="Придумайте ник">',
    '<div id="ex-faces" role="group" aria-label="Выберите персонажа"></div>',
    '<div class="ex-row"><button type="button" class="ex-outline ex-flex" id="ex-cancel">Отмена</button><button type="submit" class="ex-gold ex-flex" id="ex-save">Сохранить</button></div></form>',
    '<div id="ex-trade" class="ex-block">',
    '<div class="ex-stock" aria-label="Ваши запасы"><div><i class="ex-food" data-kind="d"></i><span>Драники</span><strong id="ex-d"></strong></div><div><i class="ex-food" data-kind="c"></i><span>Пирожные</span><strong id="ex-c"></strong></div></div>',
    '<div id="ex-tabs" role="group" aria-label="С кем обменяться"><button id="ex-bot">С ботом</button><button id="ex-human">С игроком</button></div>',
    '<div id="ex-web" class="ex-block" hidden>',
    '<div id="ex-start" class="ex-block"><p>Позовите друга по ссылке или введите его код. После подключения игрок увидит ваш ник и аватар.</p>',
    '<input aria-label="Приглашение друга" id="ex-invite" placeholder="Код или ссылка, если есть" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="2048">',
    '<button id="ex-enable" class="ex-gold">Включить обмен онлайн</button></div>',
    '<div id="ex-session" class="ex-block" hidden>',
    '<div class="ex-row"><div class="ex-flex"><div id="ex-kind" class="ex-caption">Ваш код</div><button id="ex-code" aria-label="Скопировать свой код"></button></div>',
    '<button class="ex-outline" id="ex-link">Копировать ссылку</button><button id="ex-stop" class="ex-round" title="Отключиться" aria-label="Отключиться"><svg viewBox="0 0 24 24"><path d="M13 5H5v14h8M10 12h11m-4-4 4 4-4 4"/></svg></button></div>',
    '<input readonly hidden id="ex-manual" aria-label="Скопируйте выделенный текст">',
    '<div id="ex-join" class="ex-row"><input aria-label="Код или ссылка друга" class="ex-flex" id="ex-input" placeholder="Код или ссылка друга" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="2048"><button class="ex-outline" id="ex-connect">Войти</button></div>',
    '<button id="ex-more" class="ex-text" hidden>Подключить ещё игрока</button></div></div>',
    '<div id="ex-deal" class="ex-block"><div class="ex-row ex-partner"><span id="ex-other" class="ex-face"></span>',
    '<div class="ex-flex"><strong id="ex-other-name"></strong><small id="ex-other-detail"></small></div><span class="ex-label" id="ex-tag"></span></div>',
    '<select aria-label="Выберите игрока" id="ex-players" hidden></select>',
    '<div id="ex-pair"><div><span class="ex-caption">Отдаёте</span><i class="ex-food" id="ex-from-icon"></i><strong id="ex-from"></strong></div>',
    '<button id="ex-flip" class="ex-round" title="Поменять местами" aria-label="Поменять угощения местами"><svg viewBox="0 0 24 24"><path d="M3 8h18l-5-5M21 16H3l5 5"/></svg></button>',
    '<div><span class="ex-caption">Получите</span><i class="ex-food" id="ex-to-icon"></i><strong id="ex-to"></strong></div></div>',
    '<p id="ex-reason"></p><div class="ex-row"><button id="ex-decline" class="ex-outline ex-flex" hidden>Отклонить</button><button id="ex-action" class="ex-gold ex-flex">Обменять</button></div></div>',
    '</div><p id="ex-message" role="status" aria-live="polite"></p></div>'
  ].join('');
  function portrait(node,id) {
    id=roster.has(id)?id:0;
    if(node.dataset.face===String(id)) return;
    const c=document.createElement('canvas');
    c.setAttribute('aria-hidden','true');
    api.avatar(id,c);
    node.replaceChildren(c);
    node.dataset.face=id;
  }
  function message(text='',err=false) {
    result=text; failed=err;
    title('message',text);
    $('message').classList.toggle('ex-warn',err);
    visible('message',!!text);
  }
  function render() {
    if(!dialog.open)return;
    const p=s.pending, offline=s.status==='offline', online=isOnline;
    const b=api.balance(), players=s.players||[];
    const peer=players.find(u=>u.code===target) || players[0];
    const other=online?(p?.player || peer):bot;
    if(peer)target=peer.code;
    const outgoing=p && !p.incoming;
    const active=online?p:null;
    const from=active?.give||give, to=active?.get||opposite(from);
    const enough=b[from]>=1;
    portrait($('avatar'),profile.avatar);
    title('name',profile.name);
    title('d',String(b.d));title('c',String(b.c));
    $('close').disabled=busy;
    $('edit').disabled=!!p;
    $('bot').disabled=!!p;
    $('bot').setAttribute('aria-pressed',String(!online));
    $('human').setAttribute('aria-pressed',String(online));
    $('human').classList.toggle('ex-live',!offline);
    visible('profile',!!draft);
    visible('identity',!draft);
    visible('trade',!draft);
    visible('start',offline);
    visible('session',!offline && !p);
    visible('web',online && !p);
    if(!offline) {
      title('kind',s.internet?'Ваш код':s.status==='connecting'?'Подключение…':'Код для вкладок');
      title('code',s.code);
      const shareable=s.internet && /^https?:\/\//i.test(s.link);
      title('link',shareable?'Копировать ссылку':'Копировать код');
      $('stop').disabled=!!p;
      visible('join',!p && (!peer || $('join').dataset.expand==='yes'));
      visible('more',!p && peer && $('join').dataset.expand!=='yes');
    }
    visible('deal',!!other);
    if(other) {
      portrait($('other'),other.avatar);
      title('other-name',other.name);
      title('tag',online?'Игрок':'Бот');
      $('tag').classList.toggle('ex-human',online);
      title('other-detail',online?'Код '+other.code:'Мгновенный обмен без сети');
      visible('players',online && !p && players.length>1);
      if(online && !p && players.length>1){
        $('players').replaceChildren(...players.map(u=>new Option(u.name+' · '+u.code,u.code)));
        $('players').value=target;
      }
      $('from-icon').dataset.kind=from;
      $('to-icon').dataset.kind=to;
      title('from','1 '+item[from]); title('to','1 '+item[to]);
      $('flip').disabled=!!p || busy;
      title('decline',outgoing?'Отозвать предложение':'Отклонить');
      visible('decline',!!active && !busy);
      visible('action',!outgoing || busy);
      $('action').disabled=busy || !enough || !!outgoing;
      title('action',busy?'Подтверждаем…':active?'Принять':online?'Предложить':'Обменять');
      const hint=busy?'Дождитесь завершения обмена.':
        outgoing?'При закрытии предложение будет отозвано.':
        !enough?(!(b.d||b.c)?'Соберите ингредиенты в игре и приготовьте угощения на «Кухне».':
          active?'Не хватает угощения для обмена.':'Нажмите на стрелки, чтобы поменять угощения местами.'):
        active?'Игрок предлагает вам обмен.':online?'Обмен пройдёт, когда игрок примет предложение.':'';
      title('reason',hint); visible('reason',!!hint);
    }
    message(result,failed);
  }
  function change(state) {
    const old=s;
    s=state;
    const pending=s.pending, confirming=pending?.phase==='confirming';
    if(confirming!==busy){busy=confirming;api.setBusy?.(busy);}
    if (pending) {
      isOnline=true;draft=null;
      target=pending.player.code;
    }
    if(s.players.length>old.players.length) $('join').dataset.expand='no';
    if(isOnline && !draft)message(s.pending && !s.error?'':s.message,s.error);
    api.notify?.(pending?.incoming && !confirming || invitation ? 1:0);
    render();
  }
  function enter(online) {
    if(s.pending)return;
    isOnline=online;
    message(online?s.message:'',online&&s.error);
    render();
  }
  function startEditor() {
    draft={...profile};$('nick').value=profile.name;
    for(const n of $('faces').children)n.setAttribute('aria-pressed',String(+n.dataset.pick===draft.avatar));
    message();render();$('nick').focus();$('nick').select();
  }
  function save() {
    if(!draft || s.pending)return;
    const name=clean($('nick').value);
    if(!/[\p{L}\p{N}]/u.test(name)){message('Введите ник из букв или цифр.',true);$('nick').focus();return;}
    profile={...draft,name};draft=null;
    try{localStorage.setItem(storage,JSON.stringify(profile));message('Профиль сохранён.');}
    catch {message('Этот профиль действует до обновления страницы.');}
    if(s.status!=='offline')net.profile({...profile});
    render();$('edit').focus();
  }
  async function copy(link) {
    const value=link && s.internet && /^https?:\/\//i.test(s.link)?s.link:s.code;
    if(!value)return;
    try{
      await navigator.clipboard.writeText(value);
      if(dialog.open && !s.pending)message(value===s.code?'Код скопирован.':'Ссылка скопирована.');
    }catch{
      if(!dialog.open || s.pending)return;
      const field=$('manual');
      field.value=value;field.hidden=false;field.focus();field.select();
      field.setSelectionRange(0,value.length);
      message('Скопируйте выделенный текст.');
    }
  }
  function join(start) {
    if(s.pending)return;
    const field=$(start?'invite':'input');
    const code=field.value.trim();
    if((!start || code) && !net.parse(code)){
      message('Введите код из 8 знаков или ссылку на игру.',true);field.focus();return;
    }
    if(code)target=net.parse(code);
    if(start) {
      const connected=net.start({...profile},code);
      if(connected){$('input').value='';$('invite').value='';}
    }else if(net.connect(code)){
      field.value='';$('join').dataset.expand='no';render();
    }
  }
  function submitDeal() {
    if (busy || draft)return;
    const p=s.pending;
    if(p){if(p.incoming)net.accept(p.id);return;}
    if(api.balance()[give]<1){render();return;}
    if(isOnline){if(target)net.offer(target,give);return;}
    const get=opposite(give);
    const id='bot-'+Date.now().toString(36)+'-'+(++botN).toString(36)+'-'+Math.random().toString(36).slice(2,10);
    const done=api.swap(give,get,id,{...bot})===true;
    message(done?'Обмен с ботом состоялся!':'Не удалось обменять. Проверьте запас угощений.',!done);
    render();
  }
  function close() {
    if(busy || !dialog.open)return;
    if(s.pending && !s.pending.incoming)net.decline(s.pending.id);
    if(!busy)dialog.close();
  }
  function readInvite() {
    const code=net.parse(location.href);
    if(!code || s.pending || code===s.code)return;
    $(s.status==='offline'?'invite':'input').value=code;
    $('join').dataset.expand='yes';
    isOnline=true;invitation=true;api.notify?.(1);render();
  }
  function init(config) {
    if(dialog)return;
    api=config;net=window.TradeNet;
    dialog=document.createElement('dialog');
    dialog.id='ex-window';dialog.lang='ru';dialog.setAttribute('aria-labelledby','ex-heading');
    dialog.innerHTML=markup;
    document.body.append(dialog);
    for(const [id,name] of roster){
      const option=document.createElement('button');
      option.type='button';option.className='ex-face';option.dataset.pick=id;
      option.setAttribute('aria-label',name);option.title=name;
      $('faces').append(option);
    }
    const actions={
      close, edit:startEditor, cancel:()=>{draft=null;message();render();$('edit').focus();},
      bot:()=>enter(false), human:()=>enter(true), enable:()=>join(true), connect:()=>join(false),
      more:()=>{$('join').dataset.expand='yes';render();$('input').focus();},
      stop:()=>{if(!s.pending){target='';$('manual').hidden=true;net.stop();}},
      code:()=>copy(false),link:()=>copy(true),action:submitDeal,
      decline:()=>{if(s.pending && !busy)net.decline(s.pending.id);},
      flip:()=>{if(!s.pending){give=opposite(give);message();render();}}
    };
    // A fresh offer may arrive (or expire) between pointerdown and click.
    // A tap on an old button must never approve a different transaction.
    dialog.addEventListener('pointerdown',()=>{pressedOffer=s.pending?.id||'';});
    dialog.addEventListener('click',event=>{
      if(event.target===dialog){
        const r=dialog.getBoundingClientRect();
        if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)close();
        return;
      }
      const node=event.target.closest('button');
      if(!node || node.disabled)return;
      if(event.detail && (node.id==='ex-action' || node.id==='ex-decline') &&
        pressedOffer!==null && pressedOffer!==(s.pending?.id||''))return;
      if(draft && node.dataset.pick!==undefined){
        draft.avatar=Number(node.dataset.pick);
        for(const n of $('faces').children)n.setAttribute('aria-pressed',String(n===node));
        return;
      }
      actions[node.id.slice(3)]?.();
    });
    dialog.addEventListener('keydown',event=>{
      event.stopPropagation();
      if(event.key==='Enter' && event.target===$('input')){event.preventDefault();join(false);}
    });
    $('profile').addEventListener('submit',e=>{e.preventDefault();save();});
    $('players').addEventListener('change',()=>{target=$('players').value;message();render();});
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    dialog.addEventListener('close',()=>{
      if(dialog.open || !lastActive)return;
      lastActive=false;draft=null;
      if(savedFocus?.isConnected)savedFocus.focus({preventScroll:true});
      api.onClose?.();
    });
    net.init({balance:()=>api.balance(),swap:(...args)=>api.swap(...args),change});
    readInvite();
    window.addEventListener('hashchange',readInvite);
  }
  function open(){
    if(!dialog || dialog.open)return;
    s=net.state();
    savedFocus=document.activeElement;
    if(s.pending || invitation)isOnline=true;
    if(invitation){invitation=false;api.notify?.(s.pending?.incoming?1:0);}
    const b=api.balance();
    give=b.d || !b.c?'d':'c';
    draft=null;
    for(const btn of $('faces').children)portrait(btn,+btn.dataset.pick);
    $('manual').hidden=true;
    message(isOnline && (!s.pending || s.error)?s.message:'',isOnline&&s.error);
    lastActive=true;
    dialog.showModal();
    render();$('body').scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  window.Exchange=Object.freeze({init,open});
})();
