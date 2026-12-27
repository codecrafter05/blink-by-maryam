// Views, bag, time picker, checkout.
// Back end: replace freeTimes() with real availability and the submit handler with real payment.

const $ = (i) => document.getElementById(i),
  escapeHTML = (s) => String(s).replace(/[&<>"']/g, (m) => '&#' + m.charCodeAt() + ';');
const formatPrice = (n) => 'BD ' + n,
  formatDuration = (m) =>
    [m >= 60 && Math.floor(m / 60) + ' hr', m % 60 && (m % 60) + ' min'].filter(Boolean).join(' ');
const formatTime = (m) =>
  ((Math.floor(m / 60) + 11) % 12) + 1 + ':' + String(m % 60).padStart(2, '0') + (m < 720 ? ' AM' : ' PM');
const formatDate = (d, o) => d.toLocaleDateString('en-GB', o);

$('eye').onclick = () => blink($('heroEye'));

/* ---------- State ---------- */
let state = { bag: [], day: null, time: null, ref: null, last: null };
const save = () => {
  try {
    sessionStorage.setItem('blink', JSON.stringify({ bag: state.bag, day: state.day, time: state.time }));
  } catch {}
};
const bagServices = () => state.bag.map((i) => SERVICES[i]),
  totalPrice = (b) => b.reduce((a, x) => a + x.price, 0),
  totalMinutes = (b) => b.reduce((a, x) => a + x.minutes, 0);
const nextDays = () =>
  Array.from({ length: 14 }, (_, i) => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate() + i);
  });
const dayKey = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(),
  dayFromKey = (k) => {
    const [a, b, c] = k.split('-');
    return new Date(a, b - 1, c);
  };
/* sample availability: replace with real times from the back end */
function freeTimes(k) {
  const d = dayFromKey(k),
    n = new Date(),
    now = dayKey(n) === k ? n.getHours() * 60 + n.getMinutes() + 60 : 0,
    need = totalMinutes(bagServices()),
    out = [];
  for (let t = OPENS_AT; t + need <= CLOSES_AT; t += 30)
    if (t >= now && (d.getDate() * 7 + (t / 30) * 5) % 11 < 6) out.push(t);
  return out;
}
const formatVisit = (k, t, m) =>
  formatDate(dayFromKey(k), { weekday: 'long', day: 'numeric', month: 'long' }) +
  ',\n' +
  (formatTime(t) + ' to ' + formatTime(t + m)).replace(/ /g, '\u00a0');
const totalsHTML = (b, paid) =>
  `<div><dt>Total</dt><dd>${formatPrice(totalPrice(b))}</dd></div><div class="now"><dt>${paid ? 'Deposit paid' : 'Deposit to pay now'}</dt><dd>${formatPrice(DEPOSIT)}</dd></div><div><dt>Balance at the salon</dt><dd>${formatPrice(totalPrice(b) - DEPOSIT)}</dd></div>`;
const bookingHTML = (o, paid) =>
  `<h2>${escapeHTML(formatVisit(o.day, o.time, totalMinutes(o.b)))}</h2>${o.ref ? `<p class="soft when">Booking ${o.ref}</p>` : ''}<ul>${o.b.map((x) => `<li><span>${x.name}</span><span>${formatPrice(x.price)}</span></li>`).join('')}</ul><dl class="sum">${totalsHTML(o.b, paid)}</dl>`;

