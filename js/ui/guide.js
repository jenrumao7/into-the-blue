// The guide.
// ---------- the guide: say how deep and how fast, and it swims you there
const auto = { on: false, to: 18, s: 1, rest: 0, eyes: 0, there: false, wait: false, how: null, turn: 1, stuck: 0, h: V(0, 0, 0) },
  PACE = [
    { n: 'Slow', v: 0.6, k: 0.035, r: 10 },
    { n: 'Steady', v: 1.2, k: 0.06, r: 7 },
    { n: 'Fast', v: 2.4, k: 0.22, r: 0 }
  ];
const DIAL = [2, 12, 18, 30, 40, 100, 200, TECH, 1000, 4000, 6000, BOTTOM],
  dialled = v => {
    const i = Math.min((v / 10) | 0, DIAL.length - 2);
    const d = mix(DIAL[i], DIAL[i + 1], v / 10 - i);
    return d < 100 ? Math.round(d) : d < BOTTOM ? Math.round(d / 10) * 10 : d;
  };
function lead(v, to, how) {
  if (!v && !auto.on) return;
  if (v && ask) answer(false);
  Object.assign(auto, { on: v, there: false, wait: false, rest: 0, eyes: 0, stuck: 0, how: how || null });
  if (v) {
    auto.to = to;
    later = 0;
    want = 1;
    follow = null;
  }
  leading();
}
function leading() {
  const t = !auto.on
      ? 'Guide me'
      : ask
        ? 'Your choice'
        : auto.wait
          ? 'Paused'
          : auto.there
            ? 'At ' + metres(auto.to)
            : stop
              ? 'Safety stop'
              : 'To ' + metres(auto.to),
    open = plan.classList.contains('on');
  if ($('leadText').textContent != t) $('leadText').textContent = t;
  $('halt').hidden = !auto.on;
  $('halt').setAttribute('aria-label', auto.wait ? 'Carry on' : 'Pause the guide');
  $('halt').classList.toggle('waiting', auto.wait);
  $('end').hidden = !auto.on;
  const go = auto.on && !auto.wait && !auto.there;
  $('speed').classList.toggle('on', go && !open);
  $('speed').inert = !go || open;
  $('slower').disabled = !auto.s;
  $('faster').disabled = auto.s >= PACE.length - 1;
  const more = (auto.there || auto.wait) && !open,
    d = DIAL.find(v => v > auto.to + 1);
  $('next').inert = !more;
  $('next').classList.toggle('on', more);
  $('rise').hidden = !auto.there;
  $('deeper').hidden = !auto.there || !d;
  if (auto.there && d) {
    $('deeper').dataset.to = d;
    $('deeperTo').textContent = metres(d);
  }
}
const speed = n => {
  auto.s = clamp(n, 0, PACE.length - 1);
  plan.querySelector('[name=pace][value="' + auto.s + '"]').checked = true;
  leading();
};
function guide(dt) {
  auto.eyes -= dt;
  if (!auto.on || !me.in || swapping) return false;
  if (auto.wait) {
    if (!mine) me.v.multiplyScalar(Math.exp(-dt * 3));
    return false;
  }
  // a note is read on the way: the guide slows down for it and never stands still, then puts it away and moves on
  const reading = (auto.rest -= dt) > 0;
  if (!reading && box.classList.contains('open') && !auto.there) away();
  const P0 = PACE[auto.s],
    slower = reading && !auto.there ? 0.6 : 1,
    P = { v: P0.v * slower, k: P0.k * slower },
    d = sub ? depthNow() : -me.p.y,
    ease = 1 - Math.exp(-dt * 2),
    free = auto.eyes < 0,
    tilt = p => {
      if (free) neck.tp += (p - me.pitch) * dt * 0.7;
    };
  if (sub) {
    const gap = auto.to - d;
    if (Math.abs(gap) < 0.4) {
      me.v.y = 0;
      return arrive();
    }
    const up = gap < 0,
      to = auto.to <= GATES[0].d ? 99 : Math.abs(gap),
      v = Math.min(Math.max(2 * slower, d * P.k * (up ? 1.6 : 1)), to * 1.4 + 0.4);
    me.v.y = mix(me.v.y, ((up ? 1 : -1) * v) / Math.max(1.6, d * (up ? 0.3 : 0.16)), ease * (auto.there ? 0 : 1));
    tilt(up ? 0.12 : -0.12);
    if (free) neck.ty += dt * 0.03;
    return true;
  }
  let goal = Math.min(auto.to, GATES[0].d + 0.5);
  if (stop || (deepest > 12 && goal < 3)) goal = 5;
  const gap = goal - d,
    room = -floorAt(me.p.x, me.p.z) - 1.1;
  let vx = 0,
    vz = 0,
    vy = 0;
  if (!auto.there && gap > 0.35) {
    vy = -P.v;
    if (room < goal) {
      if (onward(w3)) {
        vx = w3.x * P.v * 1.25;
        vz = w3.z * P.v * 1.25;
        vy = clamber > 0 ? 0.4 : vy * 0.7;
      }
    }
    if (free && (vx || vz)) face(w3, dt * 1.1);
    tilt(-0.38);
  } else if (!auto.there && gap < -0.35) {
    vy = Math.min(P.v, 0.95) * clamp(-gap, 0.25, 1);
    tilt(0.12);
  } else {
    if (!auto.there && !stop) arrive();
    vy = clamp(-gap, -0.3, 0.3); // there: drift along the reef at this depth and look about
    const x = me.p.x / 1.25,
      z = me.p.z - 14,
      r = Math.hypot(x, z) || 1,
      n = slope(me.p.x, me.p.z, 2);
    w3.set(z / r, 0, -x / r).multiplyScalar(auto.turn);
    const k = w3.x * n.x + w3.z * n.z,
      q = n.x * n.x + n.z * n.z;
    if (k < 0 && q > 0.004 && room - d < 2.5) {
      w3.x -= (n.x * k) / q;
      w3.z -= (n.z * k) / q;
    }
    w3.normalize();
    w3.copy(auto.h.lerp(w3, 1 - Math.exp(-dt * 0.7)));
    auto.stuck = !stop && moved < 0.15 ? auto.stuck + dt : 0;
    if (auto.stuck > 2.5) {
      auto.turn *= -1;
      auto.stuck = 0;
    }
    const c = stop ? 0 : 0.6;
    vx = w3.x * c;
    vz = w3.z * c;
    if (free && c) face(w3, dt * 0.35);
    tilt(-0.1);
  }
  me.v.x = mix(me.v.x, vx, ease);
  me.v.z = mix(me.v.z, vz, ease);
  me.v.y = mix(me.v.y, vy, ease);
  return !auto.there;
}
function arrive() {
  if (!auto.there) {
    auto.there = true;
    leading();
    slip(about(auto.to), 1);
    showMore(true);
    clearTimeout(slipT);
    slipT = setTimeout(away, 14e3);
  }
  return false;
}
const warmth = d =>
  d < 60
    ? mix(29 - d * 0.05, 22.5 - (d - COLD) * 0.06, smooth(COLD - 0.6, COLD + 0.6, d))
    : d < 1000
      ? mix(20, 4, Math.log(d / 60) / Math.log(1000 / 60))
      : mix(4, 2, Math.min(1, (d - 1000) / 3000));
