// ЧистоМобиль: анимации, навигация и калькулятор
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.classList.contains('cascade-item')) setTimeout(() => entry.target.classList.remove('cascade-item'), 1500);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
// Safety: mark anything already in viewport (e.g. after restore / fast load)
requestAnimationFrame(() => {
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
      el.classList.add('visible');
      revealObserver.unobserve(el);
    }
  });
});

const aura = document.querySelector('.cursor-aura');
if (aura) window.addEventListener('pointermove', (e) => {
  aura.style.left = e.clientX + 'px';
  aura.style.top = e.clientY + 'px';
}, { passive: true });

const progress = document.getElementById('progress');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
}, { passive: true });

const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.classList.toggle('active', open);
  burger.setAttribute('aria-expanded', open);
});
const closeNav = () => { nav.classList.remove('open'); burger.classList.remove('active'); burger.setAttribute('aria-expanded', 'false'); };
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); burger.focus(); } });
document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target) && !burger.contains(e.target)) closeNav(); });

// Впиши ник Telegram студии без @ (например 'chistomobil_rnd') — тогда заявка откроется сразу в личке.
const TG_USERNAME = '';

// Расчёт стоимости по актуальному прайсу: седан или кроссовер / внедорожник.
let vehicleType = 'sedan';
let vehicleName = 'Седан';
const vehicleButtons = document.querySelectorAll('.vehicle-option');
const serviceInputs = document.querySelectorAll('.check-option input');
const selectedList = document.getElementById('selectedList');
const totalPrice = document.getElementById('totalPrice');
const summaryCar = document.getElementById('summaryCar');
const feedback = document.getElementById('calcFeedback');

const rubles = value => Math.round(value).toLocaleString('ru-RU') + ' ₽';

function priceFor(input, subtotal = 0) {
  if (input.dataset.trip === 'true' && subtotal >= 3000) return 0;
  return Number(input.dataset[vehicleType] || 0);
}

function updateCalculator() {
  const selected = [...serviceInputs].filter(input => input.checked);
  const baseTotal = selected.filter(input => input.dataset.trip !== 'true').reduce((sum, input) => sum + priceFor(input), 0);
  const total = selected.reduce((sum, input) => sum + priceFor(input, baseTotal), 0);
  summaryCar.innerHTML = `${vehicleType === 'suv' ? '🚙' : '🚗'} <span>${vehicleName}</span>`;
  totalPrice.textContent = rubles(total);
  vehicleButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === vehicleType)));

  if (!selected.length) {
    selectedList.innerHTML = '<p class="empty-state">Пока ничего не выбрано.<br>Добавь услуги слева 👈</p>';
  } else {
    selectedList.innerHTML = selected.map(input => {
      const prefix = input.dataset.from === 'от' ? 'от ' : '';
      const value = priceFor(input, baseTotal);
      const amount = input.dataset.trip === 'true' && value === 0 ? 'БЕСПЛАТНО' : `${prefix}${rubles(value)}`;
      return `<div class="selected-item"><span>${input.dataset.label}</span><span>${amount}</span></div>`;
    }).join('');
  }
  feedback.textContent = '';
}

vehicleButtons.forEach(button => {
  button.addEventListener('click', () => {
    vehicleButtons.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    vehicleType = button.dataset.type;
    vehicleName = button.dataset.name;
    updateCalculator();
  });
});
serviceInputs.forEach(input => input.addEventListener('change', updateCalculator));

const $ = s => document.querySelector(s);
const nameIn = $('#custName'), phoneIn = $('#custPhone'), timeIn = $('#custTime');
const store = { get() { try { return JSON.parse(localStorage.getItem('cm-calc') || 'null'); } catch (e) { return null; } },
                set(v) { try { localStorage.setItem('cm-calc', JSON.stringify(v)); } catch (e) {} } };
const saveState = () => store.set({ v: vehicleType, s: [...serviceInputs].filter(i => i.checked).map(i => i.dataset.label), n: nameIn.value, p: phoneIn.value, t: timeIn.value });

