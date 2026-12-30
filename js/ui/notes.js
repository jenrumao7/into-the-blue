// Notes: said once, about what is in front of you now.
// a line that comes and goes by itself. Tap it to read more, push it down to be rid of it
const box = $('slip');
let slipT = 0,
  up1 = null,
  drag = null;
const showMore = v => {
  box.classList.toggle('open', v);
  $('slipGo').setAttribute('aria-expanded', v);
  $('slipMore').inert = !v;
  clearTimeout(slipT);
  if (!v && up1) slipT = setTimeout(away, 5000);
};
function slip(x, now) {
  if (up1 && !now) return false;
  if (now && up1 && box.classList.contains('open') && up1.id != x.id) showMore(false);
  clearTimeout(slipT);
  up1 = x;
  box.at = null;
  $('slipText').textContent = x.t;
  $('slipSub').textContent = x.s || '';
  $('slipBody').textContent = x.m;
  $('slipFacts').replaceChildren(...(x.facts || []).flatMap(([a, b]) => [el('dt', a), el('dd', b)]));
  $('slipLink').hidden = !x.u;
  if (x.u) {
    $('slipLink').href = x.u;
    $('slipLink').textContent = x.facts && !x.level ? 'More about this species' : 'Where this comes from';
  }
  box.style.transform = '';
  box.classList.toggle('ring', !!x.ring);
  showMore(false);
  clearTimeout(slipT);
  box.classList.remove('go', 'gone');
  // a new note starts from its own place, wherever the last one was pushed to
  box.classList.toggle('held', !box.classList.contains('on'));
  void box.offsetWidth;
  box.classList.remove('held');
  box.inert = false;
  box.classList.add('on');
  if (x.ring) {
    void box.offsetWidth;
    box.classList.add('go');
  }
  slipT = setTimeout(away, x.ring || 7000);
  seenAt = performance.now();
  return true;
}
function away() {
  clearTimeout(slipT);
  if (!up1) return;
  up1 = box.at = null;
  box.style.opacity = '';
  box.classList.remove('on', 'open', 'go', 'held');
  box.classList.add('gone');
  $('slipGo').setAttribute('aria-expanded', false);
  $('slipMore').inert = true;
  box.inert = true;
  if (document.activeElement == document.body) sea.focus({ preventScroll: true });
  box.style.transform = '';
}
// said once a dive, while it is happening. If another note is up it goes unsaid, and gets another chance the next time it happens
let seenAt = 0;
const say = (k, { at, now } = {}) => {
  if (told[k]) return;
  trip.saw.add(k);
  if (!now && (up1 || performance.now() - seenAt < 14e3)) return;
  told[k] = 1;
  slip({ ...TALES[k], at }, now);
};
// a note leaves with the thing it is about, unless you opened it yourself
function stale(now) {
  if (!up1 || box.at || up1.kept || now - seenAt < 2500) return;
  if ((up1.at && !inView(up1.at(), FAR)) || (up1.d != null && Math.abs(depthNow() - up1.d) > Math.max(5, up1.d * 0.35))) away();
}
$('slipGo').onclick = () => {
  if (!drag) {
    const v = !box.classList.contains('open');
    if (up1) up1.kept = 1;
    showMore(v);
    if (v && auto.on) auto.rest = Math.max(auto.rest, 14);
  }
};
$('slipShut').onclick = () => {
  away();
  sea.focus({ preventScroll: true });
};
box.addEventListener('pointerdown', e => {
  if (e.target.closest('a')) return;
  drag = null;
  if (e.target.closest('#slipMore') && $('slipMore').firstElementChild.scrollHeight > $('slipMore').firstElementChild.clientHeight + 2)
    return;
  // take it from where it is, even on its way up. It never leaves while you hold it
  const y = new DOMMatrix(getComputedStyle(box).transform).m42;
  box.at = { x: e.clientY - y, sx: e.clientY, id: e.pointerId, lx: e.clientY, lt: e.timeStamp, v: 0 };
  clearTimeout(slipT);
});
addEventListener('pointermove', e => {
  const a = box.at;
  if (!a || a.id != e.pointerId) return;
  const dx = e.clientY - a.x;
  if (!drag && Math.abs(e.clientY - a.sx) > 9) {
    drag = 1;
    box.setPointerCapture(e.pointerId);
  }
  box.classList.add('held');
  a.v = mix(a.v, (e.clientY - a.lx) / Math.max(e.timeStamp - a.lt, 1), 0.5);
  a.lx = e.clientY;
  a.lt = e.timeStamp;
  box.style.transform = `translateY(${dx > 0 ? dx : dx * 0.18}px)`;
  box.style.opacity = clamp(1.15 - Math.max(dx, 0) / 110, 0, 1);
}); // it rose from below, so you push it back down
const drop = e => {
  const a = box.at;
  if (!a || a.id != e.pointerId) return;
  box.at = null;
  box.classList.remove('held');
  box.style.opacity = '';
  const y = e.clientY - a.x,
    v = e.timeStamp - a.lt > 90 ? 0 : a.v; // stop before you let go, and it is no longer a flick
  if (drag && e.type == 'pointerup' && (y > 48 || v > 0.4)) {
    away();
    box.classList.remove('gone');
    box.style.transform = `translateY(${y + (calm ? 0 : clamp(v * 90, 24, 160))}px)`; // on down, about as fast as you pushed it
  } else {
    box.style.transform = '';
    if (!box.classList.contains('open')) slipT = setTimeout(away, 5000);
  }
  setTimeout(() => (drag = null), 0);
};
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
// what is worth pointing out, and how close you must be to notice it
const WATCH = [
  ['hunt', () => ball, 22, () => raid > 0.6],
  ['team', () => rover.p, 7, () => partner.p.distanceTo(rover.p) < 2.5],
  ['mating', () => octo[2].p, 4.5],
  ['clean', () => big.p, 9, () => docked(U.uT.value) && big.p.distanceTo(desk) < 0.9],
  ['circle', () => w1.set(circle.x, floorAt(circle.x, circle.z), circle.z), 6.5],
  ...kindOf('cuttle').map(a => ['cuttle', () => a.p, 4.6]),
  ['dance', () => kuda[0].p, 4.2, () => !!kuda[0].dance],
  ['towers', () => w1.set(-40, me.p.y, 8), 19, () => me.p.x < -24 && me.p.y < -14],
  ['steps', () => w1.set(me.p.x + 5, me.p.y, me.p.z), 9, () => me.p.x > 27 && me.p.y < -16],
  ['pygmy', () => kindOf('pygmy')[0].p, 2.4],
  [
    'canyon',
    () => w1.set(canyonX(me.p.z + 5), me.p.y, me.p.z + 5),
    16,
    () => me.p.z > 6 && me.p.z < 38 && Math.abs(me.p.x - canyonX(me.p.z)) < 3.4 && me.p.y < -15
  ],
  ['hole', () => w1.set(HOLE[0], me.p.y - 3, HOLE[1]), 11, () => me.p.y < -15]
];
let idle = 0,
  hush = 0;
function notice(dt, now) {
  stale(now);
  if (!me.in || ask) return;
  if (!sub && (hush -= dt) < 0)
    for (const [k, p, r, ok] of WATCH)
      if (!told[k] && (!ok || ok()) && inView(p(), r) && (k == 'towers' || k == 'steps' || k == 'hunt' || clear(w0.copy(p())))) {
        hush = 6;
        return say(k, { at: ['towers', 'steps', 'canyon', 'hole'].includes(k) ? null : () => p() });
      }
  if (!sub && env.night > 0.9 && lay.value > 0.5) say('spawn');
  // and now and then, the name of whatever you are quietly looking at
  if (!up1 && now - seenAt > 16e3 && Math.abs(me.vy) < 0.2 && (idle += dt) > 1.6) {
    idle = 0;
    const b = pick(innerWidth / 2, innerHeight / 2);
    if (b && !met.has(b.id) && b.p.distanceTo(eye) < 7 * zoom && (sub || clear(b.p))) meet(b.id, b.o, true);
  }
}
