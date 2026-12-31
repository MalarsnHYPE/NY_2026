'use strict';

const fmt = n => new Intl.NumberFormat('ru-RU').format(n);

const MONTHS_DATA = [
  5706, 4533, 4131, 3112, 3198, 2216,
  5646, 3548, 2350, 1728, 1973, 4455
];

function renderMonths() {
  const names = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  const max = Math.max(...MONTHS_DATA, 1);
  const container = document.getElementById('months');
  if (!container) return;
  container.innerHTML = MONTHS_DATA.map((v, i) => `
    <div class="barrow">
      <span>${names[i]}</span>
      <div class="track"><div class="fill" style="width:${(v / max * 100).toFixed(1)}%"></div></div>
      <span class="barvalue">${fmt(v)}</span>
    </div>
  `).join('');
}

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fillSnowLayer(layer, count) {
  if (!layer) return;
  layer.innerHTML = '';
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const f = document.createElement('i');
    f.className = 'flake';
    f.textContent = Math.random() > .35 ? '✦' : '❄';
    f.style.left = Math.random() * 100 + '%';
    f.style.animationDuration = (6 + Math.random() * 13) + 's';
    f.style.animationDelay = -(Math.random() * 25) + 's';
    f.style.fontSize = (5 + Math.random() * 12) + 'px';
    f.style.opacity = (0.25 + Math.random() * 0.55).toFixed(2);
    frag.appendChild(f);
  }
  layer.appendChild(frag);
}

(function createSnow() {
  if (REDUCED) return;
  fillSnowLayer(document.getElementById('snow'), 180);
})();

function burstSnow(originX, originY) {
  if (REDUCED) return;
  const holder = document.getElementById('snowBurst');
  if (!holder) return;
  const COUNT = 260;
  for (let i = 0; i < COUNT; i++) {
    const s = document.createElement('span');
    s.className = 'burst-flake';
    s.textContent = Math.random() > .4 ? '✦' : '❄';
    const angle = (Math.PI * 2) * (i / COUNT) + Math.random() * .7;
    const dist = 120 + Math.random() * 620;
    s.style.left = originX + 'px';
    s.style.top = originY + 'px';
    s.style.fontSize = (7 + Math.random() * 18) + 'px';
    s.style.setProperty('--bx', (Math.cos(angle) * dist) + 'px');
    s.style.setProperty('--by', (Math.sin(angle) * dist) + 'px');
    s.style.setProperty('--br', (Math.random() * 720 - 360) + 'deg');
    s.style.animationDelay = (Math.random() * 180) + 'ms';
    holder.appendChild(s);
  }
  setTimeout(() => { holder.innerHTML = ''; }, 1500);
}

function launchAvalanche() {
  if (REDUCED) return;
  const holder = document.getElementById('avalanche');
  if (!holder) return;
  holder.innerHTML = '';
  const COUNT = 320;
  for (let i = 0; i < COUNT; i++) {
    const s = document.createElement('span');
    s.className = 'avalanche-flake';
    s.textContent = Math.random() > .35 ? '✦' : '❄';
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = (6 + Math.random() * 18) + 'px';
    s.style.setProperty('--ax', (Math.random() * 180 - 90) + 'px');
    s.style.setProperty('--ar', (Math.random() * 720 - 360) + 'deg');
    const dur = 1.3 + Math.random() * 1.7;
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = (Math.random() * 0.7) + 's';
    holder.appendChild(s);
  }
  setTimeout(() => { holder.innerHTML = ''; }, 3800);
}

/* ============================================================
   Удержание кнопки → шкала → взрыв + лавина → контент
   ============================================================ */

const HOLD_MS = 1400;
const body = document.body;
const holdBtn = document.getElementById('scrollToStats');
const fillEl = holdBtn.querySelector('.hold-button__fill');
const scrollHint = document.getElementById('scrollHint');
const snowLayer = document.getElementById('snow');
const content = document.getElementById('content');

let holding = false;
let startTime = 0;
let rafId = 0;
let unlocked = false;

function startHold(e) {
  if (unlocked) return;
  if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
  holding = true;
  startTime = performance.now();
  holdBtn.classList.add('is-holding');
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
}

function tick(now) {
  if (!holding) return;
  const p = Math.min(1, (now - startTime) / HOLD_MS);
  fillEl.style.width = (p * 100).toFixed(1) + '%';
  if (p >= 1) {
    holding = false;
    finishHold();
    return;
  }
  rafId = requestAnimationFrame(tick);
}

function cancelHold() {
  if (!holding || unlocked) return;
  holding = false;
  cancelAnimationFrame(rafId);
  holdBtn.classList.remove('is-holding');
  fillEl.style.width = '0%';
}

function openContent() {
  body.classList.remove('is-locked');
  content.classList.add('is-open');
}

function finishHold() {
  if (unlocked) return;
  unlocked = true;

  holdBtn.classList.remove('is-holding');
  holdBtn.classList.add('is-done');

  const rect = holdBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  burstSnow(cx, cy);
  launchAvalanche();

  if (scrollHint) scrollHint.style.opacity = '0';

  setTimeout(() => {
    if (snowLayer) snowLayer.classList.add('is-falling');
  }, 150);

  setTimeout(openContent, 1000);

  setTimeout(() => {
    if (snowLayer) {
      snowLayer.classList.remove('is-falling');
      setTimeout(() => {
        if (!REDUCED) fillSnowLayer(snowLayer, 140);
      }, 400);
    }
    const stats = document.getElementById('telegram');
    if (stats) stats.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 1100);
}

holdBtn.addEventListener('pointerdown', startHold);
holdBtn.addEventListener('pointerup', cancelHold);
holdBtn.addEventListener('pointerleave', cancelHold);
holdBtn.addEventListener('pointercancel', cancelHold);
holdBtn.addEventListener('contextmenu', e => e.preventDefault());

/* Письмо */

const openBtn = document.getElementById('openLetter');
const letter = document.getElementById('letter');

openBtn.addEventListener('click', () => {
  letter.classList.add('is-open');
  openBtn.style.display = 'none';
});

renderMonths();