const hear = on => {
  try {
    on ? Sound.start() : Sound.stop();
    $('sound').setAttribute('aria-pressed', on);
  } catch (e) {
    $('sound').setAttribute('aria-pressed', false);
  }
};
$('sound').onclick = () => hear(!Sound.ac);
const el = (t, s, ...kids) => {
  const e = document.createElement(t);
  e.textContent = s;
  e.append(...kids);
  return e;
};
const link = (t, u) => Object.assign(el('a', t), { href: u, target: '_blank', rel: 'noopener' });
$('log').onclick = () => openLog(!sub && depthNow() < 1.6 && trip.max > 4);
$('shut').onclick = $('stay').onclick = () => $('book').close();
$('again').onclick = () => {
  if (sub)
    change(() => {
      ashore();
      dive();
    });
  else dive();
};
$('book').addEventListener('click', e => {
  if (e.target == $('book')) $('book').close();
});
$('book').addEventListener('close', () => {
  if (over && trip.t > 0) {
    over = false;
    dive();
  }
  over = false;
  sea.focus({ preventScroll: true });
});
$('asked').append(...QUESTIONS.flatMap(q => [el('dt', q.q), el('dd', q.a)]));
$('sources').append(
  ...SOURCES.map(([t, u]) => {
    return el('li', '', link(t, u));
  })
);
$('enter').onclick = () => {
  if (me.in) return;
  me.in = true;
  document.body.classList.add('in');
  $('kit').hidden = $('lift').hidden = $('zoom').hidden = $('tray').hidden = $('guide').hidden = false;
  hear(true);
  me.v.y -= 0.9;
  burst(NB * 0.7);
  breath.t = 0;
  sea.focus({ preventScroll: true });
  setTimeout(() => coach(), 1800);
};
// the plan: one dial for how deep, three speeds
const dial = $('dial'),
  plan = $('plan');
