// Great schools.
// ---------- great schools: each fish has a place in a moving shape, and the shape opens around a diver
const shoals = [];
{
  const N = small ? 0.6 : 1;
  // a tornado of trevally at the edge of the drop-off, and a river of snapper that winds between the coral heads
  const way = [];
  for (let i = 0; i < 240; i++) {
    const a = (i / 240) * 6.283,
      x = -2 + Math.cos(a) * (15 + 2.5 * Math.sin(a * 3)),
      z = 17 + Math.sin(a) * (11 + 2 * Math.cos(a * 2));
    way.push(V(x, floorAt(x, z) + 1.7, z));
  }
  for (let k = 0; k < 3; k++) {
    const y = way.map(p => p.y);
    way.forEach((p, i) => {
      let m = -99,
        s = 0;
      for (let j = -9; j <= 9; j++) {
        const q = y[(i + j + 240) % 240];
        m = Math.max(m, q);
        s += q;
      }
      p.y = k ? s / 19 : m;
    });
  }
  const add = (id, n, len, at, own) => {
    const f = fishes.find(f => f.id == id),
      m = f ? f.near.material : hide(id);
    n = Math.round(n);
    shoals.push({
      id,
      at,
      near: crowd(shape[id].near, m, 30),
      far: crowd(shape[id].far, m, n),
      list: Array.from({ length: n }, (_, i) => ({
        id,
        p: V(0, -20, 0),
        s: len * (0.85 + rnd() * 0.3),
        u: (i + rnd()) / n,
        a: rnd() * 6.283,
        b: Math.sqrt(rnd()),
        c: rnd(),
        ...(own ? own(i) : {})
      }))
    });
  };
  add('trevally', Math.round(600 * N), 0.58, (o, T, p, f) => {
    const h = o.c * 8.5,
      R = 2.2 + h * 0.24 + o.b * 1.5,
      w = o.a + T * (0.62 / R) * 2.2,
      sway = Math.sin(T * 0.11) * 2;
    p.set(-4 + Math.cos(w) * R + sway + Math.sin(h * 0.5 + T * 0.2) * 0.6, -18.5 + h * 1.2, 43.5 + Math.sin(w) * R);
    f.set(-Math.sin(w), 0.05 * Math.sin(o.a * 3), Math.cos(w));
  });
  add('snapper', Math.round(330 * N), 0.25, (o, T, p, f) => {
    const u = ((o.u * 0.34 + T * 0.0042) % 1) * 240,
      i = u | 0,
      g = u - i,
      A = way[i],
      B = way[(i + 1) % 240];
    f.subVectors(B, A).normalize();
    const r = (0.25 + 0.75 * o.b) * 1.15 * (0.65 + 0.35 * Math.sin(o.u * 23)),
      w = o.a + Math.sin(T * 0.3 + o.c * 9) * 0.4;
    p.lerpVectors(A, B, g).add(w0.set(-f.z * Math.cos(w) * r, Math.sin(w) * r * 0.7, f.x * Math.cos(w) * r));
  });
  // clouds that hang off the drop-off, down the canyon and round the blue hole, all the way to 42 m
  // each kind keeps to a handful of favourite corners, so you meet clouds of them and not a thin sprinkle
  const ledge = (lo, hi, many, R) => {
    const at = [];
    for (let i = 0; i < 4000 && at.length < many; i++) {
      const [x, z] = edgeSpot(),
        y = floorAt(x, z);
      if (-y > lo && -y < hi && at.every(q => Math.hypot(q[0] - x, q[1] - z) > 8)) at.push([x, z]);
    }
    return i => {
      const q = at[i % at.length] || [0, 46],
        a = rnd() * 6.28,
        r = Math.sqrt(rnd()) * R,
        x = q[0] + Math.cos(a) * r,
        z = q[1] + Math.sin(a) * r,
        y = floorAt(x, z),
        n = slope(x, z, 0.8);
      return {
        h: V(x, y, z)
          .addScaledVector(n, 0.3 + rnd() * 1.1)
          .add(V(0, rnd() * 0.7, 0)),
        n
      };
    };
  };
  const hang = (R, V0) => (o, T, p, f) => {
    const w = T * V0 + o.a * 3;
    p.copy(o.h).addScaledVector(o.n, R * o.c);
    p.x += Math.sin(w) * 0.35;
    p.y += Math.sin(w * 1.7 + o.a) * 0.18;
    p.z += Math.cos(w * 0.8) * 0.3;
    f.set(Math.cos(w), 0, -Math.sin(w * 0.8) * 0.8);
    const q = U.uFlow.value;
    if (q.lengthSq() > 0.02) f.addScaledVector(q, -2);
  };
  add('lyretail', 1000 * N, 0.135, hang(0.6, 0.5), ledge(11, 42, 18, 2.4));
  add('redtooth', 640 * N, 0.24, hang(4, 0.3), ledge(15, 42, 10, 5));
  add('klein', 90 * N, 0.13, hang(1.2, 0.25), ledge(14, 42, 11, 2.5));
  add('naso', 80 * N, 0.34, hang(2.4, 0.2), ledge(10, 40, 7, 4));
  // the canyon is a street: fish all the way down both walls, busiest where the current is
  add('lyretail', 650 * N, 0.135, hang(0.7, 0.5), () => {
    const z = 6 + rnd() * 42,
      x = canyonX(z) + (rnd() < 0.5 ? -1 : 1) * (1.2 + rnd() * 4.5),
      y = floorAt(x, z),
      n = slope(x, z, 0.8);
    return {
      h: V(x, y, z)
        .addScaledVector(n, 0.25 + rnd() * 0.9)
        .add(V(0, rnd() * 0.5, 0)),
      n
    };
  });
  add('chromis', 420 * N, 0.11, hang(1.1, 0.45), () => {
    const z = 42 + rnd() * 10,
      x = (rnd() - 0.5) * 60,
      y = floorAt(x, z),
      n = slope(x, z, 0.8);
    return { h: V(x, y, z).addScaledVector(n, 0.3 + rnd() * 1.3), n };
  });
  // jacks turning slowly in the blue hole
  add('trevally', 230 * N, 0.55, (o, T, p, f) => {
    const w = o.a + T * 0.17,
      R = 1.6 + o.b * 3.6;
    p.set(HOLE[0] + Math.cos(w) * R, -20 - o.c * 15 + Math.sin(T * 0.2 + o.a * 2) * 0.4, HOLE[1] + Math.sin(w) * R);
    f.set(-Math.sin(w), 0.03, Math.cos(w));
  });
  // barracuda stacked in the blue off the edge, all facing the same way
  add('kamasu', 190 * N, 0.72, (o, T, p, f) => {
    const w = o.a + T * 0.1,
      R = 2 + o.b * 3.4;
    p.set(19 + Math.cos(w) * R, -30 + (o.c - 0.5) * 8 + Math.sin(T * 0.3 + o.a) * 0.3, 50 + Math.sin(w) * R * 0.8);
    f.set(-Math.sin(w), 0.02, Math.cos(w));
  });
  // the bait ball, and the jacks that want it
  add('bait', 1400 * N, 0.15, (o, T, p, f) => {
    const w = o.a + T * (0.55 + 0.25 * (1 - o.b)),
      h = (o.c - 0.5) * 2,
      q = Math.sqrt(1 - h * h * 0.9) * o.b,
      s = 1 + 0.22 * Math.sin(T * 0.35);
    const j = 1 + 0.26 * Math.sin(w * 2 + h * 3 - T * 0.7) + 0.14 * Math.sin(w * 5 + h * 4 + o.a * 2);
    p.set(
      ball.x + Math.cos(w) * q * 1.9 * s * j,
      ball.y + (h * 1.3) / s + Math.sin(w * 2 + T * 0.6) * 0.18,
      ball.z + Math.sin(w) * q * 1.8 * s * j
    );
    f.set(-Math.sin(w), 0.12 * Math.cos(w * 2), Math.cos(w));
  });
  add('trevally', 6, 0.8, (o, T, p, f) => {
    const i = shoals[shoals.length - 1].list.indexOf(o),
      w = chase + i * 1.05,
      g = 1 - raid * 0.65,
      c = 1.2 + i * 0.05;
    for (let q = 1; q >= 0; q--) {
      const u = w + q * 0.05,
        R = 7.5 - raid * 1.2;
      X.set(
        Math.sin(u * c) * R,
        Math.sin(u * 0.7 + i) * (1.2 - 0.6 * raid),
        (g * Math.cos(u * c) + (1 - g) * Math.sin(2 * u * c) * 0.45) * R
      );
      if (q) f.copy(X);
      else {
        f.sub(X);
        p.copy(ball).add(X);
        p.y = Math.max(p.y, floorAt(p.x, p.z) + 0.6);
      }
    }
  });
}
const ball = V(0, -7, 14),
  ballAt = V(-1, -6.5, 15),
  ballTo = ballAt.clone();
