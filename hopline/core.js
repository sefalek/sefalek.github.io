/* HOPLINE — fizik çekirdeği, bölümler, üretici ve çözücü.
 * Tarayıcıda ve Node'da aynı kod çalışır: oyun ve otomatik test aynı fiziği kullanır.
 * Koordinatlar: mantıksal 400 x 700 alan, y aşağı doğru artar. */
(function (root) {
  'use strict';

  var W = 400, H = 700;
  var R = 11;            // top yarıçapı
  var G = 1400;          // yerçekimi
  var DT = 1 / 240;      // sabit fizik adımı (kare hızından bağımsız)
  var MAXV = 1150;       // en yüksek fırlatma hızı
  var REST = 0.55;       // sekme katsayısı
  var TARGET_REST = 0.35;
  var BOUNCE_MIN = 55;   // bunun altındaki çarpmalar sekmez, oturur
  var FRC = 340;         // sabit sürtünme yavaşlaması
  var FRL = 1.4;         // hıza orantılı sürtünme
  var REST_V = 14;       // "durdu" sayılan hız
  var WIN_HOLD = 0.35;   // hedefte bu kadar durmalı
  var IDLE_FAIL = 0.5;   // hedef dışında bu kadar durursa başarısız
  var TMAX = 10;         // bir atışın en uzun süresi
  var TRAMP_V = 760;     // trambolin minimum çıkış hızı

  // ---------- yardımcılar ----------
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
  function hash(n) {
    var h = 2166136261 >>> 0, s = String(n);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ---------- bölüm tanımından dünya kur ----------
  // def: { start:{x,y}, target:{x1,x2,y,move?}, lines:[{a:[x,y], b:[x,y], type?, move?}], hint? }
  // type: 'solid' (varsayılan), 'once' (kesikli, ilk çarpmada kırılır), 'bouncy' (çift çizgi, zıplatır)
  // move: { dx, dy, p (periyot sn), ph (faz) }
  function build(def) {
    var segs = [];
    function add(ax, ay, bx, by, type, move, role) {
      segs.push({ ax: ax, ay: ay, bx: bx, by: by, type: type || 'solid', move: move || null, role: role || 'line' });
    }
    var s = def.start;
    add(s.x - 26, s.y + R + 2, s.x + 26, s.y + R + 2, 'solid', null, 'pad');
    for (var i = 0; i < def.lines.length; i++) {
      var l = def.lines[i];
      add(l.a[0], l.a[1], l.b[0], l.b[1], l.type, l.move, 'line');
    }
    var t = def.target;
    var ti = segs.length;
    add(t.x1, t.y, t.x2, t.y, 'target', t.move, 'target');
    add(t.x1, t.y - 12, t.x1, t.y, 'solid', t.move, 'lip');
    add(t.x2, t.y - 12, t.x2, t.y, 'solid', t.move, 'lip');
    return {
      def: def, segs: segs, targetIndex: ti,
      start: { x: s.x, y: s.y },
      target: { x1: t.x1, x2: t.x2, y: t.y, move: t.move || null },
      hasMove: segs.some(function (g) { return !!g.move; })
    };
  }

  function offset(g, t, out) {
    if (!g.move) { out.ox = 0; out.oy = 0; out.ux = 0; out.uy = 0; return out; }
    var w = 2 * Math.PI / g.move.p, ph = w * t + (g.move.ph || 0);
    var sn = Math.sin(ph), cs = Math.cos(ph);
    out.ox = g.move.dx * sn; out.oy = g.move.dy * sn;
    out.ux = g.move.dx * w * cs; out.uy = g.move.dy * w * cs;
    return out;
  }

  // ---------- atış durumu ----------
  function launch(world, vx, vy, t0) {
    var sp = Math.hypot(vx, vy);
    if (sp > MAXV) { vx *= MAXV / sp; vy *= MAXV / sp; }
    return {
      x: world.start.x, y: world.start.y, vx: vx, vy: vy,
      t: t0 || 0, t0: t0 || 0,
      dead: new Uint8Array(world.segs.length),
      rest: 0, idle: 0, status: 'run', centered: false, bounces: 0
    };
  }

  var _o = { ox: 0, oy: 0, ux: 0, uy: 0 };

  // Bir sabit adım ilerlet. events dizisi verilirse çarpma olaylarını yazar (ses/efekt için).
  function step(world, s, events) {
    if (s.status !== 'run') return;
    var dt = DT;
    s.vy += G * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.t += dt;
    var onTarget = false, onOther = false, tux = 0, tuy = 0;
    var segs = world.segs;
    for (var i = 0; i < segs.length; i++) {
      if (s.dead[i]) continue;
      var g = segs[i];
      offset(g, s.t, _o);
      var ax = g.ax + _o.ox, ay = g.ay + _o.oy, bx = g.bx + _o.ox, by = g.by + _o.oy;
      var ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey;
      var k = ((s.x - ax) * ex + (s.y - ay) * ey) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      var qx = ax + ex * k, qy = ay + ey * k;
      var dx = s.x - qx, dy = s.y - qy, d2 = dx * dx + dy * dy;
      if (d2 >= R * R) continue;
      var d = Math.sqrt(d2), nx, ny;
      if (d < 1e-6) {
        var l = Math.sqrt(L2); nx = -ey / l; ny = ex / l;
        if (ny > 0) { nx = -nx; ny = -ny; }
      } else { nx = dx / d; ny = dy / d; }
      s.x = qx + nx * R; s.y = qy + ny * R;

      var rvx = s.vx - _o.ux, rvy = s.vy - _o.uy;
      var vn = rvx * nx + rvy * ny;
      var tx = rvx - vn * nx, ty = rvy - vn * ny;
      var nvn = vn;
      if (vn < 0) {
        var hit = -vn;
        if (g.type === 'bouncy') {
          nvn = Math.max(hit * 0.95, TRAMP_V);
          if (events) events.push({ kind: 'tramp', seg: i, x: qx, y: qy, nx: nx, ny: ny, power: hit });
          s.bounces++;
        } else if (hit > BOUNCE_MIN) {
          nvn = hit * (g.type === 'target' ? TARGET_REST : REST);
          tx *= 0.94; ty *= 0.94;
          s.bounces++;
          if (events) events.push({ kind: 'hit', seg: i, x: qx, y: qy, nx: nx, ny: ny, power: hit });
        } else {
          nvn = 0;
        }
        if (g.type === 'once' && hit > BOUNCE_MIN) {
          s.dead[i] = 1;
          if (events) events.push({ kind: 'break', seg: i, x: qx, y: qy, nx: nx, ny: ny, power: hit });
        }
      }
      var ts = Math.sqrt(tx * tx + ty * ty);
      if (ts > 0) {
        var ns = (ts - FRC * dt) * (1 - FRL * dt);
        if (ns < 0) ns = 0;
        tx *= ns / ts; ty *= ns / ts;
      }
      s.vx = _o.ux + tx + nvn * nx;
      s.vy = _o.uy + ty + nvn * ny;
      if (g.role === 'target' && ny < -0.5) { onTarget = true; tux = _o.ux; tuy = _o.uy; }
      else onOther = true;
    }

    if (onTarget) {
      var rs = Math.hypot(s.vx - tux, s.vy - tuy);
      if (rs < REST_V) {
        s.rest += dt;
        if (s.rest >= WIN_HOLD) {
          s.status = 'win';
          var tg = segs[world.targetIndex];
          offset(tg, s.t, _o);
          var cx = (tg.ax + tg.bx) / 2 + _o.ox, w = Math.abs(tg.bx - tg.ax);
          s.centered = Math.abs(s.x - cx) <= w * 0.2;
        }
      } else s.rest = 0;
      s.idle = 0;
    } else {
      s.rest = 0;
      if (onOther && Math.hypot(s.vx, s.vy) < REST_V) {
        s.idle += dt;
        if (s.idle >= IDLE_FAIL) s.status = 'fail';
      } else s.idle = 0;
    }
    if (s.x < -40 || s.x > W + 40 || s.y > H + 40) s.status = 'fail';
    if (s.t - s.t0 > TMAX) s.status = 'fail';
  }

  function simulate(world, vx, vy, t0, tmax) {
    var s = launch(world, vx, vy, t0);
    var lim = (tmax || TMAX) / DT;
    for (var n = 0; n < lim && s.status === 'run'; n++) step(world, s, null);
    return s;
  }

  // ---------- çözücü ----------
  // Açı x güç ızgarasında atış dener. Başarı oranı = zorluk ölçüsü.
  function solve(world, opts) {
    opts = opts || {};
    var na = opts.angles || 36, np = opts.powers || 30;
    var phases = world.hasMove ? (opts.phases || 3) : 1;
    var period = 1;
    world.segs.forEach(function (g) { if (g.move) period = Math.max(period, g.move.p); });
    var wins = 0, total = 0, centered = 0, cells = [];
    for (var f = 0; f < phases; f++) {
      var t0 = period * f / phases;
      for (var i = 0; i < na; i++) {
        var ang = -Math.PI * (0.04 + 0.92 * (i + 0.5) / na); // yukarı yönlü atışlar
        for (var j = 0; j < np; j++) {
          var p = 140 + (MAXV - 140) * (j + 0.5) / np;
          var s = simulate(world, Math.cos(ang) * p, Math.sin(ang) * p, t0, opts.tmax || 8);
          total++;
          if (s.status === 'win') {
            wins++; if (s.centered) centered++;
            cells.push(f * 100000 + i * 1000 + j);
          }
        }
      }
    }
    // çözüm penceresi: kaç ayrı başarılı bölge var, en büyüğü ne kadar
    var set = {}; cells.forEach(function (c) { set[c] = 1; });
    var seen = {}, biggest = 0, islands = 0;
    cells.forEach(function (c) {
      if (seen[c]) return;
      islands++;
      var stack = [c], size = 0; seen[c] = 1;
      while (stack.length) {
        var x = stack.pop(); size++;
        var nb = [x + 1, x - 1, x + 1000, x - 1000];
        for (var q = 0; q < 4; q++) if (set[nb[q]] && !seen[nb[q]]) { seen[nb[q]] = 1; stack.push(nb[q]); }
      }
      if (size > biggest) biggest = size;
    });
    return { rate: wins / total, wins: wins, total: total, centered: centered, islands: islands, biggest: biggest };
  }

  // ---------- elle tasarlanmış bölümler ----------
  var HAND = [
    { // 1 — ilk atış (çözücü: ~%19 başarılı atış)
      hint: 'Topu geri çek, bırak',
      start: { x: 70, y: 600 },
      target: { x1: 220, x2: 370, y: 620 },
      lines: [{ a: [385, 300], b: [385, 630] }]
    },
    { // 2 — duvardan sek (~%8)
      hint: 'Çizgilerden sekebilirsin',
      start: { x: 60, y: 610 },
      target: { x1: 265, x2: 335, y: 630 },
      lines: [
        { a: [385, 160], b: [385, 640] },
        { a: [150, 470], b: [300, 470] }
      ]
    },
    { // 3 — eğik çizgi, nefes bölümü (~%14)
      hint: 'Açıyı kullan',
      start: { x: 60, y: 420 },
      target: { x1: 300, x2: 350, y: 640 },
      lines: [
        { a: [150, 560], b: [250, 600] },
        { a: [200, 300], b: [390, 300] },
        { a: [390, 300], b: [390, 650] }
      ]
    },
    { // 4 — dar hedef (~%6)
      hint: 'Hedefin ortası ★ kazandırır',
      start: { x: 70, y: 620 },
      target: { x1: 292, x2: 342, y: 630 },
      lines: [
        { a: [170, 470], b: [270, 470] },
        { a: [385, 250], b: [385, 640] }
      ]
    },
    { // 5 — kesikli çizgi (~%10)
      hint: 'Kesikli çizgi bir kez dayanır',
      start: { x: 60, y: 610 },
      target: { x1: 275, x2: 340, y: 630 },
      lines: [
        { a: [215, 540], b: [385, 540], type: 'once' },
        { a: [385, 380], b: [385, 640] }
      ]
    },
    { // 6 — çift çizgi zıplatır (~%3)
      hint: 'Çift çizgi zıplatır',
      start: { x: 60, y: 620 },
      target: { x1: 300, x2: 365, y: 450 },
      lines: [
        { a: [130, 655], b: [230, 655], type: 'bouncy' },
        { a: [260, 470], b: [260, 670] },
        { a: [385, 250], b: [385, 460] }
      ]
    },
    { // 7 — hareketli hedef (~%4)
      hint: 'Zamanlama',
      start: { x: 60, y: 600 },
      target: { x1: 230, x2: 290, y: 620, move: { dx: 60, dy: 0, p: 3.2, ph: 0 } },
      lines: [
        { a: [170, 380], b: [260, 380] }
      ]
    },
    { // 8 — hareketli engel (~%1)
      hint: 'Doğru anı bekle',
      start: { x: 60, y: 610 },
      target: { x1: 285, x2: 345, y: 620 },
      lines: [
        { a: [160, 430], b: [260, 430], move: { dx: 0, dy: 90, p: 2.6, ph: 0 } },
        { a: [220, 640], b: [220, 540] }
      ]
    },
    { // 9 — duvarın üstünden, camı kır (~%1,4)
      hint: 'Önce camı kır',
      start: { x: 60, y: 620 },
      target: { x1: 300, x2: 365, y: 630 },
      lines: [
        { a: [262, 520], b: [388, 520], type: 'once' },
        { a: [230, 400], b: [230, 650] },
        { a: [385, 200], b: [385, 640] }
      ]
    },
    { // 10 — kombinasyon (~%2,7)
      hint: 'Hepsi bir arada',
      start: { x: 60, y: 610 },
      target: { x1: 280, x2: 322, y: 470, move: { dx: 50, dy: 0, p: 2.8, ph: 1.2 } },
      lines: [
        { a: [130, 660], b: [210, 660], type: 'bouncy' },
        { a: [160, 300], b: [390, 300] },
        { a: [230, 560], b: [390, 560], type: 'once' }
      ]
    }
  ];

  // ---------- üretici: bölüm = tohum ----------
  function difficulty(n) {
    // 11. bölümde ~0,3; ~2.000. bölümde 1'e ulaşır; logaritmik, testere dişli
    var base = Math.min(1, 0.3 + 0.7 * Math.log(Math.max(1, n - 10)) / Math.log(2000));
    var saw = [0, 0.05, 0.1, -0.12, 0.04, 0.1, 0.16, -0.08, 0.08, 0.2][n % 10];
    return Math.max(0, Math.min(1, base + saw * (0.4 + base)));
  }

  function candidate(seed, d) {
    var r = rng(seed);
    var start = { x: 50 + r() * 60, y: 480 + r() * 160 };
    var tw = lerp(92, 46, d) + (r() - 0.5) * 16;
    var tx = 190 + r() * (360 - 190 - tw);
    var ty = 230 + r() * 420;
    var tmove = null;
    if (r() < 0.12 + 0.25 * d) tmove = { dx: 25 + r() * 35 * (0.5 + d), dy: 0, p: 2.4 + r() * 1.6, ph: r() * 6.28 };
    var target = { x1: tx, x2: tx + tw, y: ty, move: tmove };
    var lines = [];
    var count = 1 + Math.floor(r() * (2 + d * 3));
    var tries = 0;
    while (lines.length < count && tries++ < 60) {
      var len = 60 + r() * 150, ang, kind = r();
      if (kind < 0.25) ang = Math.PI / 2;                     // duvar
      else if (kind < 0.65) ang = 0;                          // düz
      else ang = (r() - 0.5) * 1.1;                           // eğik
      var cx = 120 + r() * 270, cy = 120 + r() * 540;
      var ax = cx - Math.cos(ang) * len / 2, ay = cy - Math.sin(ang) * len / 2;
      var bx = cx + Math.cos(ang) * len / 2, by = cy + Math.sin(ang) * len / 2;
      if (Math.min(ax, bx) < 12 || Math.max(ax, bx) > 392 || Math.min(ay, by) < 60 || Math.max(ay, by) > 680) continue;
      // başlangıca ve hedefin hemen üstüne yığılmasın
      if (distSeg(start.x, start.y, ax, ay, bx, by) < 60) continue;
      var tcx = (target.x1 + target.x2) / 2;
      if (distSeg(tcx, ty - 20, ax, ay, bx, by) < 34) continue;
      var t = 'solid', roll = r();
      if (roll < 0.14 + 0.1 * d) t = 'once';
      else if (roll < 0.24 + 0.1 * d && ang === 0) t = 'bouncy';
      var line = { a: [round(ax), round(ay)], b: [round(bx), round(by)], type: t };
      if (r() < 0.25 * d && t !== 'bouncy') {
        line.move = r() < 0.5 ? { dx: 30 + r() * 50, dy: 0, p: 2 + r() * 2, ph: r() * 6.28 } : { dx: 0, dy: 30 + r() * 60, p: 2 + r() * 2, ph: r() * 6.28 };
      }
      lines.push(line);
    }
    return { start: { x: round(start.x), y: round(start.y) }, target: target, lines: lines };
  }
  function round(v) { return Math.round(v); }
  function distSeg(px, py, ax, ay, bx, by) {
    var ex = bx - ax, ey = by - ay, k = ((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey);
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(px - ax - ex * k, py - ay - ey * k);
  }

  // Bölüm n için tohumdan aday üret, çözücüden geçeni seç.
  // Aynı n her zaman aynı bölümü verir.
  function generate(n, opts) {
    opts = opts || {};
    var d = opts.difficulty != null ? opts.difficulty : difficulty(n);
    var maxRate = lerp(0.045, 0.009, d), minRate = lerp(0.01, 0.0025, d);
    var best = null, bestScore = -1;
    for (var k = 0; k < 24; k++) {
      var def = candidate(hash((opts.salt || 'L') + n + ':' + k), d);
      var res = solve(build(def), { angles: 36, powers: 30, phases: 2, tmax: 7 });
      if (res.wins < 3) continue;                     // çözümsüz ya da tek atışlık şans
      if (res.biggest < 2) continue;                  // "kılı kılına" — haksız
      var inRange = res.rate >= minRate && res.rate <= maxRate;
      var score = inRange ? 10 + res.biggest / 10 : 1 / (1 + Math.abs(Math.log(res.rate / ((minRate + maxRate) / 2))));
      if (score > bestScore) { bestScore = score; best = def; best.solve = res; }
      if (inRange) break;
    }
    if (!best) best = HAND[n % HAND.length];
    best.hint = best.hint || null;
    return best;
  }

  function level(n) {
    if (n >= 1 && n <= HAND.length) return HAND[n - 1];
    return generate(n);
  }

  var api = {
    W: W, H: H, R: R, G: G, DT: DT, MAXV: MAXV, TMAX: TMAX,
    HAND: HAND, MAX_LEVEL: 50000,
    rng: rng, hash: hash, build: build, offset: offset,
    launch: launch, step: step, simulate: simulate, solve: solve,
    generate: generate, difficulty: difficulty, level: level
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HOP = api;
})(this);
