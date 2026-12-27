// Lash, brow and eye drawings on <canvas>.
// <canvas data-art="volume" data-ink="#fff"> draws that style by itself.
// To use a photo, replace the <canvas> with an <img>.

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- Ink drawings (each can be swapped for a photo) ---------- */
const LASH_STYLES = {
  natural: { n: 34, f: 1, w: 3, l: 74 },
  classic: { n: 40, f: 1, w: 6.5, l: 150 },
  volume: { n: 38, f: 4, w: 4, l: 165, sp: 0.1 },
  csilk: { n: 56, f: 1, w: 4.6, l: 190 },
  mix: { n: 44, f: 3, w: 3.8, l: 190, sp: 0.12, mix: 1 },
  vsilk: { n: 50, f: 5, w: 3, l: 200, sp: 0.085 },
  mega: { n: 62, f: 8, w: 3.2, l: 205, sp: 0.07 },
  corner: { n: 44, f: 4, w: 4, l: 185, sp: 0.09, corner: 1 },
  hero: { n: 58, f: 3, w: 4, l: 150, sp: 0.09 },
};
const mix = (a, b, t) => a + (b - a) * t,
  cub = (p, u) => {
    const v = 1 - u,
      f = (i) =>
        v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i];
    return [f(0), f(1)];
  };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function hair(c, x, y, qx, qy, tx, ty, w) {
  const a = Math.atan2(qy - y, qx - x) + Math.PI / 2,
    nx = (Math.cos(a) * w) / 2,
    ny = (Math.sin(a) * w) / 2;
  c.beginPath();
  c.moveTo(x - nx, y - ny);
  c.quadraticCurveTo(qx - nx * 0.8, qy - ny * 0.8, tx, ty);
  c.quadraticCurveTo(qx + nx * 0.8, qy + ny * 0.8, x + nx, y + ny);
  c.fill();
}
const upper = (o) => [
    [110, 410],
    [mix(310, 290, o), mix(520, 150, o)],
    [mix(690, 680, o), mix(520, 120, o)],
    [890, 380],
  ],
  lower = [
    [110, 410],
    [310, 540],
    [690, 550],
    [890, 380],
  ];
const trace = (c, p, back) =>
  back
    ? c.bezierCurveTo(...p[2], ...p[1], ...p[0])
    : (c.moveTo(...p[0]), c.bezierCurveTo(...p[1], ...p[2], ...p[3]));
