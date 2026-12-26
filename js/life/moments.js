// Things that happen near you.
// ---------- moments. Every minute or so the reef does something, close to where you are. Never two at once, never the same twice running
let nextMoment = 28,
  lastMoment = '',
  busy = 0;
const ahead = (q, side = 0) => V(eye.x - Math.sin(me.yaw + side) * q, 0, eye.z - Math.cos(me.yaw + side) * q),
  wideOf = () => Math.acos(clamp(edge, -1, 1));
// nothing between you and it
const clear = p => {
  for (let t = 0.12; t < 0.93; t += 0.09) {
    const x = mix(eye.x, p.x, t),
      y = mix(eye.y, p.y + 0.12, t),
      z = mix(eye.z, p.z, t);
    if (floorAt(x, z) > y - 0.05) return false;
    let hit = 0;
    if (t < 0.85)
      around(x, z, o => {
        if (Math.hypot(o.p.x - x, o.y - y, o.p.z - z) < o.r * 0.85) hit = 1;
      });
    if (hit) return false;
  }
  return true;
};
const kuda = kindOf('kuda');
const MOMENTS = {
  // an octopus you have already looked straight at
  reveal() {
    const a = octo.find((o, i) => i < 2 && o.state == 0 && !inView(o.p, 14));
    if (!a) return 0;
    for (let i = 0; i < 160; i++) {
      const p = ahead(2 + rnd() * 6, (rnd() - 0.5) * 1.1);
      p.y = floorAt(p.x, p.z);
      const n = slope(p.x, p.z, 0.3);
      if (n.y < 0.34 || bed(p.x, p.z)[1] < 0.7 || eye.y - p.y > 6.5 || p.y > -3) continue;
      let c = 9;
      around(p.x, p.z, o => {
        if (o.s > 0.36) c = Math.min(c, Math.hypot(o.p.x - p.x, o.p.z - p.z) - o.s * 0.5);
      });
      if (c < 0.05 || !clear(p)) continue;
      a.p.copy(p);
      a.n.copy(n);
      a.t.set(p.x + (rnd() - 0.5) * 1.4, 0, p.z + (rnd() - 0.5) * 1.4);
      a.t.y = floorAt(a.t.x, a.t.z);
      a.n2 = slope(a.t.x, a.t.z, 0.3);
      a.home = { p: p.clone(), n: n.clone() };
      a.o = [1, 0, 0, a.ph];
      a.told = 0;
      a.state = 3;
      a.wait = 14;
      return 16;
    }
    return 0;
  },
  // a shark comes in from the side, twice through the thickest of the fish, and leaves
  shark() {
    const c = [];
    for (const s of shoals)
      if (s.id != 'bait' && s.id != 'trevally' && s.id != 'kamasu')
        for (let i = 0; i < s.list.length; i += 3) {
          const o = s.list[i],
            l = o.p.distanceTo(eye);
          if (l > 3.5 && l < 17 && inView(o.p, 17) && o.p.y > floorAt(o.p.x, o.p.z) + 0.4) c.push(o);
        }
    for (const a of agents)
      if ((a.k.way == 'hover' || a.k.way == 'school') && a.k.v && a.s < 0.35 && a.p.distanceTo(eye) > 3.5 && inView(a.p, 14)) c.push(a);
    if (c.length < 3) return 0;
    c.sort((a, b) => a.p.distanceTo(eye) - b.p.distanceTo(eye));
    const o = c[Math.min(c.length - 1, (rnd() * 4) | 0)],
      pack = env.night > 0.5 ? 3 : 1,
      side = rnd() < 0.5 ? 1 : -1;
    kindOf('blacktip')
      .filter(a => !a.go && !inView(a.p, FAR))
      .slice(0, pack)
      .forEach((a, i) => {
        const from = ahead(8 + i, side * (wideOf() + 0.35));
        from.y = Math.max(o.p.y + 1 + i * 0.5, floorAt(from.x, from.z) + 1);
        a.p.copy(from);
        a.fl = floorAt(from.x, from.z);
        a.v.set(0, 0, 0);
        a.f.subVectors(o.p, from).normalize();
        a.bite = 1;
        const hit = o.p.clone(),
          past = hit.clone().addScaledVector(w1.subVectors(hit, from).setY(0).normalize(), 4.5),
          back = hit.clone().add(V((rnd() - 0.5) * 2, 0.4, (rnd() - 0.5) * 2));
        for (const p of [hit, past, back]) p.y = Math.max(p.y, floorAt(p.x, p.z) + 0.8);
        const strike = () => {
          if (inView(a.p, 16) && clear(a.p)) {
            smoke(w0.copy(a.p).addScaledVector(a.f, 0.6), small ? 6 : 14, 0.03, [1.5, 1.6, 1.7], 0.5, 2.6);
            say('shark', { at: () => a.p });
          }
        };
        a.go = {
          p: hit,
          v: 4.2,
          r: 0.9,
          t: 9,
          then: () => {
            strike();
            a.go = {
              p: past,
              v: 4.4,
              r: 1,
              t: 5,
              then: () => {
                a.go = {
                  p: back,
                  v: 4.6,
                  r: 0.9,
                  t: 6,
                  then: () => {
                    strike();
                    a.go = {
                      p: from,
                      v: 2.6,
                      r: 2,
                      t: 12,
                      then: () => {
                        a.bite = 0;
                      }
                    };
                  }
                };
              }
            };
          }
        };
      });
    return 24;
  },
  // the ball of baitfish drifts in, and the jacks find it
  hunt() {
    const d = -eye.y;
    if (d < 4 || d > 24 || inView(ball, FAR + 4) || env.night > 0.6) return 0;
    const q = ahead(11),
      f = ahead(33);
    if (Math.hypot(q.x, q.z - 10) > 46) return 0;
    q.y = clamp(eye.y + 0.6, -20, -5);
    f.y = q.y;
    ballAt.copy(f);
    ball.copy(f);
    ballTo.copy(q);
    raidT = 38;
    return 40;
  },
  // two seahorses meet beside a coral and dance
  dance() {
    const d = -eye.y;
    if (d < 5 || d > 34 || kuda.some(a => a.p.distanceTo(eye) < 9)) return 0;
    let b = null;
    for (let i = 0; i < 14; i++) {
      const p = ahead(3.5 + rnd() * 5, (rnd() - 0.5) * 0.8);
      around(p.x, p.z, o => {
        if (
          ['fan', 'leather', 'xenia', 'finger', 'staghorn', 'scroll'].includes(o.id) &&
          o.s > 0.35 &&
          eye.y - o.p.y < 4 &&
          eye.y - o.p.y > -1.5
        ) {
          const l = Math.abs(o.p.distanceTo(eye) - 4.5);
          if ((!b || l < b.l) && o.p.distanceTo(eye) > 2.8) {
            const at = o.p.clone().addScaledVector(w1.subVectors(eye, o.p).setY(0).normalize(), o.s * 0.55 + 0.18);
            at.y = Math.max(o.y, floorAt(at.x, at.z) + 0.22);
            if (clear(at)) b = { at, l };
          }
        }
      });
    }
    if (!b) return 0;
    const at = b.at;
    kuda.forEach((a, i) => {
      a.dance = { at, t: 0, i };
      a.p.copy(at);
    });
    return 45;
  },
  // a cuttlefish walks on, wearing its moving stripes
  cuttle() {
    const a = kindOf('cuttle').find(a => !inView(a.p, FAR) && !a.go);
    if (!a) return 0;
    const f = ahead(6, (rnd() < 0.5 ? 1 : -1) * (wideOf() + 0.25)),
      q = ahead(3.6, (rnd() - 0.5) * 0.4);
    for (const p of [f, q]) p.y = floorAt(p.x, p.z) + 0.5;
    if (eye.y - q.y > 4 || q.y > eye.y + 0.4 || f.y > eye.y + 1 || -q.y > 28 || !clear(q)) return 0;
    a.p.copy(f);
    a.fl = floorAt(f.x, f.z);
    a.v.set(0, 0, 0);
    a.go = {
      p: q,
      v: 0.7,
      r: 0.4,
      t: 16,
      then: () => {
        a.t.copy(a.p);
        a.next = 1e9;
        setTimeout(() => (a.next = 0), 2e4);
      }
    };
    return 24;
  }
};
function waltz(a, dt, T) {
  const d = a.dance;
  d.t += dt;
  const w = T * 0.55 + d.i * 3.14159,
    R = 0.085 + 0.05 * Math.sin(T * 0.21),
    s = a.s;
  a.p.set(d.at.x + Math.cos(w) * R, d.at.y + Math.sin(T * 0.7 + d.i * 1.2) * 0.045, d.at.z + Math.sin(w) * R);
  X.set(-Math.cos(w), 0, -Math.sin(w));
  Z.crossVectors(X, UP).normalize();
  const lean = Math.sin(T * 0.9 + d.i) * 0.14;
  Y.copy(UP).addScaledVector(X, lean).normalize();
  Z.crossVectors(X, Y).normalize();
  X.crossVectors(Y, Z);
  a.M.makeBasis(X, Y, Z)
    .scale(w0.set(s, s, s))
    .setPosition(a.p);
  const b = 0.5 + 0.5 * Math.sin(T * 0.8);
  a.o = [1 + 0.55 * b, 1 + 0.35 * b, 1 - 0.1 * b, (a.ph += dt * 3)];
}
function moments(dt, T) {
  fright.length = 0;
  for (const a of kindOf('blacktip')) if (a.bite && a.go) fright.push(a.p);
  if (sub || !me.in || ask) return;
  busy -= dt;
  if (guest || busy > 0 || (nextMoment -= dt) > 0) return;
  const c = Object.keys(MOMENTS)
    .filter(k => k != lastMoment)
    .sort(() => rnd() - 0.5);
  if (!told.reveal) c.sort((a, b) => (b == 'reveal') - (a == 'reveal'));
  for (const k of c) {
    const t = MOMENTS[k]();
    if (t) {
      lastMoment = k;
      busy = t;
      nextMoment = 25 + rnd() * 45;
      return;
    }
  }
  nextMoment = 3;
}
function visit(dt, T) {
  if (!guest) {
    if (me.in && !sub && !ask && (nextGuest -= dt) < 0) nextGuest = busy <= 0 && invite() ? 55 + rnd() * 60 : 4;
    return;
  }
  const g = guest,
    { r } = g;
  g.s += r.v * dt;
  g.mesh.count = 0;
  let close = 99,
    head = g.list[0];
  for (const a of g.list) {
    a.p.copy(g.mid).addScaledVector(g.dir, g.s + a.off.x);
    a.p.x -= g.dir.z * a.off.z;
    a.p.z += g.dir.x * a.off.z;
    const need = floorAt(a.p.x + g.dir.x * 3, a.p.z + g.dir.z * 3) + a.s * 0.2 + 0.6;
    a.y =
      a.y == null
        ? Math.max(g.y + a.off.y, need)
        : mix(a.y, Math.min(Math.max(g.y + a.off.y, need), -a.s * 0.1 - 0.3), 1 - Math.exp(-dt * 1.2));
    a.p.y = a.y + Math.sin(T * 0.5 + a.ph) * 0.15;
    const l = a.p.distanceTo(eye);
    close = Math.min(close, l);
    X.copy(g.dir);
    X.y = clamp((need - a.p.y) * 0.05, -0.12, 0.2);
    X.normalize();
    a.f.copy(X);
    Z.crossVectors(X, UP).normalize();
    Y.crossVectors(Z, X);
    a.ph += dt * (r.len > 5 ? 1.1 : r.id == 'oceanmanta' ? 1.3 : r.v > 2.5 ? 6 : 2.2);
    if (l < FAR + 8)
      put(
        g.mesh,
        sM
          .makeBasis(X, Y, Z)
          .scale(w0.set(a.s, a.s, a.s))
          .setPosition(a.p),
        [1, 1, 1, a.ph]
      );
    if (inView(a.p, 20) && clear(a.p)) g.seen += dt;
  }
  done(g.mesh);
  w1.subVectors(head.p, eye);
  Sound.pass(clamp(w1.dot(right) / Math.max(w1.length(), 1), -1, 1), smooth(20, 3, close) * Math.min(1, 0.25 + r.len * 0.08));
  if (g.seen > 0.7 && !g.met) {
    g.met = 1;
    meet(r.id, head, true);
  }
  if (g.s > 32) {
    Sound.pass(0, 0);
    g.mesh.count = 0;
    g.mesh.visible = false;
    if (!g.met) {
      trip.missed.push([r.id, depthNow(), r.n]);
    }
    guest = null;
  }
}