/* ---------- Views ---------- */
$('cats').innerHTML = CATEGORIES.map(
  (c, i) =>
    `<a class="cat" href="#${c.id}"><div><canvas data-art="${c.drawing}" data-ink="${i ? '#000' : '#fff'}"></canvas></div><b>${c.name}</b><span>${c.services.length > 1 ? c.services.length + ' services, from ' + formatPrice(Math.min(...c.services.map((x) => x.price))) : c.services[0].name + ', ' + formatPrice(c.services[0].price)}</span></a>`,
).join('');
let currentView = 'home';
function showView(focus) {
  let h = location.hash.slice(1) || 'home';
  const c = CATEGORIES.find((x) => x.id === h);
  if (h === 'checkout' && !(state.bag.length && state.time != null)) h = 'bag';
  if ((h === 'booked' || h === 'email') && !state.last) h = 'home';
  if (!c && !['home', 'bag', 'checkout', 'booked', 'email'].includes(h)) h = 'home';
  currentView = h;
  document.querySelectorAll('.view').forEach((v) => (v.hidden = v.dataset.v !== (c ? 'cat' : h)));
  $('back').hidden = h === 'home' || h === 'booked';
  $('back').href = { checkout: '#bag', email: '#booked' }[h] || '#home';
  if (c) {
    $('tabs').innerHTML = CATEGORIES.map(
      (x) => `<a href="#${x.id}"${x === c ? ' aria-current="page"' : ''}>${x.name}</a>`,
    ).join('');
    $('catName').textContent = c.name;
    $('rows').innerHTML = c.services
      .map(
        ({ id, name, minutes, price, drawing }) =>
          `<li><button class="row" data-id="${id}" aria-pressed="false"><canvas data-art="${drawing}"></canvas><span><b>${name}</b><small>${formatDuration(minutes)}</small></span><span class="end">${formatPrice(price)}<span class="mark"><svg class="n" viewBox="0 0 16 16"><path d="M8 2v12M2 8h12"/></svg><svg class="y" viewBox="0 0 16 16"><path d="M2.5 8.5l3.5 3.5 7.5-8"/></svg></span></span></button></li>`,
      )
      .join('');
  }
  render();
  paint();
  if (focus) {
    scrollTo(0, 0);
    const v = [...document.querySelectorAll('.view:not([hidden]) h1')].find((x) => x.offsetParent);
    v?.focus({ preventScroll: true });
  }
  if (h === 'home') setTimeout(() => blink($('heroEye')), 700);
}
function render() {
  const b = bagServices(),
    n = b.length;
  if (state.day && !nextDays().some((d) => dayKey(d) === state.day)) state.day = state.time = null;
  if (n && !state.day)
    state.day = dayKey(nextDays().find((d) => freeTimes(dayKey(d)).length) || nextDays()[0]);
  if (state.time != null && !freeTimes(state.day).includes(state.time)) {
    state.time = null;
  }
  save();
  $('count').textContent = n || '';
  document
    .querySelector('.bag')
    .setAttribute('aria-label', 'Your bag, ' + n + (n === 1 ? ' service' : ' services'));
  document
    .querySelectorAll('.row')
    .forEach((r) => r.setAttribute('aria-pressed', state.bag.includes(r.dataset.id)));
  const inBag = currentView === 'bag',
    bar = n > 0 && !['checkout', 'booked', 'email'].includes(currentView);
  $('bar').hidden = !bar;
  document.body.classList.toggle('has-bar', bar);
  if (bar) {
    const T = state.time != null;
    $('barA').textContent =
      inBag && T
        ? formatDate(dayFromKey(state.day), { weekday: 'short', day: 'numeric', month: 'short' })
        : n + (n === 1 ? ' service' : ' services');
    $('barB').textContent =
      inBag && T
        ? formatTime(state.time)
        : formatPrice(totalPrice(b)) + ', ' + formatDuration(totalMinutes(b));
    $('barGo').textContent = inBag ? (T ? 'Continue' : 'Pick a time') : 'Choose a time';
    $('barGo').href = inBag ? '#checkout' : '#bag';
  }
  $('bagEmpty').hidden = n > 0;
  $('bagFull').hidden = !n;
  if (inBag && n) {
    $('items').innerHTML = b
      .map(
        (x) =>
          `<li class="item"><span><b>${x.name}</b><small>${formatDuration(x.minutes)}</small></span><span>${formatPrice(x.price)}</span><button data-del="${x.id}" aria-label="Remove ${x.name}"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button></li>`,
      )
      .join('');
    $('bagSum').innerHTML = totalsHTML(b);
    $('month').textContent = formatDate(dayFromKey(state.day), { month: 'long', year: 'numeric' });
    const L = $('days').scrollLeft;
    $('days').innerHTML = nextDays()
      .map((d) => {
        const k = dayKey(d);
        return `<button class="day" data-day="${k}" aria-pressed="${k === state.day}" aria-label="${formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' })}">${formatDate(d, { weekday: 'short' })}<b>${d.getDate()}</b></button>`;
      })
      .join('');
    $('days').scrollLeft = L;
    const f = freeTimes(state.day);
    $('slots').innerHTML = f
      .map(
        (t) =>
          `<button class="slot" data-time="${t}" aria-pressed="${t === state.time}">${formatTime(t)}</button>`,
      )
      .join('');
    $('timeMsg').textContent =
      state.time != null
        ? formatVisit(state.day, state.time, totalMinutes(b))
        : f.length
          ? ''
          : 'No times left on this day. Try another day.';
  }
  if (currentView === 'checkout')
    $('review').innerHTML = bookingHTML({ b, day: state.day, time: state.time });
  if (state.last) {
    const o = { ...state.last, b: state.last.ids.map((i) => SERVICES[i]) },
      first = o.name.trim().split(/\s+/)[0];
    $('thanks').textContent = `You're booked, ${first}`;
    $('sent').textContent = 'We sent the details to ' + o.email;
    $('ticket').innerHTML = $('mailBox').innerHTML = bookingHTML(o, 1);
    $('mailTo').textContent = 'To ' + o.email;
    $('mailHi').textContent = `See you soon, ${first}`;
  }
}
let toastTimer;
const toast = (m) => {
  $('toast').textContent = m;
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600);
};