function buildMessage() {
  const selected = [...serviceInputs].filter(input => input.checked);
  const baseTotal = selected.filter(input => input.dataset.trip !== 'true').reduce((sum, input) => sum + priceFor(input), 0);
  const list = selected.map(input => {
    const prefix = input.dataset.from === 'от' ? 'от ' : '';
    const value = priceFor(input, baseTotal);
    return `• ${input.dataset.label} — ${input.dataset.trip === 'true' && value === 0 ? 'бесплатно' : prefix + rubles(value)}`;
  }).join('\n');
  const who = [nameIn.value.trim() && `Имя: ${nameIn.value.trim()}`, phoneIn.value.trim() && `Телефон: ${phoneIn.value.trim()}`, timeIn.value.trim() && `Удобное время: ${timeIn.value.trim()}`].filter(Boolean).join('\n');
  return `Здравствуйте! Хочу записаться в ЧистоМобиль.\nАвтомобиль: ${vehicleName}.\nУслуги:\n${list}\nМинимальная предварительная стоимость: ${totalPrice.textContent}.\n${who ? who + '\n' : ''}Подскажите, пожалуйста, свободное время и итоговую стоимость.`;
}
function validate() {
  if (![...serviceInputs].some(i => i.checked)) { feedback.textContent = 'Сначала выбери хотя бы одну услугу 🙂'; return false; }
  if ((nameIn.value.trim() || phoneIn.value.trim()) && !$('#custConsent').checked) { feedback.textContent = 'Отметь согласие на обработку персональных данных.'; $('#custConsent').focus(); return false; }
  const digits = phoneIn.value.replace(/\D/g, '');
  if (phoneIn.value && digits.length < 11) { feedback.textContent = 'Проверь номер телефона: нужно 11 цифр.'; phoneIn.focus(); return false; }
  return true;
}
phoneIn.addEventListener('input', () => {
  let d = phoneIn.value.replace(/\D/g, '');
  if (d[0] === '8') d = '7' + d.slice(1); if (d && d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
  const p = [ '+7', d.slice(1, 4) && ' (' + d.slice(1, 4), d.length > 4 ? ') ' + d.slice(4, 7) : '', d.length > 7 ? '-' + d.slice(7, 9) : '', d.length > 9 ? '-' + d.slice(9, 11) : '' ];
  phoneIn.value = d ? p.join('') : '';
});
$('#sendRequest').addEventListener('click', () => {
  if (!validate()) return;
  const msg = encodeURIComponent(buildMessage());
  const link = TG_USERNAME ? `https://t.me/${TG_USERNAME}?text=${msg}` : `https://t.me/share/url?url=%20&text=${msg}`;
  window.open(link, '_blank', 'noopener,noreferrer');
  feedback.textContent = TG_USERNAME ? 'Открылся Telegram с готовым текстом — осталось отправить.' : 'Открылся Telegram с готовым текстом. Выбери чат студии и отправь.';
});
$('#copyRequest').addEventListener('click', async () => {
  if (!validate()) return;
  const text = buildMessage();
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  feedback.textContent = 'Заявка скопирована — вставь её в любой мессенджер ✓';
});
$('#resetCalc').addEventListener('click', () => {
  serviceInputs.forEach(i => { i.checked = false; });
  updateCalculator(); saveState(); feedback.textContent = 'Расчёт очищен.';
});
$('#shareCalc').addEventListener('click', async () => {
  const idx = [...serviceInputs].map((i, n) => i.checked ? n : -1).filter(n => n >= 0).join('.');
  const url = `${location.origin}${location.pathname}?v=${vehicleType}&s=${idx}#calculator`;
  try { await navigator.clipboard.writeText(url); feedback.textContent = 'Ссылка на расчёт скопирована ✓'; } catch (e) { feedback.textContent = url; }
});
$('.calculator').addEventListener('input', saveState);
$('.calculator').addEventListener('click', () => setTimeout(saveState));
(() => { // восстановление прошлого расчёта
  const st = store.get(); if (!st) return;
  if (st.v === 'suv') document.querySelector('.vehicle-option[data-type="suv"]').click();
  serviceInputs.forEach(i => { i.checked = (st.s || []).includes(i.dataset.label); });
  nameIn.value = st.n || ''; phoneIn.value = st.p || ''; timeIn.value = st.t || '';
})();
(() => { // расчёт из ссылки ?v=suv&s=1.4.7
  const q = new URLSearchParams(location.search); if (!q.has('s')) return;
  if (q.get('v') === 'suv') document.querySelector('.vehicle-option[data-type="suv"]').click();
  const set = new Set(q.get('s').split('.').map(Number));
  serviceInputs.forEach((i, n) => { i.checked = set.has(n); }); updateCalculator();
})();

updateCalculator();

// Магнитная кнопка на десктопе
document.querySelectorAll('.magnetic').forEach(button => {
  button.addEventListener('pointermove', e => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const r = button.getBoundingClientRect();
    button.style.transform = `translate(${(e.clientX-r.left-r.width/2)*.08}px, ${(e.clientY-r.top-r.height/2)*.1}px)`;
  });
  button.addEventListener('pointerleave', () => button.style.transform = '');
});


