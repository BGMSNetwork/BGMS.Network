// ЧистоМобиль: анимации, навигация и калькулятор
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const aura = document.querySelector('.cursor-aura');
window.addEventListener('pointermove', (e) => {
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
burger.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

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

document.getElementById('sendRequest').addEventListener('click', () => {
  const selected = [...serviceInputs].filter(input => input.checked);
  if (!selected.length) {
    feedback.textContent = 'Сначала выбери хотя бы одну услугу 🙂';
    return;
  }
  const baseTotal = selected.filter(input => input.dataset.trip !== 'true').reduce((sum, input) => sum + priceFor(input), 0);
  const serviceNames = selected.map(input => {
    const prefix = input.dataset.from === 'от' ? 'от ' : '';
    const value = priceFor(input, baseTotal);
    const amount = input.dataset.trip === 'true' && value === 0 ? 'бесплатно' : `${prefix}${rubles(value)}`;
    return `${input.dataset.label} — ${amount}`;
  }).join('; ');
  const message = `Здравствуйте! Хочу записаться в ЧистоМобиль.\nАвтомобиль: ${vehicleName}.\nУслуги: ${serviceNames}.\nМинимальная предварительная стоимость: ${totalPrice.textContent}.\nПодскажите, пожалуйста, свободное время и итоговую стоимость.`;
  const telegramUrl = 'https://t.me/share/url?url=&text=' + encodeURIComponent(message);
  window.open(telegramUrl, '_blank', 'noopener,noreferrer');
  feedback.textContent = 'Открылось окно Telegram с готовым текстом заявки.';
});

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
  document.querySelectorAll('.cars-grid, .service-list, .vehicle-options, .service-options').forEach(group => {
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
  const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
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
    if (now - lastGlint < 95 || Math.random() > .42) return;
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
