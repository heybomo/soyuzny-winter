// Trading UI. TradeNet only connects after an explicit click on the online button.
(() => {
  'use strict';
  const storage = 'soyuzny.ny.v1.profile';
  const roster = new Map([[0,'Медведь'],[1,'Зубр'],[8,'Аист'],[9,'Лиса'],[10,'Заяц'],[11,'Манул'],[12,'Снежный барс'],[13,'Амурский тигр']]);
  const item = {d:'драник',c:'пирожное',p0:'картофель',p1:'лук',p2:'печенье',p3:'какао',
    p4:'яйцо',p5:'мука',p6:'молоко',p7:'сливочное масло'};
  const resources=Object.keys(item).filter(k=>k.startsWith('p'));
  const shortName=k=>k==='p7'?'масло':item[k];
  const opposite = k => k === 'd' ? 'c' : 'd';
  // Only limited orders can turn dishes back into ingredients or grow a dish balance.
  // Repeat exchanges consume two raw units per ingredient. The 1:1 dish swap gives no XP.
  const limit=4;
  const stalls=[
    {key:'manul',face:11,label:'Манул',sells:'p3',order:['c','d',2,4]},
    {key:'bear',face:0,label:'Медведь',sells:'p2',cook:['p0','d'],order:['p2','c',1,2]},
    {key:'bison',face:1,label:'Зубр',sells:'p0',cook:['p1','d'],order:['d','c',2,4]},
    {key:'stork',face:8,label:'Аист',sells:'p1',cook:['p2','c'],order:['p1','d',1,2]},
    {key:'fox',face:9,label:'Лиса',sells:'p6',cook:['p3','c'],order:['p0','d',1,2]},
    {key:'hare',face:10,label:'Заяц',sells:'p4',cook:['p1','c'],order:['p3','c',1,2]},
    {key:'leopard',face:12,label:'Барс',sells:'p5',cook:['p3','d'],order:['d','p2',3,3]},
    {key:'tiger',face:13,label:'Тигр',sells:'p7',cook:['p2','d'],order:['c','p1',3,3]}
  ];
  let stall=stalls[0], payment='';
  const count=(b,k)=>k[0]==='p'?b.i[Number(k[1])]:b[k];
  const icon=k=>k[0]==='p'?'<i aria-hidden="true" class="produce '+k+'"></i>':'<i aria-hidden="true" class="ex-food" data-kind="'+k+'"></i>';
  const limitOrder=(shop)=>{
    const [from,to,amount,xp]=shop.order;
    return {id:shop.key+'-order',cost:{[from]:1},reward:{[to]:amount},xp,limited:true};
  };
  function repeat(id,from,to,price=1){
    return {id,cost:{[from]:price},reward:{[to]:1},xp:0,limited:false};
  }
  function offers(b) {
    // Pick a surplus once per visit, never silently change payment after a purchase.
    if(!resources.includes(payment)||payment===stall.sells)
      payment=resources.filter(k=>k!==stall.sells).sort((a,z)=>count(b,z)-count(b,a))[0];
    const list=[repeat(stall.key+'-trade',payment,stall.sells,2),limitOrder(stall)];
    if(stall.cook)list.push(repeat(stall.key+'-cook',...stall.cook,b.discount?2:3));
    return list;
  }
  const clean = text => Array.from(String(text || '').replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').replace(/ +/g,' ').trim()).slice(0,22).join('');
  let profile = {name:'Снежок', avatar:0};
  try {
    const saved=JSON.parse(localStorage.getItem(storage));
    if (clean(saved?.name) && roster.has(saved.avatar)) profile={name:clean(saved.name),avatar:saved.avatar};
  } catch {}
  let api, net, dialog, draft, target='', give='d', isOnline=false, invitation=false;
  let s={status:'offline',players:[],pending:null}, busy=false, result='', failed=false;
  let savedFocus, lastActive=false, pressedOffer=null;
  const $ = id => dialog.querySelector('#ex-'+id);
  const title = (id,value) => {const node=$(id);if(node.textContent!==value)node.textContent=value;};
  const visible = (id,yes) => $(id).hidden=!yes;
  const markup = [
    '<div class="ex-head"><h2 id="ex-heading">Зимняя ярмарка</h2><button id="ex-close" class="ex-round" aria-label="Закрыть ярмарку"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>',
    '<div id="ex-body">',
    '<div id="ex-identity" class="ex-row"><span id="ex-avatar" class="ex-face"></span><div class="ex-flex"><div class="ex-caption">Игрок<span id="ex-level"></span></div><strong id="ex-name"></strong></div><button class="ex-outline" id="ex-edit">Изменить</button></div>',
    '<form id="ex-profile" class="ex-block" hidden><label for="ex-nick">Ваше имя в игре</label><input id="ex-nick" maxlength="22" required autocomplete="off" spellcheck="false" placeholder="Придумайте ник">',
    '<div id="ex-faces" role="group" aria-label="Выберите персонажа"></div>',
    '<div class="ex-row"><button type="button" class="ex-outline ex-flex" id="ex-cancel">Отмена</button><button type="submit" class="ex-gold ex-flex" id="ex-save">Сохранить</button></div></form>',
    '<div id="ex-trade" class="ex-block">',
    '<div class="ex-stock" aria-label="Ваши запасы"><div><i class="ex-food" data-kind="d"></i><span>Драники</span><strong id="ex-d"></strong></div><div><i class="ex-food" data-kind="c"></i><span>Пирожные</span><strong id="ex-c"></strong></div></div>',
    '<div id="ex-pantry" aria-label="Ингредиенты"></div>',
    '<div id="ex-tabs" role="group" aria-label="С кем обменяться"><button id="ex-bot">Лавки ботов</button><button id="ex-human">С игроком</button></div>',
    '<div id="ex-stalls" role="group" aria-label="Выберите торговца"></div>',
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
    '<div class="ex-flex"><div><strong id="ex-other-name"></strong><small id="ex-sells" hidden></small></div><small id="ex-other-detail"></small></div><span class="ex-label" id="ex-tag"></span></div>',
    '<select aria-label="Выберите игрока" id="ex-players" hidden></select>',
    '<div id="ex-pair"><div><span class="ex-caption">Отдаёте</span><i class="ex-food" id="ex-from-icon"></i><strong id="ex-from"></strong></div>',
    '<button id="ex-flip" class="ex-round" title="Поменять местами" aria-label="Поменять угощения местами"><svg viewBox="0 0 24 24"><path d="M3 8h18l-5-5M21 16H3l5 5"/></svg></button>',
    '<div><span class="ex-caption">Получите</span><i class="ex-food" id="ex-to-icon"></i><strong id="ex-to"></strong></div></div>',
    '<div id="ex-commands" class="ex-row"><button id="ex-decline" class="ex-outline ex-flex" hidden>Отклонить</button><button id="ex-action" class="ex-gold ex-flex">Обменять</button></div>',
    '<div id="ex-offers"></div><p id="ex-reason"></p></div>',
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
  function makeStalls() {
    for(const k of resources){
      const entry=document.createElement('span');
      entry.title=item[k];
      entry.innerHTML=icon(k)+'<b id="ex-'+k+'"></b>';
      $('pantry').append(entry);
    }
    for(const shop of stalls){
      const button=document.createElement('button');
      button.dataset.stall=shop.key;
      button.dataset.sells=shop.sells;
      button.title=roster.get(shop.face)+' · Бот · '+item[shop.sells];
      button.innerHTML='<span class="ex-face"></span><span class="ex-goods">'+icon(shop.sells)+'</span><strong>'+shop.label+'</strong><span class="ex-bot-name">Бот</span><span class="ex-specialty">'+shortName(shop.sells)+'</span>';
      $('stalls').append(button);
    }
  }
  function orderStatus(order,b){
    if(order.limited && b.used.includes(order.id))return 'Выполнен';
    if(order.limited && b.used.length>=limit)return 'Лимит';
    const [key,qty]=Object.entries(order.cost)[0];
    const missing=qty-count(b,key);
    return missing>0?'Нужно ещё '+missing:'';
  }
  function drawMarket(b) {
    for(const k of resources){
      title(k,String(count(b,k)));
      $(k).parentNode.setAttribute('aria-label',item[k]+' '+count(b,k));
    }
    for(const [index,shop] of stalls.entries()){
      const n=$('stalls').children[index],status=orderStatus(limitOrder(shop),b);
      portrait(n.firstElementChild,shop.face);
      n.setAttribute('aria-pressed',String(shop===stall));
      n.setAttribute('aria-label',n.title+(!status?' · Доступен заказ':''));
      n.classList.toggle('ex-order-ready',!status);
      n.classList.toggle('ex-order-done',status==='Выполнен');
    }
    title('other-detail','Заказы '+b.used.length+' / '+limit);
    title('sells','В продаже — '+item[stall.sells]);
    const rows=offers(b);
    if(!$('offers').firstChild || $('offers').dataset.shop!==stall.key) {
      $('offers').dataset.shop=stall.key;
      $('offers').replaceChildren(...rows.map(order=>{
        const line=document.createElement('div');
        line.className='ex-listing'+(order.limited?' ex-special':'');
        line.innerHTML='<div class="ex-proposal"><div></div><span class="ex-arr" aria-hidden="true">→</span><div></div></div><button></button>';
        return line;
      }));
    }
    rows.forEach((order,i)=>{
      const row=$('offers').children[i];
      const [k,amount]=Object.entries(order.cost)[0], [reward,units]=Object.entries(order.reward)[0];
      const lack=orderStatus(order,b);
      const field=(id,n)=>'<span>'+icon(id)+'<b>×'+n+'</b></span><small>'+shortName(id)+'</small>';
      const arrow=row.firstElementChild;
      if(order.id.endsWith('-trade')){
        const left=arrow.firstElementChild;
        if(!left.querySelector('select')){
          left.className='ex-choose';
          left.innerHTML='<div></div><select id="ex-source" aria-label="Чем заплатить за ингредиент"></select>';
        }
        left.firstElementChild.innerHTML=field(k,amount);
        const select=left.lastElementChild;
        select.replaceChildren(...resources.filter(id=>id!==stall.sells).map(id=>
          new Option(item[id]+' · в запасе '+count(b,id),id)));
        select.value=k;
      }else arrow.firstElementChild.innerHTML=field(k,amount);
      arrow.lastElementChild.innerHTML=field(reward,units);
      const button=row.lastElementChild;
      button.dataset.offer=order.id;
      button.disabled=!!lack;
      row.classList.toggle('ex-complete',order.limited && b.used.includes(order.id));
      const badge=order.limited?'<small>+'+order.xp+' XP</small>':b.discount && order.id.endsWith('-cook')?'<small>Торг −1</small>':'';
      const action=lack || (order.limited?'Выполнить':'Обменять');
      button.innerHTML='<b>'+action+'</b>'+(lack==='Выполнен'||lack==='Лимит'?'':badge);
      button.className=order.limited?'ex-gold':'ex-outline';
      button.setAttribute('aria-label',action+'. Отдать '+item[k]+' ×'+amount+', получить '+item[reward]+' ×'+units+(order.xp?', опыт +'+order.xp:''));
    });
    const empty=!(b.c||b.d||b.i.some(Boolean));
    const text=empty?'Соберите пары в игре, чтобы получить ингредиенты.':
      b.used.length>=limit?'Все четыре заказа выполнены. Новые появятся после победы.':
      'Выберите, что отдать, нажав на продукт со стрелкой. Заказы с XP обновятся после победы.';
    title('reason',text);visible('reason',true);
  }
  function makeDeal(id) {
    if(isOnline || busy || draft || s.pending)return;
    const b=api.market();
    const order=id?offers(b).find(o=>o.id===id):
      stall.key==='manul'?repeat('manul-'+give,give,opposite(give)):null;
    if(!order||orderStatus(order,b)){render();return;}
    const success=api.deal(order)===true;
    const [reward,n]=Object.entries(order.reward)[0];
    message(success?'Получено · '+item[reward]+' ×'+n+(order.xp?'   +'+order.xp+' XP':''):'Не удалось обменять. Проверьте запас.',!success);
    render();
    $('message').scrollIntoView({block:'nearest'});
  }
  function render() {
    if(!dialog.open)return;
    const p=s.pending, offline=s.status==='offline', online=isOnline;
    const b=api.balance(), players=s.players||[];
    const peer=players.find(u=>u.code===target) || players[0];
    const market=api.market();
    const other=online?(p?.player || peer):{avatar:stall.face,name:roster.get(stall.face)};
    if(peer)target=peer.code;
    const outgoing=p && !p.incoming;
    const active=online?p:null;
    const from=active?.give||give, to=active?.get||opposite(from);
    const enough=b[from]>=1;
    portrait($('avatar'),profile.avatar);
    title('name',profile.name);
    title('level',' · Уровень '+market.level);
    dialog.classList.toggle('ex-market',!online&&!draft);
    title('heading',draft?'Профиль игрока':online?'Обмен с игроком':'Зимняя ярмарка');
    for(const id of ['pantry','stalls','offers','sells'])visible(id,!online);
    visible('pair',online || stall.key==='manul');
    visible('commands',online || stall.key==='manul');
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
    if(online && offline)title('enable',$('invite').value.trim()?'Подключиться к игроку':'Включить обмен онлайн');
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
      title('other-detail',online?'Код '+other.code:'');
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
      title('action',busy?'Подтверждаем…':active?'Принять':online?'Предложить обмен':'Обменять');
      const hint=busy?'Дождитесь завершения обмена.':
        outgoing?'При закрытии предложение будет отозвано.':
        !enough?(!(b.d||b.c)?'Соберите ингредиенты в игре и приготовьте угощения на «Кухне».':
          active?'Не хватает угощения для обмена.':'Нажмите на стрелки, чтобы поменять угощения местами.'):
        active?'Игрок предлагает вам обмен.':online?'Обмен пройдёт, когда игрок примет предложение.':'';
      title('reason',hint); visible('reason',!!hint);
      if(!online)drawMarket(market);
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
    makeDeal();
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
    makeStalls();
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
      if(node.dataset.stall && !isOnline && !s.pending){
        stall=stalls.find(shop=>shop.key===node.dataset.stall);
        payment='';
        message();render();
        $('offers').scrollIntoView({block:'nearest'});
        return;
      }
      if(node.dataset.offer){makeDeal(node.dataset.offer);return;}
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
    $('invite').addEventListener('input',()=>{
      title('enable',$('invite').value.trim()?'Подключиться к игроку':'Включить обмен онлайн');
    });
    $('profile').addEventListener('submit',e=>{e.preventDefault();save();});
    $('offers').addEventListener('change',e=>{
      if(e.target.id!=='ex-source'||isOnline||s.pending||draft)return;
      payment=e.target.value;message();render();
    });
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
    stall=stalls[0];payment='';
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