let raidT = 0,
  chase = 0,
  raid = 0;
function shoalsLive(dt, T) {
  w1.subVectors(ballTo, ballAt);
  {
    const l = w1.length();
    if (l > 0.05) ballAt.addScaledVector(w1, Math.min(1, (dt * 1.7) / l));
  }
  ball.set(ballAt.x + Math.sin(T * 0.045) * 2, 0, ballAt.z + Math.cos(T * 0.037) * 2);
  ball.y = mix(ball.y, Math.max(ballAt.y, floorAt(ball.x, ball.z) + 2.6), Math.min(1, dt));
  raidT -= dt;
  const on = raidT > 0 && raidT < 22;
  raid = mix(raid, +on, 1 - Math.exp(-dt * 1.5));
  chase += dt * mix(0.16, 0.85, raid);
  const jacks = shoals[shoals.length - 1].list;
  for (const s of shoals) {
    s.near.count = s.far.count = 0;
    const prey = s.id == 'bait' && raid > 0.05;
    for (const o of s.list) {
      s.at(o, T, o.p, X);
      if (prey)
        for (const j of jacks) {
          w0.subVectors(o.p, j.p);
          const q = w0.length();
          const R = 0.8 + 0.8 * o.c;
          if (q < R) o.p.addScaledVector(w0, ((R - q) * 0.7 * raid) / Math.max(q, 0.25));
        } // the ball opens around each hunter
      for (const f of fright) {
        w0.subVectors(o.p, f);
        const q = w0.length();
        if (q < 2.6 && q > 0.01) {
          o.sc = Math.max(o.sc || 0, 1 - q / 2.6);
          (o.dir || (o.dir = V(0, 0, 0))).copy(w0).multiplyScalar(1 / q);
        }
      }
      if (o.sc > 0.01) {
        o.p.addScaledVector(o.dir, o.sc * 1.5);
        X.lerp(o.dir, Math.min(1, o.sc * 1.6));
        o.sc *= Math.exp(-dt * 1.1);
      } // a flinch that spreads, then closes again
      d3.subVectors(o.p, eye);
      let r = d3.length();
      if (r < 2.6) {
        o.p.addScaledVector(d3, ((2.6 - r) * 0.75) / Math.max(r, 0.2));
        r = 2.6;
      }
      if (r > FAR || r > o.s * 330 * zoom || (r > 3 && d3.dot(look) / r < edge - 0.1)) continue;
      X.normalize();
      Z.crossVectors(X, UP).normalize();
      Y.crossVectors(Z, X);
      sM.makeBasis(X, Y, Z)
        .scale(w0.set(o.s, o.s, o.s))
        .setPosition(o.p);
      put(r < o.s * 18 * zoom && s.near.count < 30 ? s.near : s.far, sM, [1, 1, 1, T * 5 + o.a * 9]);
    }
    done(s.near);
    done(s.far);
  }
}
