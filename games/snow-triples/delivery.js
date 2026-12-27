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

  function close() {
    clearTimeout(leaveTimer);
    if (!active) return;
    const origin = active;
    active = null;
    tapped = false;
    origin.setAttribute('aria-expanded', 'false');
    card.hidden = true;
  }

  function dismissCard() {
    const origin = active;
    const returnFocus = card.contains(document.activeElement);
    close();
    if (returnFocus && origin && !modal?.open) {
      restoring = true;
      origin.focus({ preventScroll: true });
      restoring = false;
    }
  }

  function place() {
    if (!active) return;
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
    const atLeft = active === buttons.d || active === buttons.dd;
    const board = field?.offsetWidth ? field.getBoundingClientRect() : anchor;
    const edge = atLeft ? Math.min(board.left, anchor.left) : Math.max(board.right, anchor.right);
    const beside = (atLeft ? edge - left : right - edge) - gap;
    const below = bottom - anchor.bottom - gap;
    const above = anchor.top - top - gap;
    const side = beside >= 296 || (beside >= 216 && Math.max(below, above) < 326);
    const width = Math.min(342, right - left, side ? beside : Infinity);
    const height = side ? bottom - top : Math.max(below, above);
    card.style.width = Math.floor(Math.min(width, Math.max(230, height - 42))) + 'px';
    const header = card.querySelector('.parcel-head').offsetHeight;
    const available = Math.max(44, Math.floor(height) - header - details.offsetHeight - 24);
    photo.style.height = Math.min(photo.clientWidth, available) + 'px';
    const w = card.offsetWidth, h = card.offsetHeight;
    const x = side ? (atLeft ? edge - gap - w : edge + gap)
                   : (anchor.left + anchor.right - w) / 2;
    const y = side ? (anchor.top + anchor.bottom) / 2 - h * .33
                   : (below >= h || below >= above ? anchor.bottom + gap : anchor.top - gap - h);
    card.style.left = Math.round(Math.max(left, Math.min(right - w, x))) + 'px';
    card.style.top = Math.round(Math.max(top, Math.min(bottom - h, y))) + 'px';
  }

  function show(key) {
    const trigger = buttons[key];key=key[0];
    if (!trigger || modal?.open || trigger.disabled) return;
    clearTimeout(leaveTimer);
    if (active === trigger) return;
    close();
    active = trigger;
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
    if (e.pointerType === 'touch' || !active) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(close, 240);
  }

  function outside(e) {
    if (active && !card.contains(e.target) && !active.contains(e.target)) close();
  }

  for (const [key, button] of Object.entries(buttons)) {
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'delivery');
    button.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch' && !e.buttons) show(key);
    });
    button.addEventListener('pointerleave', leave);
    button.addEventListener('pointerdown', () => { pressed = button; });
    button.addEventListener('focus', () => {
      if (!restoring && pressed !== button) show(key);
    });
    button.addEventListener('click', () => {
      if (active === button && tapped) close();
      else {
        show(key);
        tapped = active === button;
      }
    });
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
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      dismissCard();
    } else if (/^[1-5]$/.test(e.key) || e.code === 'KeyP' || e.target.closest?.('#board')) {
      close();
    }
  }, true);
  if (modal) new MutationObserver(() => {
    if (modal.open) close();
  }).observe(modal, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('blur', close);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', place, { passive: true });
  window.visualViewport?.addEventListener('resize', place);
  window.visualViewport?.addEventListener('scroll', place);
  window.Delivery = Object.freeze({ show, close });
})();