document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s);
  let x;
  if ((x = q('.row'))) {
    const id = x.dataset.id,
      it = SERVICES[id];
    if (state.bag.includes(id)) state.bag = state.bag.filter((i) => i !== id);
    else {
      /* one lash set or refill per visit: a new choice replaces the old one */
      const old = it.isLash && state.bag.find((i) => SERVICES[i].isLash);
      if (old) {
        state.bag = state.bag.filter((i) => i !== old);
        toast(`${it.name} replaced ${SERVICES[old].name}`);
      }
      state.bag.push(id);
    }
    render();
  } else if ((x = q('[data-del]'))) {
    state.bag = state.bag.filter((i) => i !== x.dataset.del);
    render();
    paint();
  } else if ((x = q('[data-day]'))) {
    state.day = x.dataset.day;
    state.time = null;
    render();
    document.querySelector(`[data-day="${state.day}"]`).focus({ preventScroll: true });
  } else if ((x = q('[data-time]'))) {
    state.time = +x.dataset.time;
    render();
    document.querySelector(`[data-time="${state.time}"]`).focus({ preventScroll: true });
  } else if (q('#barGo') && currentView === 'bag' && state.time == null) {
    e.preventDefault();
    $('timeBox').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    $('timeMsg').textContent = 'Choose a time to continue.';
  } else if (q('#again')) location.hash = 'home';
});

const RULES = {
  name: (v) => v.trim().length > 1,
  phone: (v) => v.replace(/\D/g, '').replace(/^973(?=\d{8}$)/, '').length === 8,
  email: (v) => /^\S+@\S+\.\S+$/.test(v.trim()),
};
const checkField = (i) => {
  const g = RULES[i]($(i).value);
  $(i).closest('.field').classList.toggle('bad', !g);
  $(i).setAttribute('aria-invalid', !g);
  return g;
};
Object.keys(RULES).forEach((i) =>
  $(i).addEventListener('input', () => {
    if ($(i).closest('.field').classList.contains('bad')) checkField(i);
  }),
);
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(RULES).filter((i) => !checkField(i));
  if (bad.length) return $(bad[0]).focus();
  $('wait').hidden = false;
  art($('waitEye'), 'hero', 0);
  setTimeout(() => {
    state.last = {
      ids: [...state.bag],
      day: state.day,
      time: state.time,
      name: $('name').value,
      email: $('email').value.trim(),
      ref: 'BL-1042',
    };
    state.bag = [];
    state.day = state.time = null;
    $('form').reset();
    $('wait').hidden = true;
    location.hash = 'booked';
  }, 1500);
});

let lastWidth = innerWidth;
addEventListener('resize', () => {
  if (innerWidth !== lastWidth) {
    lastWidth = innerWidth;
    paint();
  }
});
addEventListener('hashchange', () => {
  $('toast').classList.remove('on');
  showView(1);
});

/* ---------- Start: bring back the bag from this browser session ---------- */
try {
  Object.assign(state, JSON.parse(sessionStorage.getItem('blink') || '{}'));
} catch {}
state.bag = (state.bag || []).filter((i) => SERVICES[i]);
showView();
