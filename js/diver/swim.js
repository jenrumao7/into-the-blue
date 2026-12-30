// You: looking, finning, breathing, and what your eyes make of the light.
// ---------- you
const me = { p: V(-9, -3.2, 17), v: V(0, 0, 0), yaw: -0.75, pitch: -0.2, vy: 0, vp: 0, in: false },
  fwd = V(0, 0, -1),
  right = V(1, 0, 0);
// what the visitor can switch, and where each one is on its way to
const on = { night: 0, rain: 0, murk: 0, glow: 0 },
  env = { night: 0, rain: 0, murk: 0, glow: 0 };
let flash = 0,
  bolt = 20;
// the thermocline: warm water lies on cold
// this dive, for the log. Kept in this browser only; without storage it simply starts at one again
const trip = { n: 1, far: 0, t: 0, max: 0, path: [], every: 1, met: new Map(), saw: new Set(), missed: [] },
  store = (() => {
    try {
      return JSON.parse(localStorage.getItem('reef-log')) || {};
    } catch (_) {
      return {};
    }
  })();
trip.n = (store.n | 0) + 1;
let ask = null,
  later = 0,
  deepest = 0,
  stop = 0,
  fall = 0;
const told = {};
const press = { id: null, x: 0, y: 0, sx: 0, sy: 0, t: 0, moved: false, swim: 0, lt: 0 },
  keys = {};
const RAD = () => (cam.fov * Math.PI) / 180 / innerHeight;
const learn = { look: 0, swim: 0 };
// looking closer: the view narrows onto the thing you chose and keeps it in sight as it moves
const ZOOM = 9;
let zoom = 1,
  want = 1,
  follow = null,
  pinch = null;
const fingers = new Map();
// close enough to fill about half your view with an animal, and never so close to a coral that it turns to mush
const most = () => {
  if (!follow) return 2.4;
  const t = Math.tan(((innerWidth > innerHeight ? 62 : 74) * Math.PI) / 360) * Math.min(1, cam.aspect);
  return clamp((1.05 * t * follow.p.distanceTo(eye)) / follow.s, 1.3, ZOOM);
};
const closer = (f, x = innerWidth / 2, y = innerHeight / 2) => {
  if (f > 1 && (!follow || want < 1.15)) follow = pick(x, y, 1, 1);
  want = clamp(want * f, 1, most());
};
const spread = () => {
  const [a, b] = [...fingers.values()];
  return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
};
// past either end the view still gives a little, and eases back when you let go
const give = z => (z > most() ? most() * Math.pow(z / most(), 0.15) : z < 1 ? Math.pow(z, 0.15) : z),
  grip = () => (pinch = { ...spread(), z: zoom });
