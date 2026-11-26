// Motion layer: particles, cursor glow, 3D tilt (mouse + touch + gyro), scroll reveal, 360 spin. Light on purpose: no crashes on weak phones.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('fx'), cx = cv.getContext('2d');
let W, H, P = [], mx = -999, my = -999;
function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; const n = Math.min(70, Math.floor(W * H / 22000)); P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2 + .5, vx: (Math.random() - .5) * .3, vy: -Math.random() * .4 - .1, h: Math.random() < .5 ? 45 : 190 })); }
addEventListener('resize', size); size();
function tick() {
  if (document.body.classList.contains('lite') || document.hidden) { requestAnimationFrame(tick); return; }
  cx.clearRect(0, 0, W, H);
  for (const p of P) {
    p.x += p.vx; p.y += p.vy; const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
    if (d < 120) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }
    if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; } if (p.x < -5) p.x = W + 5; if (p.x > W + 5) p.x = -5;
    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fillStyle = `hsla(${p.h},100%,70%,.75)`; cx.shadowColor = `hsl(${p.h},100%,60%)`; cx.shadowBlur = 10; cx.fill();
  }
  requestAnimationFrame(tick);
}
if (!reduce) tick();
const glow = document.getElementById('glow');
function move(x, y) { mx = x; my = y; glow.style.transform = `translate(${x - 200}px,${y - 200}px)`; glow.style.opacity = 1; document.documentElement.style.setProperty('--px', (x / W - .5).toFixed(3)); document.documentElement.style.setProperty('--py', (y / H - .5).toFixed(3)); }
addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
addEventListener('touchmove', e => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
addEventListener('pointerleave', () => { mx = my = -999; });
// gyro parallax on phones that allow it without a prompt
addEventListener('deviceorientation', e => { if (e.gamma == null) return; document.documentElement.style.setProperty('--px', Math.max(-.5, Math.min(.5, e.gamma / 60)).toFixed(3)); document.documentElement.style.setProperty('--py', Math.max(-.5, Math.min(.5, (e.beta - 45) / 90)).toFixed(3)); }, { passive: true });
// tilt cards
export function tilt(root = document) {
  root.querySelectorAll('[data-tilt]').forEach(el => {
    if (el._t) return; el._t = 1;
    const f = e => { const r = el.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; const x = (t.clientX - r.left) / r.width - .5, y = (t.clientY - r.top) / r.height - .5; el.style.transform = `perspective(700px) rotateX(${(-y * 14).toFixed(1)}deg) rotateY(${(x * 14).toFixed(1)}deg) translateZ(6px)`; el.style.setProperty('--gx', (x + .5) * 100 + '%'); el.style.setProperty('--gy', (y + .5) * 100 + '%'); };
    const out = () => { el.style.transform = ''; };
    el.addEventListener('pointermove', f); el.addEventListener('touchmove', f, { passive: true }); el.addEventListener('pointerleave', out); el.addEventListener('touchend', out);
  });
  root.querySelectorAll('[data-spin]').forEach(el => { if (el._s) return; el._s = 1; el.addEventListener('click', () => { el.classList.remove('spin'); void el.offsetWidth; el.classList.add('spin'); }); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  root.querySelectorAll('.rv:not(.in)').forEach(el => io.observe(el));
}
