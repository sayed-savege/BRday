const $ = (s) => document.querySelector(s);
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* شريط التقدم + تقدم كل قسم */
const progress = $("#progress");
const bigNumber = $("#bigNumber");
const words = [...document.querySelectorAll("#words span")];
const track = $("#track");
const pin = $("#pin");
const hscroll = $("#hscroll");

function sectionProgress(el) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / (r.height - innerHeight));
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${scrollY / max})`;
  if (reduce) return;

  // القسم 2: الرقم يكبر والكلمات تتبدل
  const p = sectionProgress(pin);
  bigNumber.style.transform = `scale(${0.5 + p * 1.1}) rotate(${p * 8 - 4}deg)`;
  const i = Math.min(words.length - 1, Math.floor(p * words.length));
  words.forEach((w, k) => {
    w.classList.toggle("on", k === i);
    w.classList.toggle("past", k < i);
  });

  // القسم 3: حركة أفقية مع النزول
  const h = sectionProgress(hscroll);
  const dist = track.offsetWidth - innerWidth;
  track.style.transform = `translateX(${Math.max(0, dist) * h}px)`;
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* الظهور عند الوصول */
const io = new IntersectionObserver(
  (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
  { threshold: 0.4 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* الهيرو: 3D وبارالاكس مع الماوس أو اللمس */
const hero = $("#hero");
const title = $("#heroTitle");
const shapes = [...document.querySelectorAll(".shape")];
hero.addEventListener("pointermove", (e) => {
  if (reduce) return;
  const x = e.clientX / innerWidth - 0.5;
  const y = e.clientY / innerHeight - 0.5;
  title.style.transform = `rotateY(${x * 24}deg) rotateX(${-y * 24}deg)`;
  shapes.forEach((s) => {
    const d = +s.dataset.depth;
    s.style.transform = `translate(${x * d * 2}px, ${y * d * 2}px)`;
  });
});

/* توهج يتبع المؤشر */
const glow = $("#glow");
let gx = 0, gy = 0, tx = 0, ty = 0;
addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; });
(function follow() {
  gx += (tx - gx) * 0.12;
  gy += (ty - gy) * 0.12;
  glow.style.transform = `translate(${gx}px, ${gy}px)`;
  requestAnimationFrame(follow);
})();

/* كونفيتي */
const canvas = $("#confetti");
const ctx = canvas.getContext("2d");
const palette = ["#ff5fa2", "#3ddbb0", "#ffc93c", "#fff3dc", "#8f6cff"];
let pieces = [], running = false;
function fit() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", fit); fit();

function burst(x = innerWidth / 2, y = innerHeight * 0.6) {
  for (let i = 0; i < 140; i++) {
    pieces.push({
      x, y, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -16 - 3,
      s: Math.random() * 8 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      c: palette[(Math.random() * palette.length) | 0],
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of pieces) {
    p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
  }
  pieces = pieces.filter((p) => p.y < canvas.height + 20);
  if (pieces.length) requestAnimationFrame(tick); else running = false;
}
$("#party").addEventListener("click", (e) => {
  if (!reduce) burst(e.clientX, e.clientY);
});