const letGo = () => {
  fingers.clear();
  pinch = press.id = null;
  press.swim = me.vy = me.vp = 0;
  sea.classList.remove('look');
  for (const k in keys) keys[k] = 0;
};
sea.addEventListener('pointerdown', e => {
  sea.focus({ preventScroll: true });
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try {
    sea.setPointerCapture(e.pointerId);
  } catch (_) {}
  const gliding = Math.hypot(me.vy, me.vp) > 0.25;
  me.vy = me.vp = 0;
  if (fingers.size > 1) {
    press.id = null;
    press.swim = 0;
    if (fingers.size == 2) {
      grip();
      if (!follow || want < 1.15) follow = pick(pinch.x, pinch.y, 1, 1);
    }
    return;
  }
  press.id = e.pointerId;
  Object.assign(press, {
    x: e.clientX,
    y: e.clientY,
    sx: e.clientX,
    sy: e.clientY,
    at: performance.now(),
    t: performance.now(),
    lt: e.timeStamp,
    moved: gliding, // a touch that stops the view turning is not a tap
    rest: true,
    swim: 0
  });
  sea.classList.add('look');
});
sea.addEventListener('pointermove', e => {
  const g = fingers.get(e.pointerId);
  if (g) {
    g.x = e.clientX;
    g.y = e.clientY;
  }
  if (pinch) {
    want = give((pinch.z * spread().d) / pinch.d);
    return;
  }
  if (e.pointerId !== press.id) return;
  const dx = e.clientX - press.x,
    dy = e.clientY - press.y,
    dt = Math.max(e.timeStamp - press.lt, 4) / 1000,
    k = RAD();
  press.x = e.clientX;
  press.y = e.clientY;
  press.lt = e.timeStamp;
  press.at = performance.now();
  auto.eyes = 5;
  if (Math.hypot(e.clientX - press.sx, e.clientY - press.sy) > 9) {
    press.moved = true;
    follow = null;
  }
  me.yaw += dx * k;
  me.pitch = clamp(me.pitch + dy * k, -1.5, 1.5);
  me.vy = clamp(mix(me.vy, (dx * k) / dt, 0.4), -6, 6);
  me.vp = clamp(mix(me.vp, (dy * k) / dt, 0.4), -6, 6);
  learn.look += Math.abs(dx);
});
const lift = e => {
  fingers.delete(e.pointerId);
  if (pinch) {
    if (fingers.size > 1) grip();
    else {
      // one finger stays on the glass: it goes on looking round, but never taps or swims
      pinch = null;
      for (const [id, { x, y }] of fingers)
        Object.assign(press, { id, x, y, sx: x, sy: y, at: performance.now(), lt: e.timeStamp, moved: true, rest: false, swim: 0 });
    }
  }
  if (!fingers.size) sea.classList.remove('look');
  if (e.pointerId !== press.id) return;
  press.id = null;
  if (e.timeStamp - press.lt > 90 || calm) me.vy = me.vp = 0;
  if (e.type == 'pointerup' && !press.moved && performance.now() - press.t < 450) touch(e.clientX, e.clientY);
  press.swim = 0;
};
sea.addEventListener('pointerup', lift);
sea.addEventListener('pointercancel', lift);
sea.addEventListener('contextmenu', e => e.preventDefault());
sea.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    if (me.in)
      closer(Math.exp(clamp(-(e.deltaMode ? e.deltaY * 30 : e.deltaY) * (e.ctrlKey ? 0.01 : 0.0011), -0.16, 0.16)), e.clientX, e.clientY);
  },
  { passive: false }
);
const MOVE = {
    ArrowUp: 'f',
    KeyW: 'f',
    ArrowDown: 'b',
    KeyS: 'b',
    ArrowLeft: 'l',
    ArrowRight: 'r',
    KeyA: 'a',
    KeyD: 'd',
    Space: 'u',
    KeyE: 'u',
    KeyC: 'n',
    KeyQ: 'n',
    PageUp: 'pu',
    PageDown: 'pd'
  },
  SIGN = { '+': 'zi', '=': 'zi', '-': 'zo', _: 'zo' }; // signs move between keyboards, so they go by what is printed on them