function brow(c, ox, oy, k) {
  const r = rng(77),
    sp = [
      [100, 300],
      [330, 150],
      [640, 90],
      [920, 270],
    ];
  for (let i = 0; i < 420; i++) {
    const u = r(),
      [x, y] = cub(sp, u),
      [x2, y2] = cub(sp, Math.min(1, u + 0.01)),
      t = Math.atan2(y2 - y, x2 - x),
      th = (u < 0.12 ? 56 + u * 280 : 90 * (1 - u) + 12) * 0.5,
      v = r() * 2 - 1;
    const a = t - mix(1.25, 0.12, Math.pow(u, 0.6)) - (v < 0 ? -0.12 : 0.1),
      L = mix(70, 92, r()) * (u > 0.85 ? 0.75 : 1),
      X = ox + (x - Math.sin(t) * th * v) * k,
      Y = oy + (y + Math.cos(t) * th * v) * k;
    c.globalAlpha = mix(0.5, 1, r());
    hair(
      c,
      X,
      Y,
      X + Math.cos(a) * L * 0.55 * k,
      Y + Math.sin(a) * L * 0.55 * k,
      X + Math.cos(a + 0.4) * L * k,
      Y + Math.sin(a + 0.4) * L * k,
      3.3 * k,
    );
  }
  c.globalAlpha = 1;
}
function eye(c, name, o, ink) {
  const re = name.endsWith('R'),
    s = LASH_STYLES[re ? name.slice(0, -1) : name],
    U = upper(o),
    r = rng(41 + s.n);
  if (o > 0.03) {
    c.save();
    c.beginPath();
    trace(c, U);
    trace(c, lower, 1);
    c.clip();
    const X = 505,
      Y = 325,
      R = 142;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 1000, 700);
    const g = c.createRadialGradient(X, Y, 20, X, Y, R);
    g.addColorStop(0, '#1a1a1a');
    g.addColorStop(0.55, '#8d8d8d');
    g.addColorStop(0.86, '#5a5a5a');
    g.addColorStop(1, '#101010');
    c.fillStyle = g;
    c.beginPath();
    c.arc(X, Y, R, 0, 7);
    c.fill();
    for (let i = 0; i < 230; i++) {
      const a = (i / 230) * 6.283 + r() * 0.02,
        p = 56 + r() * 14,
        q = R - 6 - r() * 34;
      c.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.55)';
      c.lineWidth = 0.8 + r() * 1.3;
      c.beginPath();
      c.moveTo(X + Math.cos(a) * p, Y + Math.sin(a) * p);
      c.lineTo(X + Math.cos(a + 0.03) * q, Y + Math.sin(a + 0.03) * q);
      c.stroke();
    }
    c.fillStyle = '#000';
    c.beginPath();
    c.arc(X, Y, 58, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,.022)';
    c.beginPath();
    trace(c, U);
    for (let q = 8; q <= 104; q += 6) {
      c.lineWidth = q;
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(X - 42, Y - 40, 20, 26, 0.5, 0, 7);
    c.fill();
    c.globalAlpha = 0.6;
    c.beginPath();
    c.arc(X + 48, Y + 52, 8, 0, 7);
    c.fill();
    c.restore();
    c.fillStyle = c.strokeStyle = ink;
    c.globalAlpha = 0.55 * o;
    c.lineWidth = 2;
    c.beginPath();
    trace(c, lower);
    c.stroke();
    for (let i = 0; i < 34; i++) {
      const u = 0.2 + (0.74 * i) / 33,
        [x, y] = cub(lower, u),
        L = mix(24, 46, Math.sin(u * 2.4)),
        a = (u - 0.42) * 1.5;
      hair(
        c,
        x,
        y,
        x + Math.sin(a) * L * 0.4,
        y + L * 0.6,
        x + Math.sin(a) * L * 1.3,
        y + Math.cos(a) * L,
        2.6,
      );
    }
    c.globalAlpha = 1;
  }
  c.fillStyle = c.strokeStyle = ink;
  /* crease */ c.globalAlpha = 0.45;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(150, mix(330, 322, o));
  c.bezierCurveTo(330, mix(345, 86, o), 690, mix(345, 62, o), 900, mix(300, 300, o));
  if (name === 'hero') c.stroke();
  c.globalAlpha = 1;
  /* lid line */ const D = [
    [890, 380],
    [U[2][0], U[2][1] - 16],
    [U[1][0], U[1][1] - 10],
    [110, 410],
  ];
  c.beginPath();
  trace(c, U);
  c.bezierCurveTo(...D[1], ...D[2], ...D[3]);
  c.fill();
  c.lineWidth = 2.5;
  c.stroke();
  for (let i = 0; i < s.n; i++) {
    const u = 0.035 + (0.95 * i) / (s.n - 1),
      [x, y] = cub(U, u),
      corner = s.corner && u < 0.6,
      f = corner ? 1 : s.mix && i % 3 ? 1 : s.f;
    let L =
      s.l * (0.4 + 0.6 * Math.sin(Math.PI * (u * 0.6 + 0.1))) * (corner ? 0.42 : 1) * mix(0.93, 1.05, r());
    if (s.mix) L *= i % 3 ? 0.8 : 1.08;
    c.globalAlpha = re && (i * 7) % 10 < 6 ? 0.2 : 1;
    for (let k = 0; k < f; k++) {
      const a = (u - 0.42) * 1.75 + (k - (f - 1) / 2) * (s.sp || 0) + (r() - 0.5) * 0.05,
        l = L * mix(0.9, 1, r()),
        dx = Math.sin(a) * l,
        dy = mix(0.86, -1, o) * Math.cos(a) * l;
      hair(
        c,
        x,
        y - 4,
        x + dx * mix(0.3, 0.18, o),
        y + dy * mix(0.86, 0.62, o),
        x + dx * 1.12,
        y + dy * mix(0.92, 1, o),
        corner ? 3 : s.mix && f === 1 ? 5 : s.w,
      );
    }
  }
  c.globalAlpha = 1;
}
function art(cv, name, o = 0, ink = '#000') {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  if (!w || !h) return;
  const d = Math.min(devicePixelRatio || 1, 3) * (w < 200 ? 1.5 : 1);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  const c = cv.getContext('2d'),
    hero = name === 'hero',
    B = hero ? [30, -190, 940, 790] : name === 'brow' ? [60, 10, 920, 360] : [45, 375, 985, 310],
    k = Math.min(w / B[2], h / B[3]) * d;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform(k, 0, 0, k, cv.width / 2 - (B[0] + B[2] / 2) * k, cv.height / 2 - (B[1] + B[3] / 2) * k);
  c.fillStyle = ink;
  if (name === 'brow') return brow(c, 0, 0, 1);
  if (hero) brow(c, -10, -222, 1);
  eye(c, name, o, ink);
}
const paint = () => {
  document.querySelectorAll('canvas[data-art]').forEach((v) => art(v, v.dataset.art, 0, v.dataset.ink));
  [
    ['heroEye', 1],
    ['doneEye', 1],
    ['waitEye', 0],
  ].forEach(([i, o]) => art(document.getElementById(i), 'hero', o));
};
let run = 0;
function blink(cv, shut = 130) {
  if (calm || !cv.clientWidth) return;
  const id = ++run,
    t0 = performance.now(),
    A = 150,
    C = 340;
  const f = (t) => {
    if (id !== run && cv.clientWidth === 0) return;
    t -= t0;
    const e = (x) => x * x * (3 - 2 * x),
      o = t < A ? 1 - e(Math.max(0, t) / A) : t < A + shut ? 0 : t < A + shut + C ? e((t - A - shut) / C) : 1;
    art(cv, 'hero', o);
    if (t < A + shut + C && id === run) requestAnimationFrame(f);
    else art(cv, 'hero', 1);
  };
  requestAnimationFrame(f);
}
