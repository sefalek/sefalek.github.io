// Replays every model's instructions stitch by stitch: node crafts/check.cjs
// It does not use the model's own arithmetic, only the numbers and words a maker would read.
const {MODELS,area}=require('./models.js');
let steps=0, runs=0; const bad=[];
const OPS={ cast:(n,[c])=>c, ring:(n,[c])=>c, even:n=>n, add:(n,[d])=>n+d,
  chain:(n,[c,first,counts])=>{ let made=0; for (let ch=first;ch<=c;ch++) made++; return made+(counts?1:0); },
  mesh:(n,[c,first])=>{ const pos=[1]; let ch=first; while (ch<=c) { pos.push(pos[pos.length-1]+2); ch+=2; } if (ch-2!==c) return NaN; return pos[pos.length-1]; }, // last dc must land on the last chain
  each:(n,[take,make])=>n%take?NaN:n/take*make, mult:(n,[m])=>n%m?NaN:n, odd:n=>n%2?n:NaN,
  fan:(n,[edge,unit])=>{ const f=(n-edge)/unit; if (f%1) return NaN; const used=3*2+6+3*2, made=3+6*2+3; return used===unit?edge+f*made:NaN; },
  oval:(n,[c])=>{ const m=c-1; return 1+(m-2)+3+(m-2)+2; }, // first chain is worked 3 times in all, last chain 3 times
  ends:(n,[side,take,make])=>{ const used=take*6+side*2; return used===n?make*6+side*2:NaN; },
  mid:(n,[a,d,b])=>a+2*d+b===n?a+d+b:NaN,
  tri:(n,[rows])=>{ let sp=1; let groups=2; for (let r=2;r<=rows;r++) { groups=2*sp+2; sp=groups/2; } return groups*3+2; },
  sq:(n,[rounds])=>{ let gaps=0, groups=4; for (let r=2;r<=rounds;r++) { groups=4*2+gaps; gaps=groups-4; } return groups*3; } };
for (const M of MODELS) for (const z of M.sizes) for (const ds of [-.25,0,.3]) for (const dr of [-.2,0,.25]) {
  const S=Math.round(M.S*(1+ds)), R=Math.round(M.R*(1+dr)), o=M.make(z,S,R), id=`${M.k} / ${z.en} / ${S}×${R}`; let n=0; runs++;
  o.steps.forEach((s,i)=>{ steps++; const say=(w)=>bad.push(`${id} step ${i+1}: ${w} — ${s.en}`);
    if (!s.tr||!s.en||/NaN|undefined|-\d+ (sc|düz|sık)|Infinity/.test(s.tr+s.en)) say('text');
    const nums=t=>(t.replace(/\d+,\d+/g,m=>m.replace(',','.')).match(/\d+(\.\d+)?/g)||[]).sort().join(); // both languages must give the same numbers
    if (s.op&&s.op[0]!=='tri'&&s.op[0]!=='sq'&&s.op[0]!=='fan'&&s.op[0]!=='ends'&&s.op[0]!=='even'&&nums(s.tr)!==nums(s.en)) { const A=nums(s.tr).split(','),B=nums(s.en).split(','); const miss=A.filter(x=>!B.includes(x)); if (miss.length) say('languages differ: '+miss); }
    if (s.op) { n=OPS[s.op[0]](n,s.op.slice(1)); if (n!==s.n) say(`count ${n}, text says ${s.n}`); } });
  if (!(area(M,z,o.size)>20)) bad.push(id+': area');
  if (M.k==='bootie') { const a=n/S*10; if (Math.abs(a-z.a)>.6) bad.push(`${id}: ankle ${a}`); }
  // finished size against the size that was asked for
  const [a,b]=o.size, tol=(x,y)=>Math.abs(x-y)<=Math.max(2.5,y*.12);
  const want={beanie:[z.h*.9,z.l],beaniec:[z.h*.95,z.l],bootie:[z.l,z.w],bag:[z.w,z.d],slipper:[z.w,z.l*.95],tri:[z.w,z.w/2],granny3:[z.w,z.w/2],granny4:[z.w,z.w],cloth:[z.w,z.w],coaster:[z.w,z.w],mat:[z.w,z.w],basket:[z.w,z.w]}[M.k]||[z.w,z.l];
  const gaugeBound=['tri','cloth'].includes(M.k)&&(ds!==dr); // these lean on rows = 2 × stitches
  if (!tol(a,want[0])&&M.k!=='fan') bad.push(`${id}: width ${a.toFixed(1)} want ${want[0].toFixed(1)}`); if (M.k==='fan'&&Math.abs(a-want[0])>9*10/S+.1) bad.push(`${id}: width ${a}`);
  if (!gaugeBound&&!(ds&&['tri','cloth'].includes(M.k))&&!tol(b,want[1])) bad.push(`${id}: height ${b.toFixed(1)} want ${want[1].toFixed(1)}`);
}
console.log(`${MODELS.length} models, ${runs} size and gauge combinations, ${steps} steps replayed, ${bad.length} problems`);
bad.slice(0,30).forEach(b=>console.log(' -',b)); process.exitCode=bad.length?1:0;
