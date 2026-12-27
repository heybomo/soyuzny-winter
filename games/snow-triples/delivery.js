(() => {
  'use strict';

  const card = document.getElementById('delivery');
  const modal = document.getElementById('modal');
  const field = document.querySelector('.arena .frame') || document.getElementById('board');
  const buttons = { d: document.getElementById('showD'), c: document.getElementById('showC'), dd:document.getElementById('infoD'), cc:document.getElementById('infoC') };
  if (!card || !buttons.d || !buttons.c) return;

  const items = {
    d: ['Драники', 'box-d.webp', 'Коробка с драниками'],
    c: ['Тульские пряники', 'box-pryaniki.webp', 'Коробка с тульскими пряниками']
  };
  card.setAttribute('aria-labelledby', 'deliveryName');
  card.innerHTML = `
    <div class="parcel-head">
      <div>
        <span class="parcel-label">
          <svg viewBox="0 0 24 20" aria-hidden="true">
            <path d="M2 5V2h12v13H9m-5 0H2v-3m12-6h5l3 5v4h-1.6m-3.8 0H14m8-4h-5V6M1 8h7m-6 3h3"/>
            <circle cx="6.6" cy="15.3" r="2.3"/><circle cx="18.5" cy="15.3" r="2.3"/>
          </svg>
          Доставка
        </span>
        <strong id="deliveryName"></strong>
      </div>
      <button class="parcel-close" type="button" aria-label="Закрыть карточку доставки">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div class="parcel-photo"></div><div class="parcel-info" id="parcelInfo"></div>`;
  const details = card.querySelector('#parcelInfo');
  card.setAttribute('aria-describedby', 'parcelInfo');
  const title = card.querySelector('#deliveryName');
  const photo = card.querySelector('.parcel-photo');
  const dismiss = card.querySelector('.parcel-close');
  let active = null, pressed = null, tapped = false, restoring = false, leaveTimer;

  // A direct MP4 link is also usable in a new tab or via "copy link".
  const recipes = {
    d: ['recipe-draniki.mp4','0:18','Драники'],
    c: ['recipe-pryaniki.mp4','0:35','Пряники с повидлом']
  };
  const root = location.protocol==='file:' ? 'https://heybomo.github.io/soyuzny-winter/games/snow-triples/' : './';
  const recipe = document.createElement('a');
  recipe.className='parcel-recipe';
  recipe.setAttribute('aria-haspopup','dialog');
  recipe.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L20 12 7 20Z" fill="currentColor"/></svg>Смотреть рецепт <span></span>';
  card.append(recipe);
  const player=document.createElement('dialog');
  player.id='recipe-player';
  player.setAttribute('aria-labelledby','recipe-title');
  player.innerHTML='<div class="recipe-bar"><h2 id="recipe-title"></h2><button class="recipe-close" type="button" aria-label="Закрыть видео"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
    '<video controls playsinline preload="none"></video><div class="recipe-bottom"><span role="status"></span><a target="_blank" rel="noopener noreferrer">Открыть видео отдельно ↗</a></div>';
  document.body.append(player);
  const film=player.querySelector('video'), note=player.querySelector('[role=status]');
  let opener=null;
  function endVideo(){
    if(!opener)return;
    const origin=opener;
    opener=null;
    film.pause();film.removeAttribute('src');film.load();
    restoring=true;
    if(player.open)player.close();
    if(origin.isConnected&&origin.offsetWidth)origin.focus({preventScroll:true});
    restoring=false;
    document.dispatchEvent(new CustomEvent('recipeplaying',{detail:false}));
  }
  recipe.onclick=e=>{
    if(!active||!player.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    opener=active;
    const [,duration,name]=recipes[card.dataset.dish];
    const url=recipe.href;
    close();
    player.querySelector('h2').textContent=name;
    player.querySelector('a').href=url;
    note.textContent='Видеорецепт · '+duration;
    film.setAttribute('aria-label','Видеорецепт «'+name+'»');
    player.showModal();
    document.dispatchEvent(new CustomEvent('recipeplaying',{detail:true}));
    film.src=url;
    film.play().catch(err=>{
      if(player.open && err.name==='NotAllowedError')note.textContent='Нажмите ▶ на видео'
    })
  };
  film.onerror=()=>{if(player.open&&film.hasAttribute('src'))note.textContent='Не удалось загрузить видео'};
  player.querySelector('.recipe-close').onclick=endVideo;
  player.oncancel=e=>{e.preventDefault();endVideo()};
  player.onclose=endVideo;
  player.onclick=e=>{if(e.target===player)endVideo()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&player.open)film.pause()});


  function close() {
    clearTimeout(leaveTimer);
    if (!active) return;
    const origin = active;
    active = null;
    tapped = false;
    origin.setAttribute('aria-expanded', 'false');
    card.hidden = true;
    if(card.parentElement===modal)document.body.append(card);
  }

  function dismissCard() {
    const origin = active;
    const returnFocus = card.contains(document.activeElement);
    close();
    if (returnFocus && origin && origin.isConnected && (!modal?.open || modal.contains(origin))) {
      restoring = true;
      origin.focus({ preventScroll: true });
      restoring = false;
    }
  }

  function place() {
    if (!active) return;
    if(!active.isConnected||!active.offsetWidth){close();return}
    const anchor = active.getBoundingClientRect();
    const viewport = window.visualViewport;
    const margin = 10, gap = 9;
    const left = (viewport?.offsetLeft || 0) + margin;
    const top = (viewport?.offsetTop || 0) + margin;
    const right = left + (viewport?.width || innerWidth) - 2 * margin;
    const bottom = top + (viewport?.height || innerHeight) - 2 * margin;
    if (anchor.bottom < top || anchor.top > bottom || anchor.right < left || anchor.left > right) {
      close();
      return;
    }
    // Keep the centre of the playing field clear on wider screens.
    const atLeft = card.dataset.dish === 'd';
    const board = modal?.contains(active) ? modal.getBoundingClientRect() : field?.offsetWidth ? field.getBoundingClientRect() : anchor;
    const edge = atLeft ? Math.min(board.left, anchor.left) : Math.max(board.right, anchor.right);
    const beside = (atLeft ? edge - left : right - edge) - gap;
    const below = bottom - anchor.bottom - gap;
    const above = anchor.top - top - gap;
    const side = beside >= 254 || (beside >= 188 && Math.max(below, above) < 326);
    const width = Math.min(342, right - left, side ? beside : Infinity);
    const height = side ? bottom - top : Math.max(below, above);
    card.style.width = Math.floor(Math.min(width, Math.max(230, height - 42))) + 'px';
    card.classList.toggle('compact',height < 350);
    photo.style.height = '0px';
    const available = Math.floor(height)-card.offsetHeight-2;
    photo.style.height = Math.min(photo.clientWidth, Math.max(64,available))+'px';
    const w = card.offsetWidth, h = card.offsetHeight;
    const x = side ? (atLeft ? edge - gap - w : edge + gap)
                   : (anchor.left + anchor.right - w) / 2;
    const y = side ? (anchor.top + anchor.bottom) / 2 - h * .33
                   : (below >= h || below >= above ? anchor.bottom + gap : anchor.top - gap - h);
    card.style.left = Math.round(Math.max(left, Math.min(right - w, x))) + 'px';
    card.style.top = Math.round(Math.max(top, Math.min(bottom - h, y))) + 'px';
  }

  function show(key, trigger=buttons[key]) {
    key=key[0];
    if (!trigger || player.open || (modal?.open && !modal.contains(trigger)) || trigger.disabled) return;
    clearTimeout(leaveTimer);
    if (active === trigger) return;
    close();
    // A native modal makes everything outside it inert, including a fixed aside.
    if(modal?.contains(trigger))modal.append(card);
    active = trigger;
    recipe.href=root+recipes[key][0];
    recipe.querySelector('span').textContent=recipes[key][1];
    recipe.setAttribute('aria-label','Смотреть рецепт «'+recipes[key][2]+'»');
    const [name, url, alt] = items[key];
    const img = new Image();
    img.alt = alt;
    img.draggable = false;
    img.src = url;
    photo.replaceChildren(img);
    title.textContent = name;
    details.textContent = key === 'd'
      ? 'Драники — румяные оладьи из тёртого картофеля. Их приносят зубр, заяц, аист и лиса.'
      : 'Тульские пряники — медовая выпечка с яблочной начинкой и белой глазурью. Их приносят медведь, снежный барс, манул и амурский тигр.';
    card.dataset.dish = key;
    trigger.setAttribute('aria-expanded', 'true');
    card.hidden = false;
    place();
  }

  function leave(e) {
    if (e.pointerType === 'touch' || !active || tapped) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(close, modal?.contains(active) ? 450 : 260);
  }

  function outside(e) {
    if (active && !card.contains(e.target) && !active.contains(e.target)) close();
  }

  function bind(key,button) {
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'delivery');
    button.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch' && !e.buttons) show(key,button);
    });
    button.addEventListener('pointerleave', leave);
    button.addEventListener('pointerdown', () => { pressed = button; });
    button.addEventListener('focus', () => {
      if (!restoring && pressed !== button) show(key,button);
    });
    button.addEventListener('click', () => {
      if (active === button && tapped) close();
      else {
        show(key,button);
        tapped = active === button;
      }
    });
  }
  for(const [key,button] of Object.entries(buttons))bind(key,button);
  function bindRewards(panel){
    for(const button of panel.querySelectorAll('.payout button[data-dish]'))bind(button.dataset.dish,button);
  }
  card.addEventListener('pointerenter', () => clearTimeout(leaveTimer));
  card.addEventListener('pointerleave', leave);
  card.addEventListener('focusin', () => clearTimeout(leaveTimer));
  dismiss.addEventListener('click', dismissCard);
  window.addEventListener('pointerup', () => { pressed = null; }, true);
  window.addEventListener('pointercancel', () => { pressed = null; }, true);
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('click', outside, true);
  document.addEventListener('focusin', outside, true);
  window.addEventListener('keydown', e => {
    if (!active) return;
    if(e.key==='Tab'&&!e.shiftKey&&active===e.target){
      e.preventDefault();recipe.focus({preventScroll:true});return
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      dismissCard();
    } else if (/^[1-5]$/.test(e.key) || e.code === 'KeyP' || e.target.closest?.('#board')) {
      close();
    }
  }, true);
  if (modal) new MutationObserver(() => {
    if(active && modal.open!==modal.contains(active))close();
  }).observe(modal, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('blur', close);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', place, { passive: true });
  window.visualViewport?.addEventListener('resize', place);
  window.visualViewport?.addEventListener('scroll', place);
  modal?.querySelector('.modalContent')?.addEventListener('scroll',place,{passive:true});
  window.Delivery = Object.freeze({ show, close, bindRewards });
})();
