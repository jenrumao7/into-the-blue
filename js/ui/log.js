// The log.
// ---------- the log
// a picture of what you met, cut out of what you were seeing at that moment
const shots = [],
  print = document.createElement('canvas');
print.width = 320;
print.height = 240;
function snapshot() {
  const s = shots.shift();
  if (!s || ++s.tries > 700) return;
  const p = s.o.p,
    l = p.distanceTo(eye),
    big = (s.o.s || 0.4) / l;
  w1.copy(p).project(cam);
  if (
    w1.z > 1 ||
    Math.abs(w1.x) > 0.86 ||
    Math.abs(w1.y) > 0.86 ||
    l > 18 ||
    big * zoom < 0.055 ||
    me.v.length() > 2.5 ||
    !clear(w0.copy(p))
  ) {
    shots.push(s);
    return;
  }
  const W = sea.width,
    H = sea.height,
    h = clamp((big / (2 * Math.tan((cam.fov * Math.PI) / 360))) * H * 1.7, H * 0.2, H * 0.95),
    w = Math.min((h * 4) / 3, W),
    k = w * 0.75,
    x = clamp(((w1.x + 1) / 2) * W - w / 2, 0, W - w),
    y = clamp(((1 - w1.y) / 2) * H - k / 2, 0, H - k);
  try {
    print.getContext('2d').drawImage(sea, x, y, w, k, 0, 0, 320, 240);
    const m = trip.met.get(s.id);
    if (m) m.pic = print.toDataURL('image/jpeg', 0.82);
  } catch (_) {}
}
const metres = v => Math.round(v).toLocaleString('en') + ' m',
  long = t => (t < 90 ? Math.round(t) + ' seconds' : Math.round(t / 60) + ' minutes'),
  andList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