// Лёгкий 3D-наклон фотографии полировки на устройствах с мышью
const studioPhoto = document.querySelector('[data-tilt]');
if (studioPhoto && window.matchMedia('(hover:hover) and (pointer:fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  studioPhoto.addEventListener('pointermove', (e) => {
    const r = studioPhoto.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    studioPhoto.style.transform = `perspective(900px) rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg)`;
  });
  studioPhoto.addEventListener('pointerleave', () => {
    studioPhoto.style.transform = '';
  });
}

// Лёгкий наклон карточек гаража на устройствах с мышью
if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.car-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(850px) rotateY(${x * 2.8}deg) rotateX(${-y * 2.8}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });
}


// Глобальная динамика: мягкое появление, подсветка указателя и интерактивные карточки.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  // Лёгкая задержка появления элементов внутри сеток создаёт каскадный эффект.
  document.querySelectorAll('.cars-grid').forEach(group => {
    [...group.children].forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${Math.min(index * 75, 450)}ms`);
      item.classList.add('cascade-item');
    });
  });

  // Небольшой интерактивный блик следует за курсором внутри крупных карточек.
  document.querySelectorAll('.car-card, .service-row, .calc-summary, .vehicle-option').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
    }, { passive: true });
  });

  // Активная ссылка навигации подсвечивается в зависимости от видимой секции.
  const navLinks = [...document.querySelectorAll('.nav a')];
  const navSections = navLinks.map(link => link.getAttribute('href').startsWith('#') ? document.querySelector(link.getAttribute('href')) : null).filter(Boolean);
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('current', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  navSections.forEach(section => sectionObserver.observe(section));
}

// AFTER DARK interactions: sticky glass header, cinematic parallax and restrained light trails.
const siteHeader = document.querySelector('.header');
const updateHeader = () => siteHeader && siteHeader.classList.toggle('scrolled', window.scrollY > 35);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const hero = document.querySelector('.hero');
const heroVisual = document.querySelector('.hero-car-image');
const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
if (hero && finePointer && !reduceMotion) {
  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - .5;
    const py = (event.clientY - rect.top) / rect.height - .5;
    hero.style.setProperty('--mouse-x', `${event.clientX}px`);
    hero.style.setProperty('--mouse-y', `${event.clientY}px`);
    if (heroVisual) heroVisual.style.transform = `perspective(1200px) rotateY(${-7 + px * 5}deg) rotateX(${2 - py * 4}deg) translate3d(${px * 8}px,${py * 7}px,0)`;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { if (heroVisual) heroVisual.style.transform = ''; });
}

// Tiny neon glints follow the pointer on desktop; capped to keep animation lightweight.
if (finePointer && !reduceMotion) {
  let lastGlint = 0;
  window.addEventListener('pointermove', (event) => {
    const now = performance.now();
    if (now - lastGlint < 140 || Math.random() > .28) return;
    lastGlint = now;
    const glint = document.createElement('i');
    glint.className = 'pointer-glint';
    glint.style.left = `${event.clientX}px`;
    glint.style.top = `${event.clientY}px`;
    glint.style.setProperty('--glint-size', `${3 + Math.random() * 5}px`);
    document.body.appendChild(glint);
    window.setTimeout(() => glint.remove(), 720);
  }, { passive: true });
}

// Add a subtle spotlight that tracks the cursor across interactive surfaces.
document.querySelectorAll('.car-card, .service-row, .vehicle-option, .location-info, .studio-photo').forEach((surface) => {
  surface.addEventListener('pointermove', (event) => {
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    surface.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  }, { passive: true });
});

// ===== WOW: искры, параллакс, пауза анимаций вне экрана =====
(() => {
  const heroEl = document.querySelector('.hero');
  if (!heroEl) return;
  if (!reduceMotion) {
    const cv = document.createElement('canvas'); cv.id = 'sparks'; heroEl.prepend(cv);
    const ctx = cv.getContext('2d');
    const N = window.innerWidth < 700 ? 14 : 32;
    let W, H, run = true, dots = [];
    const colors = ['200,255,56', '255,93,168', '83,231,255'];
    const mk = (init) => ({ x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: .6 + Math.random() * 1.8,
      v: .15 + Math.random() * .5, d: (Math.random() - .5) * .3, c: colors[(Math.random() * 3) | 0], a: .25 + Math.random() * .6 });
    const size = () => { const r = heroEl.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height; dots = Array.from({ length: N }, () => mk(true)); };
    size(); window.addEventListener('resize', size);
    const draw = () => {
      if (run) {
        ctx.clearRect(0, 0, W, H);
        dots.forEach((p, i) => {
          p.y -= p.v; p.x += p.d;
          if (p.y < -10) dots[i] = mk(false);
          ctx.beginPath(); ctx.fillStyle = `rgba(${p.c},${p.a})`; ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
          ctx.beginPath(); ctx.fillStyle = `rgba(${p.c},${p.a * .18})`; ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
        });
      }
      requestAnimationFrame(draw);
    };
    draw();
    new IntersectionObserver(e => { run = e[0].isIntersecting; }).observe(heroEl);
  }
  // Параллакс одним rAF-обработчиком
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking || reduceMotion) return; ticking = true;
    requestAnimationFrame(() => { heroEl.style.setProperty('--py', Math.min(window.scrollY, 900)); ticking = false; });
  }, { passive: true });
  // Тяжёлые бесконечные анимации стоят на паузе, когда не видны
  const heavy = document.querySelectorAll('.hero,.marquee,.final-cta');
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)));
  heavy.forEach(el => io.observe(el));
  // Призрачные номера секций
  document.querySelectorAll('.section-heading').forEach((el, i) => el.dataset.n = String(i + 1).padStart(2, '0'));
})();


// ===== Функции: пакеты → калькулятор, лайтбокс, плавающие кнопки =====
(() => {
  // 1. Кнопки «Добавить в расчёт» на готовых пакетах
  const pkgInputs = [...serviceInputs].filter(i => i.dataset.label.startsWith('Пакет'));
  document.querySelectorAll('.package-card').forEach((card, i) => {
    const input = pkgInputs[i]; if (!input) return;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pkg-add';
    const sync = () => { btn.classList.toggle('on', input.checked); btn.textContent = input.checked ? '✓ В расчёте' : 'Добавить в расчёт'; };
    btn.addEventListener('click', () => {
      input.checked = !input.checked; input.dispatchEvent(new Event('change', { bubbles: true })); saveState();
      if (input.checked) document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
    });
    input.addEventListener('change', sync); $('#resetCalc').addEventListener('click', sync); sync(); card.appendChild(btn);
  });

  // 2. Лайтбокс для фото гаража
  const cards = [...document.querySelectorAll('.car-card')]; let cur = 0;
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button class="lb-close" aria-label="Закрыть">✕</button><button class="lb-prev" aria-label="Назад">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="Вперёд">›</button>';
  document.body.appendChild(lb);
  const show = i => { cur = (i + cards.length) % cards.length; const c = cards[cur];
    const im = lb.querySelector('img'); im.src = c.querySelector('img').src; im.alt = c.querySelector('img').alt;
    lb.querySelector('figcaption').textContent = c.querySelector('h3').textContent + ' — ' + c.querySelector('p').textContent; };
  let lastFocus = null;
  const open = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  cards.forEach((c, i) => { c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', 'Открыть фото: ' + c.querySelector('h3').textContent); c.style.cursor = 'zoom-in'; c.addEventListener('click', () => open(i)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }); });
  lb.querySelector('.lb-close').onclick = close; lb.querySelector('.lb-prev').onclick = () => show(cur - 1); lb.querySelector('.lb-next').onclick = () => show(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  let sx = 0; lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });

  // 3. Кнопка «наверх» и плавающая плашка с суммой (мобильные)
  const top = document.createElement('button'); top.className = 'to-top'; top.setAttribute('aria-label', 'Наверх'); top.textContent = '↑';
  top.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const bar = document.createElement('a'); bar.className = 'float-cta'; bar.href = '#calculator'; bar.innerHTML = '<span>Расчёт</span><b id="floatTotal">0 ₽</b><i>→</i>';
  document.body.append(top, bar);
  const calcSec = document.getElementById('calculator'); let calcVisible = false;
  new IntersectionObserver(e => { calcVisible = e[0].isIntersecting; upd(); }).observe(calcSec);
  const upd = () => { const y = window.scrollY; top.classList.toggle('show', y > 900);
    bar.classList.toggle('show', y > 500 && !calcVisible && !!selectedCount()); };
  const selectedCount = () => [...serviceInputs].some(i => i.checked);
  new MutationObserver(() => { document.getElementById('floatTotal').textContent = totalPrice.textContent; upd(); }).observe(totalPrice, { childList: true, characterData: true, subtree: true });
  window.addEventListener('scroll', upd, { passive: true }); document.getElementById('floatTotal').textContent = totalPrice.textContent; upd();
})();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
