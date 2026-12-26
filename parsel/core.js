/* PARSEL — bulmaca üretici ve mantık çözücü. Tarayıcıda ve Node'da aynı kod çalışır.
 * Bulmaca: { n: kenar, clues: [{ r, c, v }] }  Dikdörtgen: { r, c, h, w } */
(function (root) {
  'use strict';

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

  function has(q, r, c) { return r >= q.r && r < q.r + q.h && c >= q.c && c < q.c + q.w; }
  function overlap(a, b) { return a.r < b.r + b.h && b.r < a.r + a.h && a.c < b.c + b.w && b.c < a.c + a.w; }

  // Bir sayının sığabileceği bütün dikdörtgenler (içinde başka sayı olmayan).
  function candidates(p, i) {
    var k = p.clues[i], out = [];
    for (var h = 1; h <= k.v; h++) {
      if (k.v % h) continue;
      var w = k.v / h;
      if (h > p.n || w > p.n) continue;
      for (var r = Math.max(0, k.r - h + 1); r <= Math.min(k.r, p.n - h); r++)
        for (var c = Math.max(0, k.c - w + 1); c <= Math.min(k.c, p.n - w); c++) {
          var q = { r: r, c: c, h: h, w: w };
          if (p.clues.some(function (o, j) { return j !== i && has(q, o.r, o.c); })) continue;
          q.cells = [];
          for (var y = r; y < r + h; y++) for (var x = c; x < c + w; x++) q.cells.push(y * p.n + x);
          out.push(q);
        }
    }
    return out;
  }

  // Tahmin yapmadan çözer. Sadece iki akıl yürütme kullanır:
  //  1) Bir sayının bütün olasılıkları bir kareyi kapsıyorsa kare onundur.
  //  2) Bir kareye tek bir sayı ulaşabiliyorsa kare onundur.
  // Çözüm bulunursa tek çözüm budur. order: çözülme sırası (ipucu için).
  function solve(p) {
    var N = p.n * p.n, m = p.clues.length, owner = new Array(N).fill(-1);
    var cand = p.clues.map(function (_, i) { return candidates(p, i); });
    var total = cand.reduce(function (s, a) { return s + a.length; }, 0);
    var order = [], done = new Array(m).fill(false), rounds = 0, changed = true;
    while (changed) {
      changed = false; rounds++;
      var reach = new Array(N).fill(-1);          // -1 kimse, -2 birden çok
      for (var i = 0; i < m; i++) {
        var cnt = {};
        cand[i].forEach(function (q) { q.cells.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); });
        for (var k in cnt) {
          reach[k] = reach[k] === -1 ? i : -2;
          if (cnt[k] === cand[i].length && owner[k] === -1) { owner[k] = i; changed = true; }
        }
      }
      for (var x = 0; x < N; x++) if (owner[x] === -1 && reach[x] >= 0) { owner[x] = reach[x]; changed = true; }
      for (i = 0; i < m; i++) {
        var mine = [];
        for (x = 0; x < N; x++) if (owner[x] === i) mine.push(x);
        var left = cand[i].filter(function (q) {
          return q.cells.every(function (z) { return owner[z] === -1 || owner[z] === i; }) &&
            mine.every(function (z) { return q.cells.indexOf(z) >= 0; });
        });
        if (left.length !== cand[i].length) { cand[i] = left; changed = true; }
        if (!left.length) return null;
        if (left.length === 1 && !done[i]) { done[i] = true; order.push(i); }
      }
    }
    if (order.length < m) return null;
    return { rects: cand.map(function (a) { return { r: a[0].r, c: a[0].c, h: a[0].h, w: a[0].w }; }),
      order: order, hard: rounds * 2 + total / m };
  }

  function partition(n, max, rand) {
    var used = new Array(n * n).fill(false), out = [];
    for (var i = 0; i < n * n; i++) {
      if (used[i]) continue;
      var r = Math.floor(i / n), c = i % n, opts = [], lim = n - c;
      for (var h = 1; r + h <= n; h++) {
        var w = 0;
        while (w < lim && !used[(r + h - 1) * n + c + w]) w++;
        lim = w;
        for (w = 1; w <= lim; w++) if (h * w >= 2 && h * w <= max && Math.max(h, w) <= 6) opts.push([h, w]);
      }
      if (!opts.length) return null;              // tek karelik parsel istemiyoruz
      var o = opts[Math.floor(rand() * opts.length)];
      for (var y = 0; y < o[0]; y++) for (var x = 0; x < o[1]; x++) used[(r + y) * n + c + x] = true;
      out.push({ r: r, c: c, h: o[0], w: o[1] });
    }
    return out;
  }

  // Yalnızca mantıkla çözülebilen bulmaca üretir.
  function generate(n, max, rand) {
    for (;;) {
      var parts = partition(n, max, rand);
      if (!parts) continue;
      for (var t = 0; t < 4; t++) {
        var p = { n: n, clues: parts.map(function (q) {
          return { r: q.r + Math.floor(rand() * q.h), c: q.c + Math.floor(rand() * q.w), v: q.h * q.w };
        }) };
        var s = solve(p);
        if (s) { p.sol = s; return p; }
      }
    }
  }

  // Aynı gün herkese aynı bulmaca. Hafta sonu bir boy büyük.
  function daily(date) {
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate(), wd = date.getDay();
    var rand = rng(Math.imul(y * 10000 + m * 100 + d, 2654435761)), best = null;
    for (var i = 0; i < 6; i++) {
      var p = generate(wd === 0 || wd === 6 ? 8 : 7, 12, rand);
      if (!best || p.sol.hard > best.sol.hard) best = p;
    }
    return best;
  }

  // Bölüm i (0'dan): numarasından üretilir, hiçbir yerde saklanmaz ve herkeste aynıdır.
  // DİKKAT: yayından sonra bu fonksiyonu veya üreticiyi değiştirmek bütün bölümleri değiştirir.
  var LEVELS = 100000;
  var STEPS = [[3, 4], [12, 5], [40, 6], [120, 7], [350, 8]];     // [bu bölümden önce, kenar]
  var CYCLE = [8, 8, 9, 8, 9, 9, 7, 9, 8, 10];                    // sonrası: dalgalı, her 10. bölüm büyük
  var MAX = { 4: 6, 5: 6, 6: 9, 7: 12, 8: 12, 9: 15, 10: 16 };
  function level(i) {
    var n = CYCLE[i % 10], from = 350, to = 5000, k, pool = [];
    for (k = STEPS.length - 1; k >= 0; k--) if (i < STEPS[k][0]) { n = STEPS[k][1]; to = STEPS[k][0]; from = k ? STEPS[k - 1][0] : 0; }
    var rand = rng(Math.imul(i + 1, 2654435761) ^ 0x5bd1e995);
    for (k = 0; k < 7; k++) pool.push(generate(n, MAX[n], rand));
    pool.sort(function (a, b) { return a.sol.hard - b.sol.hard; });
    // Aynı boy içinde kolaydan zora; her 10. bölüm en zoru.
    k = i % 10 === 9 && i > 12 ? 6 : Math.floor(Math.min(1, (i - from) / (to - from)) * 5.99);
    return pool[k];
  }

  function encode(p) {
    return p.n + ':' + p.clues.map(function (k) { return [k.r, k.c, k.v].join(','); }).join(';');
  }

  var api = { rng: rng, has: has, overlap: overlap, solve: solve, generate: generate, daily: daily, encode: encode, level: level, LEVELS: LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PARSEL = api;
})(this);