// buttons that act for as long as they are held; a tap, or a click from a keyboard or screen reader, gives one nudge
const hold = (id, k, nudge) => {
  const b = $(id),
    off = () => {
      keys[k] = 0;
    };
  b.addEventListener('pointerdown', e => {
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    keys[k] = 1;
    nudge();
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off);
  b.addEventListener('click', e => {
    if (!e.detail) nudge();
  });
  b.addEventListener('contextmenu', e => e.preventDefault());
};
hold('up', 'u', () => (me.v.y += 0.4));
hold('down', 'n', () => (me.v.y -= 0.4));
hold('closer', 'zi', () => closer(1.35));
hold('wider', 'zo', () => closer(1 / 1.35));
addEventListener('keydown', e => {
  if (!me.in || $('book').open || (e.target.tagName == 'BUTTON' && e.code == 'Space') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (ask && !sub && e.code == 'KeyT') return answer('tech');
  if (ask && (e.code == 'KeyY' || e.code == 'KeyN')) return answer(e.code == 'KeyY' && 'sub');
  if (e.target.tagName == 'INPUT' && e.code != 'Escape') return;
  if (e.code == 'KeyM' && up1) return showMore(!box.classList.contains('open'));
  if (e.code == 'Escape' && $('plan').classList.contains('on')) return planned(false);
  if (e.code == 'Escape' && warned && !stop && !box.classList.contains('open')) return hush1();
  if (e.code == 'Escape' && up1) return away();
  if (e.code == 'KeyI') return $('gauge').click();
  if (e.code == 'KeyG') return planned(!$('plan').classList.contains('on'));
  if (e.code == 'KeyP' && auto.on) return $('halt').click();
  if (e.code == 'KeyF') return $('torch').click();
  if (e.code == 'Enter' && e.target == sea) return touch(innerWidth / 2, innerHeight / 2, 1);
  if (e.key == '0' || e.key == 'Escape') want = 1;
  const m = MOVE[e.code] || SIGN[e.key];
  if (m) {
    if (m == 'zi' && !keys.zi) closer(1.12);
    keys[m] = 1;
    e.preventDefault();
  }
});
addEventListener('keyup', e => {
  const m = MOVE[e.code] || SIGN[e.key];
  if (m) keys[m] = 0;
});
addEventListener('blur', letGo);

// you are not a ghost: corals and boulders ease you round them, so your face never ends up inside one
const was = V(0, 0, 0); // where you were about a second ago: jitter against a coral is not progress
let moved = 0,
  wedged = 0; // caught between two of them: let go, and slip past
function bump(dt) {
  if (sub) return;
  const hold = 1 - smooth(0.5, 1.4, wedged);
  around(me.p.x, me.p.z, o => {
    const x = me.p.x - o.p.x,
      y = me.p.y - o.y,
      z = me.p.z - o.p.z,
      l = Math.hypot(x, y, z) || 1,
      q = o.r + 0.55 - l;
    if (q > 0 && o.s > 0.25) {
      const k = Math.min(q * hold * dt * 6, 2.5 * dt) / l;
      me.p.x += x * k;
      me.p.y += Math.max(y, l * 0.35) * k;
      me.p.z += z * k;
      const into = (me.v.x * x + me.v.y * y + me.v.z * z) / l;
      if (into < 0 && hold > 0.5) {
        me.v.x -= (x / l) * into * 0.6;
        me.v.y -= (y / l) * into * 0.6;
        me.v.z -= (z / l) * into * 0.6;
      }
    }
  });
}
let clamber = 0;
// whatever turns your head for you does it like a neck: it speeds up, slows down and never snaps. Your own hand on the view is always direct
const neck = { y: 0, p: 0, ty: 0, tp: 0 },
  face = (w, k) => {
    const a = Math.atan2(-w.x, -w.z) - me.yaw;
    neck.ty += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, k);
  };
function turnHead(dt) {
  const k = 1 - Math.exp(-dt * 2.5);
  neck.y = mix(neck.y, clamp(neck.ty / dt, -0.5, 0.5), k);
  neck.p = mix(neck.p, clamp(neck.tp / dt, -0.3, 0.3), k);
  if (press.id != null) neck.y = neck.p = 0;
  me.yaw += neck.y * dt;
  me.pitch = clamp(me.pitch + neck.p * dt, -1.5, 1.5);
  neck.ty = neck.tp = 0;
}
// your eyes float a moment behind your body, so a nudge from a coral or the sand reaches you as a glide
const head = V(0, 0, 0),
  lag = V(0, 0, 0);
function float(dt) {
  if (head.distanceTo(me.p) > 1.5 || sub) {
    head.copy(me.p);
    lag.copy(me.p);
  } else {
    const k = 1 - Math.exp(-dt * 13);
    lag.lerp(me.p, k);
    head.lerp(lag, k);
    head.y = Math.max(head.y, floorAt(head.x, head.z) + 0.3);
  }
}
// the way deeper sometimes crosses a sill: see it coming and rise over it
const onward = out => {
  if (!deeper(me.p.x, me.p.z, out)) return false;
  for (const q of [0.8, 1.8])
    if (floorAt(me.p.x + out.x * q, me.p.z + out.z * q) > me.p.y - 0.7) {
      clamber = Math.max(clamber, 1);
      break;
    }
  if (clamber > 0 && me.v.y < 0.2) me.v.y = 0.2;
  return true;
};
// only your own fins change your depth. A wall turns you aside; it never carries you up it
// caught behind a ridge while trying to get somewhere: go over it, unhurried
function footing(dt, x0, y0, z0, rise) {
  const p = me.p;
  let left = 2.5 * dt;
  clamber = rise < 1 ? 0 : wedged > 0.5 && p.y - floorAt(p.x, p.z) < 1.6 ? 2.6 : Math.max(0, clamber - dt);
  p.y = Math.min(p.y, y0 + rise * dt);
  for (let i = 0; i < 3; i++) {
    const ax = p.x + fwd.x * 0.5,
      az = p.z + fwd.z * 0.5,
      a = floorAt(ax, az) > floorAt(p.x, p.z),
      x = a ? ax : p.x,
      z = a ? az : p.z,
      up = floorAt(x, z) + 0.75 - p.y;
    if (up <= 0) break;
    const n = slope(x, z, 0.6),
      h = Math.hypot(n.x, n.z),
      grade = h / n.y;
    if (grade > 0.6 && clamber <= 0) {
      const push = Math.min(up / grade + 0.01, left),
        k = push / h,
        into = (me.v.x * n.x + me.v.z * n.z) / h / h;
      left -= push;
      p.x += n.x * k;
      p.z += n.z * k;
      if (into < 0) {
        me.v.x -= n.x * into;
        me.v.z -= n.z * into;
      }
    } else {
      p.y += Math.min(up, Math.max(rise > 8 ? 1.6 : rise, 0.4) * dt);
      if (me.v.y < 0) me.v.y *= 0.5;
      break;
    }
  }
  if (clamber > 0 && p.y < floorAt(p.x, p.z) + 1.6) p.y = Math.max(p.y, Math.min(y0 + 0.9 * dt, floorAt(p.x, p.z) + 1.6));
  if (p.y < floorAt(p.x, p.z) + 0.3 && y0 >= floorAt(x0, z0) + 0.29) {
    p.x = x0;
    p.z = z0;
    p.y = Math.max(p.y, floorAt(x0, z0) + 0.3);
  }
}
let mine = false,
  stroke = 0;
const breath = { len: 6.6, t: 0, phase: 0 };
function swim(dt, T) {
  if (
    press.id != null &&
    press.rest &&
    !press.swim &&
    !(auto.on && !auto.there && !auto.wait) &&
    performance.now() - press.at > (press.moved ? 550 : 260)
  )
    press.swim = 1; // look round, then rest your finger where you want to go
  if (press.id == null && !calm) {
    me.yaw += me.vy * dt;
    me.pitch = clamp(me.pitch + me.vp * dt, -1.5, 1.5);
    const f = Math.exp(-dt * 4.2);
    me.vy *= f;
    me.vp *= f;
  }
  me.yaw += ((keys.l || 0) - (keys.r || 0)) * dt * 1.15;
  me.pitch = clamp(me.pitch + ((keys.pu || 0) - (keys.pd || 0)) * dt * 0.8, -1.5, 1.5);
  if (keys.zi || keys.zo) want = want * Math.exp(((keys.zi || 0) - (keys.zo || 0)) * dt * 1.1);
  if (!pinch) want = clamp(want, 1, most());
  const z0 = zoom;
  zoom *= Math.pow(want / zoom, calm || pinch ? 1 : 1 - Math.exp(-dt * 4.5));
  if (Math.abs(zoom - z0) > 1e-4) lens();
  if (want < 1.02 && zoom < 1.1) follow = null;
  if (follow) {
    w1.subVectors(follow.p, eye);
    const r = w1.length(),
      k = (1 - Math.exp(-dt * 5)) * smooth(1, 1.6, zoom),
      a = Math.atan2(-w1.x, -w1.z) - me.yaw;
    if (r > FAR) follow = null;
    else {
      me.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * k;
      me.pitch += (clamp(Math.asin(w1.y / r), -1.5, 1.5) - me.pitch) * k;
      me.vy = me.vp = 0;
    }
  }
  fwd.set(-Math.sin(me.yaw) * Math.cos(me.pitch), Math.sin(me.pitch), -Math.cos(me.yaw) * Math.cos(me.pitch));
  right.set(Math.cos(me.yaw), 0, -Math.sin(me.yaw));
  const go = me.in ? (press.swim || 0) + (keys.f || 0) - (keys.b || 0) : 0,
    side = (keys.d || 0) - (keys.a || 0),
    up = (keys.u || 0) - (keys.n || 0),
    sx = me.p.x,
    sy = me.p.y,
    sz = me.p.z;
  if (keys.l || keys.r || keys.pu || keys.pd) auto.eyes = 5;
  // kick, then glide: one push of the fins every two seconds or so, and the water slows you in between
  stroke += go ? dt : -stroke;
  const kick = calm ? 1 : 0.82 + 0.42 * Math.pow(Math.max(Math.sin(stroke * 2.7 + 0.5), 0), 1.4);
  me.v.addScaledVector(fwd, clamp(go, -1, 1) * (go < 0 ? 1 : 2.35) * kick * dt).addScaledVector(right, side * 1.1 * dt);
  me.v.y += up * (up < 0 ? 2.7 : 1.05) * dt;
  if (go) learn.swim += dt;
  if (go && !pinch) want = mix(want, 1, 1 - Math.exp(-dt * 1.6)); // swim off and your eyes open wide again

  me.v.multiplyScalar(Math.exp(-dt * 1.05));
  if (!up && !go) me.v.y *= Math.exp(-dt * (sub ? 4 : 1.6)); // let go and you hang where you are
  mine = !!(go || side || up);
  if (mine && auto.on) {
    if (auto.there) lead(false);
    else if (!auto.wait && !ask) {
      auto.wait = true;
      leading();
    }
  }
  const led = guide(dt);
  const r = Math.hypot(me.p.x, me.p.z - 10);
  if (r > 50 && !sub) {
    const f = (r - 47) * 0.16 * dt;
    me.v.x -= (me.p.x / r) * f * 3;
    me.v.z -= ((me.p.z - 10) / r) * f * 3;
  } // a gentle current brings you back
  me.p.addScaledVector(me.v, dt);
  tides(dt);
  fall = 0;
  flowAt(me.p, T, run);
  U.uFlow.value.lerp(run, 1 - Math.exp(-dt * 0.8));
  if (me.in && !sub) {
    w2.copy(U.uFlow.value).multiplyScalar(!auto.on ? 1 : auto.wait ? 0 : 0.3);
    if (me.p.y - floorAt(me.p.x, me.p.z) < 2.4) {
      const n = slope(me.p.x, me.p.z, 1),
        q = n.x * n.x + n.z * n.z,
        k = w2.x * n.x + w2.z * n.z;
      if (k < 0 && q > 0.004) {
        w2.x -= (n.x * k) / q;
        w2.z -= (n.z * k) / q;
      }
    }
    me.p.addScaledVector(w2, dt);
    if (tide != 3) trip.far += Math.min(U.uFlow.value.length(), moved) * dt;
    gone.value.addScaledVector(U.uFlow.value, dt);
  }
  // close to the reef a diver keeps to its shape: swim level and the slope takes you down, or up and over
  if (go > 0 && !sub) {
    const h = me.p.y - floorAt(me.p.x, me.p.z),
      sp = Math.hypot(me.v.x, me.v.z),
      n = 1.8 / Math.max(sp, 0.05),
      t = clamp((floorAt(me.p.x + me.v.x * n, me.p.z + me.v.z * n) - floorAt(me.p.x, me.p.z)) / 1.8, -1.1, 1.1);
    me.p.y += t * sp * dt * smooth(4.6, 1.6, h) * (t < 0 ? smooth(0.35, 0.05, fwd.y) : smooth(-0.25, -0.05, fwd.y));
  }
  if (sub) {
    const was = deep,
      d = deep + HOLD,
      rate = Math.max(1.6, d * (me.v.y > 0 ? 0.3 : 0.16));
    me.p.y = -HOLD;
    deep = Math.min(deep - me.v.y * rate * dt, limit() - HOLD);
    if (me.v.y < -0.03 && deep - was < -me.v.y * rate * dt - 1e-4) {
      fall = deep - was;
      me.v.y = 0;
      if (tech) offer();
    }
    if (deep < 0 && !swapping) surfaceSub();
    deep = Math.max(deep, -2);
    fall = deep - was;
  } else if (me.in && me.p.y < -limit()) {
    me.p.y += (-limit() - me.p.y) * Math.min(1, dt * 6);
    if (me.v.y < -0.03) offer();
    me.v.y = Math.max(me.v.y, 0);
  }
  moved = was.distanceTo(me.p);
  if (moved > 3) was.copy(me.p);
  const pushed = go > 0 || keys.n || led ? 0.45 : U.uFlow.value.length() * 0.35;
  wedged = clamp(wedged + (pushed > 0.05 && !ask && moved < pushed ? dt : -dt * 0.8), 0, 2.2);
  was.lerp(me.p, 1 - Math.exp(-dt));
  // going down when you are already on the bottom: the reef leads you to where it falls away
  if (
    !sub &&
    me.in &&
    !ask &&
    (keys.n || (go > 0 && fwd.y < -0.3)) &&
    me.p.y < floorAt(me.p.x, me.p.z) + (clamber > 0 ? 3.75 : 0.95) &&
    onward(w3)
  ) {
    me.v.addScaledVector(w3, dt * (keys.n ? 3.2 : 2.4));
    if (!follow && (keys.n ? press.id == null : 1)) face(w3, dt * (keys.n ? 0.9 : 0.5));
  }
  turnHead(dt);
  bump(dt);
  if (!sub) footing(dt, sx, sy, sz, up > 0 || (go > 0 && fwd.y > 0.1) ? 9 : go > 0 || keys.n || led ? 1 : Math.max(me.v.y, 0) + 0.05);
  if (me.p.y > -0.9) {
    me.p.y += (-0.9 - me.p.y) * Math.min(1, dt * 4);
    if (me.v.y > 0) me.v.y *= 0.6;
  }
  // breathing lifts and lowers you
  const ph0 = breath.phase;
  breath.t += dt;
  breath.phase = (breath.t / breath.len) % 1;
  const b = breath.phase;
  if (!sub || tech) {
    if (ph0 > b) Sound.inhale(breath.len * 0.33);
    if (ph0 < 0.44 && b >= 0.44) Sound.exhale(breath.len * 0.44);
    if (me.in && !sub && b > 0.44 && b < 0.88)
      for (
        let n = dt * (small ? 170 : 380) * Math.sin(((b - 0.44) / 0.44) * 3.14) * (0.35 + 0.65 * Math.max(0, Math.sin(T * 9)));
        n > 0;
        n--
      )
        if (rnd() < n) puff();
  }
  if (tech && me.v.y > 0.15 && rnd() < dt * 9) puff(); // a rebreather lets go of gas only on the way up
  const bob = calm || (sub && !tech) ? 0 : (b < 0.42 ? smooth(0, 0.42, b) : 1 - smooth(0.46, 1, b)) * 0.05,
    surge = calm || sub ? 0 : Math.exp(me.p.y * 0.09) * 0.45;
  float(dt);
  eye.set(head.x + Math.sin(T * 0.62) * 0.1 * surge, head.y + bob, head.z + Math.sin(T * 0.55 + 1) * 0.13 * surge);
  cam.position.copy(eye);
  const rock = calm || sub ? 0 : Math.min(0.45, U.uFlow.value.length() * 0.5);
  cam.rotation.set(
    me.pitch + (calm ? 0 : Math.sin(T * 0.47) * 0.006 + bob * 0.05 + Math.sin(T * 1.13) * 0.007 * rock) / zoom,
    me.yaw + (calm ? 0 : Math.sin(T * 0.31) * 0.008) / zoom,
    calm
      ? 0
      : Math.sin(T * 0.39) * 0.009 -
          clamp(me.vy, -1, 1) * 0.02 +
          Math.sin(T * 0.83 + 1) * 0.02 * rock +
          (go > 0 ? Math.sin(stroke * 2.7) * 0.004 : 0)
  );
  cam.updateMatrixWorld();
  cam.getWorldDirection(look);
}
// eyes adjust to the dark, and part-way to the blue: divers judge colours better than the light alone would allow, but not perfectly (Emmerson)
const CONES = [
    [0.3139, 0.6395, 0.0465],
    [0.1554, 0.7579, 0.0867],
    [0.0178, 0.1094, 0.8726]
  ],
  ADAPT = 0.8;
const LAMP = 6;
let glow = 0;
const gain = V(1, 1, 1);
function see(dt, now) {
  const d = Math.max(depthNow(), 0.3);
  U.uDepth.value = d;
  U.uDeep.value = deep;
  for (const k in env) env[k] = now ? +on[k] : env[k] + (on[k] - env[k]) * (1 - Math.exp(-dt * 2.2));
  if (env.rain > 0.6 && env.night > 0.6 && !sub && !calm && (bolt -= dt) < 0) {
    bolt = 18 + rnd() * 25;
    flash = 0.16;
    setTimeout(() => Sound.thunder(), 900 + rnd() * 1500);
  }
  flash *= Math.exp(-dt * 3.2);
  const day = (U.uDay.value = mix(1, 0.011, env.night) + flash);
  U.uRain.value = env.rain;
  U.uMurk.value = env.murk;
  const green = bloom(d),
    dim = 1 + 2.6 * env.murk + 0.7 * green;
  U.KV.value.set(KV[0] * dim, KV[1] * dim, KV[2] * dim * (1.25 + 0.5 * green));
  // eyes can only open so far: past the last daylight, and at night, it stays dark
  const lum = d => 0.22 * Math.exp(-KD[0] * d) + 0.68 * Math.exp(-KD[1] * d) + 0.1 * Math.exp(-KD[2] * d),
    dd = Math.min(d, 45),
    w = KD.map(k => Math.exp(-k * dd)),
    l = lum(dd),
    e = 1.18 * Math.pow(Math.max(lum(d) * day * (1 - 0.3 * env.rain), 0.1), -0.8) * (1 - 0.5 * smooth(0.2, 0.95, look.y) * day),
    adapt = ADAPT * (1 - 0.8 * Math.max(env.night, smooth(45, 120, d)));
  w1.set(...CONES.map(c => e * Math.pow(l / (c[0] * w[0] + c[1] * w[1] + c[2] * w[2]), adapt)));
  gain.lerp(w1, now ? 1 : 1 - Math.exp(-dt * 1.4));
  U.uGain.value.copy(gain);
  // the torch is in your right hand: it points where you look, a moment later
  let far = follow ? follow.p.distanceTo(eye) : 9;
  for (let q = 0.4; q < far; q += 0.4)
    if (eye.y + look.y * q < floorAt(eye.x + look.x * q, eye.z + look.z * q)) {
      far = q;
      break;
    }
  glow +=
    ((torch ? (((sub && !tech ? 1.5 : 1) * LAMP) / Math.pow(e, 0.8)) * clamp(0.1 + far * far * 0.045, 0.13, 1.6) : 0) - glow) *
    (now ? 1 : Math.min(1, dt * (torch ? 6 : 14)));
  const g = env.glow;
  U.uFluo.value = g;
  U.uTorch.value.set(mix(1, 0.02, g), mix(0.98, 0.06, g), mix(0.93, 0.9, g)).multiplyScalar(glow);
  stir.value =
    Math.max(env.night * 0.9, smooth(150, 500, d)) * clamp(0.05 + Math.min(me.v.length() + Math.abs(me.vy) * 0.3, 1.6) * 0.38, 0, 0.6);
  U.uLamp.value.copy(eye).addScaledVector(right, 0.24);
  U.uLamp.value.y -= 0.22;
  w2.copy(eye)
    .addScaledVector(look, follow ? Math.max(1, follow.p.distanceTo(eye)) : 4)
    .sub(U.uLamp.value)
    .normalize();
  U.uAim.value.lerp(w2, now ? 1 : 1 - Math.exp(-dt * 9)).normalize();
}
