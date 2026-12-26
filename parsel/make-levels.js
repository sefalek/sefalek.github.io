// Bölümleri üretir: node parsel/make-levels.js > parsel/levels.js
var C = require('./core.js');
//          [kenar, en büyük parsel, kaç bölüm]
var PLAN = [[4, 6, 3], [5, 6, 4], [6, 9, 5], [7, 12, 6], [8, 12, 5], [9, 15, 4], [10, 16, 3]];
var rand = C.rng(20261226), out = [];
PLAN.forEach(function (g) {
  var pool = [];
  for (var i = 0; i < 60; i++) pool.push(C.generate(g[0], g[1], rand));
  pool.sort(function (a, b) { return a.sol.hard - b.sol.hard; });
  // Her boyda kolaydan zora doğru eşit aralıklarla seç.
  for (i = 0; i < g[2]; i++) out.push(C.encode(pool[Math.round(5 + i * 50 / (g[2] - 1))]));
});
console.log('// make-levels.js üretir, elle düzenleme.\nvar PARSEL_LEVELS = ' + JSON.stringify(out, null, 1) + ';\nif (typeof module !== "undefined") module.exports = PARSEL_LEVELS;');
