/* PATLAT — fizik ve kurallar. Tarayıcıda ve Node'da aynı kod çalışır.
 * Mantıksal alan 400 x 700, y aşağı doğru artar. */
(function (root) {
  'use strict';

  var W = 400, H = 700;
  var LX = W / 2, LY = 62;     // atış noktası
  var DANGER = 150;            // toplar bu çizginin üstünde durursa oyun biter
  var OVER_TIME = 1.6;         // çizgi üstünde bu kadar saniye durma hakkı
  var DT = 1 / 240;
  var G = 1500, SPEED = 1050, MAXV = 1500;
  var REST = 0.45;             // sekme
  var DAMP = 0.9992;
  var COOLDOWN = 0.4;          // iki atış arası
  var RAIN_EVERY = 4;          // kaç atışta bir yağmur gelir
  var WILD_AT = 9;             // tek atışta bu kadar top patlatana joker
  var WILD = -1;

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Zorluk: atış sayısı arttıkça renk ve yağmur artar.
  function colorCount(shots) { return shots < 10 ? 4 : shots < 30 ? 5 : 6; }
  function rainCount(shots) { return Math.min(18, 4 + Math.floor(shots / 10)); }

  function newBall(g) {
    return { c: Math.floor(g.rand() * colorCount(g.shots)), r: 24 + g.rand() * 8 };
  }

  function place(g, b, x, y, vx, vy) {
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.over = 0; b.id = g.nextId++;
    g.balls.push(b);
    return b;
  }

  function create(seed) {
    var g = {
      rand: rng(seed), balls: [], t: 0, nextId: 1, shots: 0, score: 0, chain: 0, shotPops: 0,
      wildGiven: false, wait: 0, rainAt: -1, over: false, cur: null, next: null
    };
    for (var i = 0; i < 18; i++) {
      place(g, newBall(g), 40 + (i % 6) * 64 + g.rand() * 6, H - 40 - Math.floor(i / 6) * 62, 0, 0);
    }
    for (i = 0; i < 480; i++) step(g, null);
    g.score = 0; g.chain = 0; g.shotPops = 0; g.wildGiven = false;
    g.cur = newBall(g); g.next = newBall(g);
    return g;
  }

  // Parmağın gösterdiği noktaya doğru yön; çok yatay ve yukarı atışa izin yok.
  function aim(x, y) {
    var a = Math.atan2(y - LY, x - LX), m = 0.12;
    if (a < -Math.PI / 2) a = Math.PI - m;
    a = Math.max(m, Math.min(Math.PI - m, a));
    return { vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED };
  }

  function shoot(g, v) {
    if (g.over || g.wait > 0) return null;
    var b = place(g, g.cur, LX, LY, v.vx, v.vy);
    g.cur = g.next; g.next = newBall(g);
    g.shots++; g.wait = COOLDOWN;
    g.chain = 0; g.shotPops = 0; g.wildGiven = false;
    if (g.shots % RAIN_EVERY === 0) g.rainAt = g.t + 1;
    return b;
  }

  function rain(g) {
    var n = rainCount(g.shots), cols = [0, 1, 2, 3, 4, 5, 6];
    for (var i = 0; i < n; i++) {
      var k = i % 7, j = k + Math.floor(g.rand() * (7 - k)), tmp = cols[k];
      cols[k] = cols[j]; cols[j] = tmp;
      place(g, newBall(g), 32 + cols[k] * 56, -40 - Math.floor(i / 7) * 60 - g.rand() * 10, 0, 300);
    }
  }

  // Atılan topun ilk çarpmaya kadarki yolu.
  function preview(g, v) {
    var r = g.cur.r, x = LX, y = LY, vx = v.vx, vy = v.vy, pts = [];
    for (var i = 0; i < 480; i++) {
      vy += G * DT; x += vx * DT; y += vy * DT;
      if (x < r) { x = r; vx = -vx * REST; } else if (x > W - r) { x = W - r; vx = -vx * REST; }
      if (y > H - r) { pts.push([x, H - r]); break; }
      vx *= DAMP; vy *= DAMP;
      var hit = false;
      for (var k = 0; k < g.balls.length && !hit; k++) {
        var b = g.balls[k];
        hit = Math.hypot(b.x - x, b.y - y) < b.r + r;
      }
      if (hit) { pts.push([x, y]); break; }
      if (i % 4 === 3) pts.push([x, y]);
    }
    return pts;
  }

  function step(g, ev) {
    if (g.over) return;
    var bs = g.balls, n = bs.length, i, j, a, b, hits = [];
    g.t += DT;
    if (g.wait > 0) g.wait -= DT;
    if (g.rainAt >= 0 && g.t >= g.rainAt) {
      g.rainAt = -1; rain(g); n = bs.length;
      if (ev) ev.push({ type: 'rain' });
    }
    for (i = 0; i < n; i++) {
      b = bs[i]; b.px = b.x; b.py = b.y;
      b.vy += G * DT; b.x += b.vx * DT; b.y += b.vy * DT;
      b.wx = 0; b.wy = 0;
    }
    for (var it = 0; it < 3; it++) {
      for (i = 0; i < n; i++) {
        a = bs[i];
        for (j = i + 1; j < n; j++) {
          b = bs[j];
          var dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r;
          if (dx > s || dx < -s || dy > s || dy < -s) continue;
          var d2 = dx * dx + dy * dy;
          if (d2 >= s * s) continue;
          var d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d;
          var ma = a.r * a.r, mb = b.r * b.r, p = (s - d) / (ma + mb);
          if (it === 0) hits.push([a, b, nx, ny, (b.vx - a.vx) * nx + (b.vy - a.vy) * ny]);
          a.x -= nx * p * mb; a.y -= ny * p * mb;
          b.x += nx * p * ma; b.y += ny * p * ma;
        }
      }
      for (i = 0; i < n; i++) {
        b = bs[i];
        if (b.x < b.r) { b.x = b.r; if (!b.wx) b.wx = b.vx; }
        else if (b.x > W - b.r) { b.x = W - b.r; if (!b.wx) b.wx = b.vx; }
        if (b.y > H - b.r) { b.y = H - b.r; if (!b.wy) b.wy = b.vy; }
      }
    }
    for (i = 0; i < n; i++) {
      b = bs[i];
      b.vx = (b.x - b.px) / DT; b.vy = (b.y - b.py) / DT;
      if (Math.abs(b.wx) > 80) b.vx = -b.wx * REST;
      if (b.wy > 120) b.vy = -b.wy * REST;
      if (b.wy) b.vx *= 0.99;
    }
    for (i = 0; i < hits.length; i++) {
      var h = hits[i]; a = h[0]; b = h[1];
      var M = a.r * a.r + b.r * b.r, wa = b.r * b.r / M, wb = a.r * a.r / M;
      var rx = b.vx - a.vx, ry = b.vy - a.vy, vn = rx * h[2] + ry * h[3];
      var tx = (rx - vn * h[2]) * 0.03, ty = (ry - vn * h[3]) * 0.03, add = 0;
      if (h[4] < -120) {
        add = -h[4] * REST - vn;
        if (ev && h[4] < -250) ev.push({ type: 'hit', v: -h[4] });
      }
      a.vx += (tx - add * h[2]) * wa; a.vy += (ty - add * h[3]) * wa;
      b.vx += (add * h[2] - tx) * wb; b.vy += (add * h[3] - ty) * wb;
    }
    for (i = 0; i < n; i++) {
      b = bs[i];
      var sp = Math.hypot(b.vx, b.vy), f = sp > MAXV ? MAXV / sp : DAMP;
      b.vx *= f; b.vy *= f;
      if (b.y - b.r < DANGER && sp < 70) b.over += DT; else b.over = Math.max(0, b.over - 3 * DT);
    }
    match(g, ev);
    for (i = 0; i < bs.length; i++) if (bs[i].over >= OVER_TIME) {
      g.over = true;
      if (ev) ev.push({ type: 'over' });
      return;
    }
  }

  function touching(a, b) {
    var s = a.r + b.r + 1.2, dx = a.x - b.x, dy = a.y - b.y;
    return dx * dx + dy * dy < s * s;
  }

  function pop(g, list, ev) {
    g.chain++; g.shotPops += list.length;
    var pts = 10 * list.length * (list.length > 3 ? list.length - 2 : 1) * g.chain;
    g.score += pts;
    g.balls = g.balls.filter(function (b) { return list.indexOf(b) < 0; });
    if (ev) ev.push({ type: 'pop', balls: list, points: pts, chain: g.chain });
    if (g.shotPops >= WILD_AT && !g.wildGiven && g.next) {
      g.wildGiven = true;
      g.next = { c: WILD, r: 25 };
      if (ev) ev.push({ type: 'wild' });
    }
  }

  function match(g, ev) {
    var bs = g.balls, i, j, a, b;
    // Joker: dokunduğu topun rengindeki bütün topları patlatır.
    for (i = 0; i < bs.length; i++) if (bs[i].c === WILD) {
      for (j = 0; j < bs.length; j++) if (bs[j].c !== WILD && touching(bs[i], bs[j])) {
        a = bs[i]; var col = bs[j].c;
        return pop(g, bs.filter(function (q) { return q === a || q.c === col; }), ev);
      }
    }
    var seen = {};
    for (i = 0; i < bs.length; i++) {
      if (seen[bs[i].id] || bs[i].c === WILD) continue;
      var grp = [bs[i]]; seen[bs[i].id] = 1;
      for (var q = 0; q < grp.length; q++) {
        a = grp[q];
        for (j = 0; j < bs.length; j++) {
          b = bs[j];
          if (b.c === a.c && !seen[b.id] && touching(a, b)) { seen[b.id] = 1; grp.push(b); }
        }
      }
      if (grp.length >= 3) pop(g, grp, ev);
    }
  }

  // Devam hakkı: üst yarıdaki topları temizler.
  function revive(g) {
    var gone = g.balls.filter(function (b) { return b.y < 430; });
    g.balls = g.balls.filter(function (b) { return b.y >= 430; });
    g.balls.forEach(function (b) { b.over = 0; });
    g.over = false; g.rainAt = -1; g.wait = COOLDOWN;
    return gone;
  }

  var api = { W: W, H: H, LX: LX, LY: LY, DANGER: DANGER, OVER_TIME: OVER_TIME, DT: DT, WILD: WILD,
    RAIN_EVERY: RAIN_EVERY, create: create, aim: aim, shoot: shoot, preview: preview, step: step, revive: revive };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PATLAT = api;
})(this);