function planned(v) {
  plan.classList.toggle('on', v);
  leading();
  plan.inert = !v;
  $('lead').setAttribute('aria-expanded', v);
  if (v) {
    for (const k in keys) keys[k] = 0;
    dialling();
    dial.focus({ preventScroll: true });
  } else if (plan.contains(document.activeElement) || document.activeElement == document.body) $('lead').focus({ preventScroll: true });
}
function dialling() {
  const d = dialled(+dial.value),
    L = LEVELS[zoneAt(d)];
  $('planTo').textContent = metres(d);
  $('planName').textContent = L.t;
  $('planWho').textContent = L.go;
  $('how').hidden = d <= GATES[0].d || (sub && !tech);
  dial.setAttribute('aria-valuetext', metres(d) + ', ' + L.t);
  dial.style.setProperty('--at', (dial.value / dial.max) * 100 + '%');
}
dial.max = (DIAL.length - 1) * 10;
dial.oninput = dialling;
$('marks').append(...DIAL.map(() => document.createElement('i')));
$('lead').onclick = () => planned(!plan.classList.contains('on'));
$('planShut').onclick = () => planned(false);
for (const q of plan.querySelectorAll('[name=pace]')) q.onchange = () => speed(+q.value);
$('take').onclick = () => {
  planned(false);
  away();
  sea.focus({ preventScroll: true });
  const to = dialled(+dial.value),
    how = to > GATES[0].d ? plan.querySelector('[name=how]:checked').value : null;
  lead(true, to, how);
  if (tech && how == 'sub') board('sub');
};
$('slower').onclick = () => speed(auto.s - 1);
$('faster').onclick = () => speed(auto.s + 1);
$('end').onclick = () => {
  planned(false);
  lead(false);
  sea.focus({ preventScroll: true });
};
$('halt').onclick = () => {
  auto.wait = !auto.wait;
  auto.rest = 0;
  leading();
};
$('deeper').onclick = () => {
  away();
  lead(true, +$('deeper').dataset.to);
  sea.focus({ preventScroll: true });
};
$('rise').onclick = () => {
  away();
  lead(true, 2);
  sea.focus({ preventScroll: true });
};
$('own').onclick = () => {
  away();
  lead(false);
  sea.focus({ preventScroll: true });
};
sea.addEventListener('pointerdown', () => {
  if (plan.classList.contains('on')) planned(false);
});
$('guided').onclick = () => {
  $('enter').click();
  setTimeout(() => planned(true), 1500);
};
$('guided').disabled = $('enter').disabled;
// two gestures, shown not told
function coach() {
  const h = $('hint');
  const step = () => {
    if (auto.on || plan.classList.contains('on')) {
      h.className.baseVal = '';
      return setTimeout(step, 600);
    }
    if (learn.look < 60) {
      h.className.baseVal = 'on look';
    } else if (learn.swim < 0.7) {
      h.className.baseVal = 'on hold';
    } else {
      h.className.baseVal = '';
      return;
    }
    setTimeout(step, 300);
  };
  step();
}
