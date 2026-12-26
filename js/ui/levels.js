// Depth: warnings, pressure, the two places that ask how you go on, and changing between diver and submarine.
// ---------- how deep will you go? At each level the dive stops and asks
const limit = () => (!sub ? GATES[0].d : tech ? TECH : BOTTOM);
let swapping = false;
// nothing stops you: the water just grows firm for a moment. Keep going down and you slip through; swim up and it lets you be
let sureness = 0,
  idleAsk = 0;
function offer() {
  if (ask || swapping || performance.now() < later) return;
  const g = GATES[sub ? 1 : 0];
  if (auto.on && auto.how && auto.to > g.d) return board(sub ? 'sub' : auto.how); // chosen in the plan already
  ask = 1;
  sureness = idleAsk = 0;
  away();
  hush1();
  $('askText').textContent = g.ask;
  $('askSafe').textContent = g.safe;
  $('goTech').hidden = sub;
  $('ask').inert = false;
  $('ask').classList.add('on');
  document.body.classList.add('heed');
  Sound.alert();
  leading();
}
// to keep going down is to answer. The guide waits for as long as you need
function asking(dt) {
  if (!ask) return;
  const down = keys.n || ((press.swim || keys.f) && fwd.y < -0.2);
  sureness = clamp(sureness + (down ? dt / 1.6 : -dt * 4), 0, 1);
  idleAsk = down || auto.on ? 0 : idleAsk + dt;
  $('sure').style.strokeDashoffset = 100 - sureness * 100;
  if (sureness >= 1) answer(sub ? 'sub' : 'tech');
  else if (idleAsk > 12 || (sub ? depthNow() : -me.p.y) < limit() - 0.9) answer(false);
}
function answer(how) {
  if (!ask) return;
  ask = null;
  $('ask').classList.remove('on');
  document.body.classList.remove('heed');
  if ($('ask').contains(document.activeElement)) sea.focus({ preventScroll: true });
  $('ask').inert = true;
  later = performance.now() + (how ? 0 : 2500);
  if (auto.on) {
    auto.how = how || null;
    if (!how) auto.to = limit();
  }
  leading();
  if (how) {
    Sound.pop();
    board(how);
  }
}
$('yes').onclick = () => answer('sub');
$('goTech').onclick = () => answer('tech');
// swapping in and out of the submarine happens behind a wall of bubbles
function change(fn) {
  if (swapping) return;
  swapping = true;
  stop = 0;
  hush1();
  burst(NB);
  document.body.classList.add('foam');
  setTimeout(
    () => {
      fn();
      if (!sub || tech) burst(NB);
      sown = 0;
      document.body.classList.remove('foam');
      swapping = false;
    },
    calm ? 250 : 900
  );
}
function board(how) {
  change(() => {
    const first = !sub;
    sub = true;
    tech = how == 'tech';
    if (!tech) bub.forEach(b => (b.r = 0)); // no bubbles come aboard
    want = 1;
    follow = null;
    if (first) {
      deep = 0;
      techMax = 0;
      me.p.set(0, -HOLD, 110);
      me.v.set(0, -0.4, 0);
      me.pitch = -0.1;
    }
    reefShown(false);
    U.uShadowOn.value = 0;
    dress();
    light(true);
  });
}
const diveSub = () => board('sub');
let techMax = 0;
const dress = () => {
  document.body.classList.toggle('blue', sub);
  document.body.classList.toggle('sub', sub && !tech);
  Sound.place(!sub ? 'reef' : tech ? 'loop' : 'cabin');
};
function ashore() {
  sub = tech = false;
  deep = 0;
  reefShown(true);
  shAt.set(1e3, 0, 0);
  dress();
  light(!!on.night);
}
function surfaceSub() {
  const far = tech && techMax > 60;
  change(() => {
    ashore();
    me.p.set(0, -35, 50.5);
    me.v.set(0, 0.5, 0);
    me.yaw = 0;
    me.pitch = 0.1;
    if (far) setTimeout(() => say('deco', { now: 1 }), 1500);
  });
}
// a warning is not a note: it is big, it comes with a sound, and it stays until you have had time to act
let warnT = 0,
  warned = null;