const SAW = {
  reveal: 'a rock turn into an octopus',
  camo: 'an octopus vanish in its own ink',
  shark: 'a shark hunt',
  hunt: 'jacks tear into a ball of baitfish',
  dance: 'two seahorses dance',
  guard: 'a clownfish try to chase you off',
  mating: 'two octopuses mating',
  team: 'a grouper and a moray hunt side by side',
  cuttle: 'stripes roll down a cuttlefish',
  clean: 'a big wrasse having its teeth cleaned',
  circle: 'the circle a pufferfish drew in the sand',
  spawn: 'the coral spawn',
  breath: 'a turtle go up for air',
  pygmy: 'a seahorse smaller than a fingernail'
};
function tale() {
  const out = ['You were down for ' + long(trip.t) + ' and went to ' + metres(trip.max) + '.'],
    m = trip.missed.at(-1),
    many = k => RARE.find(r => r.id == k).n > 1;
  const big = RARE.find(r => trip.met.has(r.id));
  if (big) out.push('You turned round and there was ' + an(big.id) + '.');
  if (m) out.push((big ? 'But at ' : 'At ') + metres(m[1]) + ', ' + an(m[0]) + ' passed right behind you. You never looked.');
  const s = [...trip.saw]
    .filter(k => SAW[k])
    .slice(0, 3)
    .map(k => SAW[k]);
  if (s.length) out.push('You saw ' + andList(s) + '.');
  if (trip.far > 25) out.push('The current carried you ' + metres(trip.far) + '.');
  if (trip.met.size) out.push(trip.met.size == 1 ? 'One new face.' : 'You met ' + trip.met.size + ' kinds of animal and coral.');
  else out.push('Next time, touch something to find out what it is.');
  return out.join(' ');
}
const an = id => {
  const n = LIFE[id][0].toLowerCase();
  return (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n;
};
const NS2 = 'http://www.w3.org/2000/svg',
  svg = (t, a, s) => {
    const e = document.createElementNS(NS2, t);
    for (const k in a) e.setAttribute(k, a[k]);
    if (s) e.textContent = s;
    return e;
  };
function chart() {
  const c = $('chart'),
    W = Math.max(c.clientWidth, 280),
    H = c.clientHeight || 200,
    P = trip.path.length > 1 ? trip.path : [0, trip.max || 1],
    top = 34,
    deepOne = trip.max > 60,
    f = v => (deepOne ? Math.sqrt(v) : v),
    full = f(Math.max(trip.max * 1.2, 8)),
    X = i => 18 + (i / (P.length - 1)) * (W - 36),
    Y = v => top + (f(Math.max(v, 0)) / full) * (H - top - 14);
  c.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const g = svg('linearGradient', { id: 'sea-wash', x1: 0, y1: 0, x2: 0, y2: 1 }),
    D = Math.max(trip.max * 1.2, 8);
  for (const [o, d] of [
    [0, 0],
    [0.12, 5],
    [0.3, 12],
    [0.6, 25],
    [1, 45]
  ]) {
    const q = clamp(d / D, 0, 1);
    if (!deepOne && d > D * 1.6) continue;
    g.append(
      svg('stop', {
        offset: deepOne ? o : q,
        'stop-color': ['#58b9c4', '#2f9db6', '#15729c', '#0c4a78', '#062a48'][[0, 5, 12, 25, 45].indexOf(d)]
      })
    );
  }
  const kids = [
    g,
    svg('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#sea-wash)' }),
    svg('path', {
      class: 'track',
      pathLength: 1,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
      d: P.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('')
    })
  ];
  for (const [, m] of trip.met) {
    const u = clamp(m.t / Math.max(trip.t, 1), 0, 1);
    const e = svg('circle', { class: 'mark', cx: X(u * (P.length - 1)).toFixed(1), cy: Y(m.d).toFixed(1), r: 4.5 });
    e.style.setProperty('--at', u.toFixed(2));
    kids.push(e);
  }
  const mi = P.indexOf(Math.max(...P)),
    mx = X(mi);
  kids.push(svg('text', { x: clamp(mx, 34, W - 34), y: Math.min(Y(P[mi]) + 19, H - 6), 'text-anchor': 'middle' }, metres(trip.max)));
  c.replaceChildren(...kids);
  c.setAttribute('aria-label', 'Your depth over ' + long(trip.t) + '. Deepest ' + metres(trip.max));
  c.classList.remove('draw');
  void c.getBoundingClientRect();
  c.classList.add('draw');
}
let over = false;
function openLog(end) {
  over = !!end;
  away();
  $('bookName').textContent = 'Dive ' + trip.n + ', ' + new Date().toLocaleDateString('en', { day: 'numeric', month: 'long' });
  $('story').textContent = tale();
  $('prints').replaceChildren(
    ...[...trip.met]
      .filter(([, m]) => m.pic)
      .slice(0, 24)
      .map(([id, m]) => {
        const i = document.createElement('img');
        i.src = m.pic;
        i.alt = 'What you saw of ' + an(id);
        i.width = 320;
        i.height = 240;
        const li = document.createElement('li');
        li.append(i, el('span', LIFE[id][0]), el('small', metres(m.d)));
        return li;
      })
  );
  $('tally').textContent = met.size + ' of ' + Object.keys(LIFE).length;
  $('met').replaceChildren(
    ...[...met].map(([id, d]) => {
      const li = document.createElement('li');
      li.append(el('span', LIFE[id][0]), el('b', d + ' m'), el('i', '', LIFE[id][2] ? link(LIFE[id][1], LIFE[id][2]) : LIFE[id][1]));
      return li;
    })
  );
  $('stay').hidden = over;
  for (const k in keys) keys[k] = 0;
  $('book').showModal();
  $('book').scrollTop = 0;
  chart();
  if (over) keep();
}
// a dive counts once you have been below 4 metres
const keep = () => {
  try {
    localStorage.setItem('reef-log', JSON.stringify({ n: trip.n - (trip.max > 4 ? 0 : 1), met: [...met] }));
  } catch (_) {}
};
// leave the page and it falls quiet, and what you met is kept even if you never surfaced
document.addEventListener('visibilitychange', () => {
  if (me.in && document.hidden) keep();
  if (Sound.ac) document.hidden ? Sound.ac.suspend() : Sound.ac.resume();
});
function dive() {
  over = false;
  Object.assign(trip, { n: trip.n + 1, far: 0, t: 0, max: 0, path: [], every: 1, met: new Map(), saw: new Set(), missed: [] });
  me.p.set(-9, -1.2, 17);
  for (const k in told) delete told[k];
  shots.length = 0;
  deepest = 0;
  stop = 0;
  zone = 0;
  hush1();
  lead(false);
  nextGuest = 20;
  nextMoment = 28;
  busy = 0;
  Object.assign(me, { yaw: -0.75, pitch: -0.2, vy: 0, vp: 0 });
  me.v.set(0, -0.9, 0);
  want = 1;
  follow = null;
  burst(NB * 0.7);
  $('book').close();
}
function onDive(dt, d) {
  trip.t += dt;
  trip.max = Math.max(trip.max, d);
  if (trip.t >= trip.path.length * trip.every) {
    trip.path.push(d);
    if (trip.path.length > 400) {
      trip.path = trip.path.filter((_, i) => i % 2 == 0);
      trip.every *= 2;
    }
  }
  if (d < 1.5 && (warned == 'ears' || warned == 'strong')) hush1(); // nothing to equalise up here, and no staying low
  // back at the surface, keep going up and you are in the boat
  const upTop = !sub && d < 1.6 && trip.max > 4 && !warned;
  if (upTop && keys.u) climb = Math.min(1, climb + dt / 1.4);
  else climb = Math.max(0, climb - dt * 4);
  $('climb').style.strokeDashoffset = 100 - climb * 100;
  if (upTop && !told.boat) {
    told.boat = 1;
    slip(TALES.boat, 1);
  }
  if (climb >= 1) {
    climb = 0;
    openLog(1);
  }
}
let climb = 0;
