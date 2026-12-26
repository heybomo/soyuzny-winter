// Private 1:1 demo trades. The UI owns both the wallet and the consent buttons.
// init({ balance: () => ({d,c}), swap(give,get,id,player) => boolean, change(state) {} })
// swap is synchronous and must check the wallet and apply both changes together.
// Do not spend or reset the wallet elsewhere while pending.phase === 'confirming'.
// No wallet data in profiles, no public directory and no connection before start().
(() => {
  'use strict';
  const PREFIX = 'soyuz-food-v1-';
  const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODE = /^[A-HJ-NP-Z2-9]{8}$/;
  const ID = /^[A-HJ-NP-Z2-9]{16}$/;
  const links = new Map();
  const localOnly = 'Сервис связи недоступен. Можно играть с ботом или во второй вкладке этого браузера.';
  const unknown = 'Связь прервалась при подтверждении. Сверьте балансы перед повторным обменом.';
  const insufficient = 'Для обмена не хватает угощения.';
  const reasons = {
    busy:'Игрок уже участвует в обмене.', no:'Игрок отклонил обмен.',
    cancel:'Игрок отозвал предложение.', funds:'У игрока не хватает угощения.',
    expired:'Время на обмен истекло.', failed:'Не удалось подтвердить обмен. Сверьте балансы.'
  };
  let opts, code = '', status = 'offline', me, peer = null, inbox, heartbeat, signalTimer;
  let message = '', error = false, internet = false, pending = null;
  function random(n) {
    return Array.from(crypto.getRandomValues(new Uint8Array(n)), v => CHARS[v % 32]).join('');
  }
  function parse(input) {
    let str = String(input || '').trim();
    if (str.includes('#')) str = new URLSearchParams(str.split('#')[1]).get('trade') || '';
    str = str.toUpperCase().replace(/[\s-]/g, '');
    return CODE.test(str) ? str : '';
  }
  function clean(p) {
    const name = typeof p?.name === 'string' ? p.name.slice(0, 100)
      .replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').replace(/ +/g, ' ').trim() : '';
    return {name:Array.from(name).slice(0, 22).join('') || 'Игрок',
      avatar:Number.isInteger(p?.avatar) && p.avatar >= 0 && p.avatar < 32 ? p.avatar : 0};
  }
  const player = l => ({code:l.code, ...l.profile});
  function state() {
    const t = pending;
    return {status, code, internet, message, error,
      link:code && /^https?:$/.test(location.protocol) ? location.href.split(/[?#]/)[0] + '#trade=' + code : '',
      players:[...links.values()].filter(l => l.profile).map(player),
      pending:t ? {id:t.id, player:{...t.player}, give:t.give, get:t.get,
        incoming:t.incoming, phase:t.stage === 'waiting' ? 'waiting' : 'confirming'} : null};
  }
  function emit(msg = message, bad = error) {
    message = msg; error = bad;
    opts?.change?.(state());
    return !bad;
  }
  const fail = msg => emit(msg, true);
  const say = msg => emit(msg, false);
  const live = l => links.get(l.code) === l;
  const rich = item => {
    try {const n = opts.balance()[item]; return Number.isSafeInteger(n) && n > 0;}
    catch {return false;}
  };
  function apply(t) {
    if (!rich(t.give)) return false;
    try {return opts.swap(t.give, t.get, t.id, {...t.player}) === true;}
    catch {return false;}
  }
  function clearTrade() {
    clearTimeout(pending?.timer);
    pending = null;
  }
  function risky() {
    return pending?.stage === 'commit' || pending?.stage === 'done';
  }
  function finish(msg, bad = false) {
    clearTrade();
    return emit(msg, bad);
  }
  function close(l, msg = 'Игрок отключился.', quiet = false) {
    if (!live(l)) return;
    links.delete(l.code);
    clearTimeout(l.timer);
    try {l.conn?.close();} catch {}
    if (quiet) return;
    if (pending?.link === l) {
      finish(risky() ? unknown : 'Связь с игроком потеряна. Обмен отменён.', true);
    } else if (pending) emit();
    else emit(msg, !l.profile);
  }
  function send(l, packet) {
    if (!live(l)) return false;
    try {
      if (l.local) l.conn.postMessage({from:code, token:l.token, packet});
      else if (l.conn?.open) {
        const result = l.conn.send(packet);
        result?.catch?.(() => close(l));
      } else throw Error();
      return true;
    } catch {close(l, 'Не удалось отправить данные.'); return false;}
  }
  function reject(l, id, reason) {
    return send(l, {type:'reject', id, reason});
  }
  function arm(t, stage) {
    clearTimeout(t.timer);
    pending = t;
    t.stage = stage;
    t.timer = setTimeout(() => {
      if (pending !== t) return;
      if (risky()) {close(t.link); return;}
      if (reject(t.link, t.id, 'expired')) finish(reasons.expired, true);
    }, stage === 'waiting' ? 90000 : 16000);
  }
  function trade(l, id, give, incoming) {
    return {link:l, id, give, get:give === 'd' ? 'c' : 'd', player:player(l), incoming};
  }
  function offer(target, give) {
    const l = links.get(parse(target));
    if (pending) return fail('Сначала завершите текущий обмен.');
    if (!l?.profile) return fail('Сначала подключитесь к игроку.');
    if (give !== 'd' && give !== 'c') return fail('Выберите угощение.');
    if (!rich(give)) return fail(insufficient);
    const t = trade(l, random(16), give, false);
    arm(t, 'waiting');
    return send(l, {type:'offer', id:t.id, give}) && say('Предложение отправлено. Ждём ответа.');
  }
  function accept(id = pending?.id) {
    const t = pending;
    if (!t?.incoming || t.id !== id || t.stage !== 'waiting') return false;
    if (!rich(t.give)) {
      if (reject(t.link, t.id, 'funds')) finish(insufficient, true);
      return false;
    }
    arm(t, 'ready');
    return send(t.link, {type:'ready', id:t.id}) && say('Подтверждаем обмен…');
  }
  function decline(id = pending?.id) {
    const t = pending;
    if (!t || t.id !== id || t.stage !== 'waiting') return false;
    return reject(t.link, t.id, t.incoming ? 'no' : 'cancel') &&
      finish(t.incoming ? 'Обмен отклонён.' : 'Предложение отозвано.');
  }

  // Only a matching transaction on its original channel can reach the wallet.
  // Offer → consent → commit → receipt → acknowledgement. A lost final packet
  // is ambiguous without a trusted ledger. Never retry a debit automatically.
  function receive(l, p) {
    if (!live(l) || !p || typeof p !== 'object') return;
    l.seen = Date.now();
    if (p.type === 'bye') {close(l); return;}
    if (p.type === 'hello') {
      const joining = !l.profile;
      l.profile = clean(p);
      if (l.local) status = 'online';
      clearTimeout(l.timer);
      if (joining && !pending) say('Игрок на связи. Можно предложить обмен.');
      else emit();
      return;
    }
    if (!l.profile || typeof p.id !== 'string' || !ID.test(p.id)) return;
    const t = pending;
    if (p.type === 'offer') {
      if (p.give !== 'd' && p.give !== 'c' || l.offers.has(p.id)) return;
      if (l.offers.size >= 1000) {close(l); return;}
      l.offers.add(p.id);
      if (t) {if (t.id !== p.id) reject(l, p.id, 'busy'); return;}
      const next = trade(l, p.id, p.give === 'd' ? 'c' : 'd', true);
      if (!rich(next.give)) {
        if (reject(l, next.id, 'funds')) fail(insufficient);
        return;
      }
      arm(next, 'waiting');
      say('Вам предложили обмен.');
      return;
    }
    if (!t || t.link !== l || t.id !== p.id) return;
    if (p.type === 'reject' && typeof p.reason === 'string') {
      if (t.stage === 'done') finish(unknown, true);
      else finish(Object.prototype.hasOwnProperty.call(reasons, p.reason)
        ? reasons[p.reason] : 'Обмен отменён.', true);
    } else if (p.type === 'ready' && !t.incoming && t.stage === 'waiting') {
      if (!rich(t.give)) {
        if (reject(l, t.id, 'funds')) finish(insufficient, true);
        return;
      }
      arm(t, 'commit');
      if (send(l, {type:'commit', id:t.id})) say('Подтверждаем обмен…');
    } else if (p.type === 'commit' && t.incoming && t.stage === 'ready') {
      arm(t, 'done');
      if (!apply(t)) {
        if (reject(l, t.id, 'funds')) finish(insufficient, true);
        return;
      }
      if (send(l, {type:'done', id:t.id})) emit();
    } else if (p.type === 'done' && !t.incoming && t.stage === 'commit') {
      arm(t, 'done');
      if (!apply(t)) {
        if (reject(l, t.id, 'failed')) finish(reasons.failed, true);
        return;
      }
      if (send(l, {type:'ack', id:t.id})) finish('Обмен состоялся!');
    } else if (p.type === 'ack' && t.incoming && t.stage === 'done') {
      finish('Обмен состоялся!');
    }
  }

  function session(target, outgoing) {
    const l = {code:target, outgoing, seen:Date.now(), offers:new Set()};
    links.set(target, l);
    return l;
  }
  function hello(l) {send(l, {type:'hello', ...me});}
  function profile(p) {
    me = clean(p);
    for (const l of links.values()) if (l.profile) hello(l);
    return true;
  }
  function timeout(l) {
    clearTimeout(l.timer);
    l.timer = setTimeout(() => close(l, 'Игрок не ответил. Проверьте код и подключение.'), 15000);
  }
  function attach(l, conn) {
    if (!conn) {close(l, 'Не удалось связаться с игроком.'); return;}
    l.conn = conn;
    l.local = false;
    timeout(l);
    conn.on('data', data => receive(l, data));
    conn.on('close', () => close(l, 'Игрок отключился.'));
    conn.on('error', () => close(l, 'Не удалось установить прямую связь.'));
    conn.on('open', () => hello(l));
    if (conn.open) hello(l);
  }
  function incoming(conn) {
    const target = conn.peer.slice(PREFIX.length);
    const prev = links.get(target);
    if (conn.label !== PREFIX || !conn.peer.startsWith(PREFIX) || !CODE.test(target) ||
        target === code || (prev ? prev.profile || !prev.outgoing || code < target : links.size >= 8)) {
      conn.close();
      return;
    }
    if (prev) close(prev, '', true);
    attach(session(target, false), conn);
  }
  function dial(l) {
    if (!live(l) || l.profile) return;
    if (l.local) {l.conn.close(); l.local = false; l.conn = null;}
    if (!internet) {
      if (peer && !peer.destroyed && !peer.disconnected) {
        l.timer = setTimeout(() => dial(l), 350);
        return;
      }
      close(l, localOnly);
      return;
    }
    try {attach(l, peer.connect(PREFIX + l.code, {label:PREFIX, reliable:true, serialization:'json'}));}
    catch {close(l, 'Не удалось связаться с игроком.');}
  }

  // A local mailbox has a per-code address; no tab advertises itself globally.
  function local(l, token) {
    l.conn = new BroadcastChannel(PREFIX + l.code);
    l.local = true;
    l.token = token;
  }
  function mail({data}) {
    if (!data || typeof data.from !== 'string' || typeof data.token !== 'string' ||
        !CODE.test(data.from) || !ID.test(data.token) || data.from === code) return;
    const {from, token, packet} = data;
    let l = links.get(from);
    if (packet?.type === 'knock') {
      if (l ? l.profile || !l.outgoing || code < from : links.size >= 8) return;
      if (l) close(l, '', true);
      l = session(from, false);
      try {local(l, token);} catch {close(l); return;}
      timeout(l);
      hello(l);
    } else if (l?.local && l.token === token) {
      const reply = !l.profile && packet?.type === 'hello' && l.outgoing;
      if (reply) hello(l);
      receive(l, packet);
    }
  }
  function connect(input) {
    const target = parse(input);
    if (!code) return fail('Сначала включите обмен.');
    if (!target) return fail('Введите код из 8 знаков или ссылку на игру.');
    if (target === code) return fail('Это ваш код. Введите код другого игрока.');
    if (links.has(target)) return say(links.get(target).profile ? 'Игрок уже на связи.' : 'Ищем игрока…');
    if (links.size >= 8) return fail('Можно подключить до восьми игроков.');
    const l = session(target, true);
    say('Ищем игрока…');
    if (inbox) {
      try {
        local(l, random(16));
        if (!send(l, {type:'knock'})) return false;
        l.timer = setTimeout(() => dial(l), internet ? 450 : 1200);
        return true;
      } catch {}
    }
    dial(l);
    return live(l);
  }
  function stop() {
    const warning = risky();
    clearInterval(heartbeat);
    clearTimeout(signalTimer);
    clearTrade();
    for (const l of [...links.values()]) {
      if (l.profile) send(l, {type:'bye'});
      close(l, '', true);
    }
    inbox?.close();
    inbox = null;
    const old = peer;
    peer = null;
    old?.destroy();
    status = 'offline'; code = ''; internet = false;
    return warning ? fail(unknown) : say('Обмен с игроками выключен.');
  }
  function unavailable(p) {
    if (peer !== p) return;
    clearTimeout(signalTimer);
    const warning = risky() && !pending.link.local;
    internet = false;
    peer = null;
    p?.destroy();
    if (!inbox) {
      stop();
      return fail(warning ? unknown : 'Сервис связи недоступен. Попробуйте позже или обменяйтесь с ботом.');
    }
    status = 'online';
    if (warning) fail(unknown);
    else if (!pending && ![...links.values()].some(l => l.profile)) fail(localOnly);
    else emit();
  }
  function start(p, invite = '') {
    if (!opts) return false;
    if (code) return invite ? connect(invite) : true;
    if (invite && !parse(invite)) return fail('Проверьте код или ссылку.');
    me = clean(p);
    code = random(8);
    status = 'connecting';
    try {
      inbox = new BroadcastChannel(PREFIX + code);
      inbox.onmessage = mail;
    } catch {inbox = null;}
    heartbeat = setInterval(() => {
      for (const l of links.values()) if (l.profile) {
        if (Date.now() - l.seen > 90000) close(l);
        else send(l, {type:'ping'});
      }
    }, 14000);
    say('Подключаемся…');
    let current = null;
    try {
      if (navigator.onLine === false || !window.Peer) throw Error();
      current = peer = new window.Peer(PREFIX + code, {secure:true, debug:0});
      signalTimer = setTimeout(() => unavailable(current), 9000);
      current.on('open', () => {
        if (peer !== current) return;
        clearTimeout(signalTimer);
        internet = true;
        status = 'online';
        if (!links.size) say('Передайте другу код или ссылку.');
        else emit();
      });
      current.on('connection', c => peer === current ? incoming(c) : c.close());
      current.on('call', c => c.close());
      current.on('disconnected', () => unavailable(current));
      current.on('close', () => unavailable(current));
      current.on('error', e => {
        if (peer !== current) return;
        if (e.type === 'peer-unavailable' || e.type === 'webrtc') {
          for (const l of links.values()) if (!l.local && !l.profile && l.outgoing &&
              (e.message || '').includes(PREFIX + l.code)) close(l, 'Игрок не найден. Проверьте код.');
        } else unavailable(current);
      });
    } catch {unavailable(current);}
    if (invite && code) return connect(invite);
    return !!code;
  }
  function init(config) {
    if (code) stop();
    opts = config;
    emit('', false);
    return state();
  }
  window.addEventListener('pagehide', () => {if (code) stop();});
  window.TradeNet = Object.freeze({init, start, connect, stop, parse, profile, offer, accept, decline, state});
})();