const hush1 = () => {
  clearTimeout(warnT);
  warned = null;
  $('warn').classList.remove('on');
  if (!ask) document.body.classList.remove('heed');
};
function warn(k, t, s, secs = 9) {
  clearTimeout(warnT);
  const fresh = warned != k;
  warned = k;
  if ($('warnText').textContent != t) $('warnText').textContent = t;
  if ($('warnMore').textContent != s) $('warnMore').textContent = s;
  $('warn').classList.toggle('count', k == 'stop');
  $('warn').classList.add('on');
  document.body.classList.add('heed');
  if (fresh) Sound.alert();
  if (secs) warnT = setTimeout(hush1, secs * 1e3);
}
const alarm = k => {
  if (told[k] || stop || ask) return;
  told[k] = 1;
  warn(k, ...WARN[k]);
};
$('warn').onclick = () => {
  if (!stop) hush1();
};
// what each depth is like, who lives there and who may go
let zone = 0,
  wasAt = 0,
  quickly = 0,
  said = -1e6;
const zoneAt = d => LEVELS.findLastIndex(l => d >= l.d);
// absolute pressure in bar. Fitted to the UNESCO 1983 formula: 1,000 bar of water is 9,713 m down
const bar = d => 1.013 + d * (0.1006 + d * 2.4e-7),
  bars = d => {
    const b = bar(d);
    return (b < 10 ? b.toFixed(1) : Math.round(b < 1000 ? b : b / 10) * (b < 1000 ? 1 : 10)).toLocaleString('en') + ' bar';
  };
const about = d => {
  const i = zoneAt(d),
    L = LEVELS[i];
  return {
    id: 'z' + i,
    level: 1,
    d,
    t: L.t,
    s: bars(d) + ' of pressure. ' + L.go,
    m: L.m,
    facts: [
      ['Pressure', bars(d) + '. ' + L.p],
      ['Lives here', L.live],
      ['Who goes', L.who],
      ['Water', Math.round(warmth(d)) + '°']
    ],
    u: L.u
  };
};
const present = (x, rest) => {
  slip(x, !box.classList.contains('open') || auto.on);
  if (auto.on && !auto.there && PACE[auto.s].r) {
    auto.rest = PACE[auto.s].r * rest;
    if (rest == 1) {
      clearTimeout(slipT);
      showMore(true);
    }
  }
};
$('gauge').onclick = () => {
  if (up1 && up1.level && box.classList.contains('open')) return away();
  slip({ ...about(depthNow()), kept: 1 }, 1);
  showMore(true);
};
function levels(d, dt) {
  const z = zoneAt(d);
  if (z > zone && !ask && !swapping) {
    zone = z;
    present(about(d), 1);
    if (sub) star(LEVELS[z].d);
  }
  if (sub && d > wasAt)
    for (const p of PASSED)
      if (wasAt < p.d && d >= p.d && !told['p' + p.d]) {
        told['p' + p.d] = 1;
        present({ ...p }, 0.6);
      }
  wasAt = d;
  if (sub) return;
  deepest = Math.max(deepest, d);
  if (d > 1.6 && d < 5) alarm('ears');
  if (Math.abs(d - COLD) < 0.7) say('cold', { now: 1 });
  if (d > 31.5) alarm('narc');
  // too fast: here everything runs quicker than life, so it speaks up only when you truly race
  quickly = Math.max(0, quickly + (me.v.y > 1.3 && d > 4 ? dt : -dt * 0.7));
  if (quickly > 1.6 && !stop && performance.now() - said > 4e4) {
    said = performance.now();
    warn('fast', ...WARN.fast);
  }
  if (!stop && deepest > 12 && d < 7 && d > 3 && !ask) {
    stop = 180;
    if (auto.on) auto.rest = 0;
  }
  if (stop) {
    const at = d >= 3 && d <= 7;
    if (d < 2.2) {
      stop = 0;
      deepest = 0;
      warn('skip', ...WARN.skip);
    } else if (d > 12) {
      stop = 0;
      hush1();
    } else {
      if (at) stop = Math.max(stop - dt * 10, 0); // shortcut: ten times real speed, so three minutes take 18 seconds; use the real time if this ever trains anyone
      $('left').style.strokeDashoffset = stop / 1.8;
      const s = Math.ceil(stop);
      $('clock').textContent = ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0');
      if (!stop) {
        deepest = 0;
        Sound.pop();
        warn('done', ...WARN.done, 4);
      } else warn('stop', WARN.stop[0], at ? WARN.stop[1] : d > 7 ? 'Come up to 5 metres.' : 'Go back down to 5 metres.', 0);
    }
  }
}
