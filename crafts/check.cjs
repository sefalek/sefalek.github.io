// Replays every model's instructions stitch by stitch: node crafts/check.cjs
// It does not use the model's own arithmetic, only the numbers and words a maker would read.
const {MODELS,area}=require('./models.js'); require('./models-more.js');
const near2=x=>Math.round(x); let first=0, steps=0, runs=0; const bad=[];
const OPS={ cast:(n,[c])=>c, ring:(n,[c])=>c, even:n=>n, add:(n,[d])=>n+d,
  chain:(n,[c,first,counts])=>{ let made=0; for (let ch=first;ch<=c;ch++) made++; return made+(counts?1:0); },
  mesh:(n,[c,first])=>{ const pos=[1]; let ch=first; while (ch<=c) { pos.push(pos[pos.length-1]+2); ch+=2; } if (ch-2!==c) return NaN; return pos[pos.length-1]; }, // last dc must land on the last chain
  each:(n,[take,make])=>n%take?NaN:n/take*make, mult:(n,[m])=>n%m?NaN:n, odd:n=>n%2?n:NaN,
  fan:(n,[edge,unit])=>{ const f=(n-edge)/unit; if (f%1) return NaN; const used=3*2+6+3*2, made=3+6*2+3; return used===unit?edge+f*made:NaN; },
  oval:(n,[c])=>{ const m=c-1; return 1+(m-2)+3+(m-2)+2; }, // first chain is worked 3 times in all, last chain 3 times
  ends:(n,[side,take,make])=>{ const used=take*6+side*2; return used===n?make*6+side*2:NaN; },
  mid:(n,[a,d,b])=>a+2*d+b===n?a+d+b:NaN,
  tri:(n,[rows])=>{ let sp=1; let groups=2; for (let r=2;r<=rows;r++) { groups=2*sp+2; sp=groups/2; } return groups*3+2; },
  row:n=>n, edge:(n,[e])=>n-2*e, rep:(n,[first,take,make])=>(n-first)%take?NaN:first+(n-first)/take*make, arch:(n,[ends,make])=>(n-ends)*make, point:(n,[w,rows])=>w-rows, split:(n,[a,b])=>2*a+b===first&&a>0&&b>0?first:NaN, plus8:(n,[k])=>n+4*2*k, plus6:(n,[k])=>n+(4+2)*k, parts:(n,[t,...p])=>p.reduce((a,b)=>a+b)===t&&p.every(v=>v>0)?t:NaN, sep:(n,[f,s,b,u])=>2*f+2*s+b===n?2*f+b+2*u:NaN, take:(n,[a,b])=>a+b, dec2:(n,[k,ev,rows])=>k*ev<=rows||ev===2?n-2*k:NaN, inc2:(n,[times,every,rows])=>times*every<=rows||every===2?n+2*times:NaN, join:(n,[k])=>n*k, cord:(n,[a,w,g,f])=>{ let t=a; for (let i=1;i<=f;i++) t+=w+(i<f?g:a); return t; }, curl:(n,[c,m])=>(c-1)*m, sq2:(n,[a,b])=>a*b, sepP:(n,[b,t,u])=>2*b+2*t===n?2*b+2*u:NaN, minus8:(n,[m])=>n-8*m, folds:(n,[k])=>{ let e=0; for (let i=0;i<k;i++) e+=2; return e; }, groups:(n,[g])=>n%g?NaN:n/g, less:(n,[k])=>n-k, split2:(n,[t,b])=>t*b===n?b:NaN,
  linenA:n=>{ let c=1; for (let i=1;i<n;i+=2) c+=2; return c; }, linenB:n=>{ let at=2; while (at<n-1) at+=2; return at+1; },
  sq:(n,[rounds])=>{ let gaps=0, groups=4; for (let r=2;r<=rounds;r++) { groups=4*2+gaps; gaps=groups-4; } return groups*3; } };
// Works a written knitting row on n stitches and returns the stitches it makes, and the purl bumps seen from the front.
const TOK={en:[[/^k2tog$/,2,1,'k'],[/^yo$/,0,1,'k'],[/^c6f$/,6,6,'k'],[/^k(\d+)$/,1,1,'k'],[/^p(\d+)$/,1,1,'p']],tr:[[/^2 birlikte düz$/,2,1,'k'],[/^1 dolama$/,0,1,'k'],[/^c6f$/,6,6,'k'],[/^(\d+) düz$/,1,1,'k'],[/^(\d+) ters$/,1,1,'p']]};
function work(text,lang,n) { let t=text.replace(/^[^:]+: /,'').replace(/( \(\d+ .*\))?$/,'').replace(/\.$/,''); if (/^(hepsi düz|knit all)/.test(t)) return 'k'.repeat(n); if (/^(hepsi ters|purl all)/.test(t)) return 'p'.repeat(n);
  const m=t.match(/^(?:([^*;]+), )?\*([^*]+)\*(?:; (?:end|sonda) (.+))?$/); if (!m) return null; const eat=s=>{ let use=0,out=''; if (s) for (const q of s.split(', ')) { const k=TOK[lang].find(([r])=>r.test(q)); if (!k) return null; const c=+(q.match(k[0])[1]||1); use+=k[1]*c; out+=k[3].repeat(k[2]*c); } return [use,out]; };
  const a=eat(m[1]),b=eat(m[2]),c=eat(m[3]); if (!a||!b||!c) return null; const left=n-a[0]-c[0]; if (left<0||left%b[0]) return null; return a[1]+b[1].repeat(left/b[0])+c[1]; }
function fabric(steps,lang) { // four repeats of the written rows seen from the right side: | knit, - purl
  const rows=[]; for (const s of steps) if (s.op&&s.op[0]==='row') { const m=s[lang].match(/^(?:Rows? )?([\d, ]+)(?:\. sıra)?:/), at=m?m[1].split(', ').map(Number):[1]; for (const r of at) rows[r-1]=work(s[lang],lang,s.n); }
  const L=rows.length*(rows.length%2?2:1); return Array.from({length:L},(_,i)=>{ const q=rows[i%rows.length]; return i%2?[...q].reverse().map(v=>v==='k'?'-':'|').join(''):q.replace(/k/g,'|').replace(/p/g,'-'); }); }
const RULE={ cable:f=>col(f)&&/^(--\|{6})*--$/.test(f[0]), rib1:f=>col(f)&&/^(\|-)*\|$/.test(f[0]), rib2:f=>col(f)&&/^(\|\|--)*\|\|$/.test(f[0]), rib3:f=>col(f)&&/^(\|{3}-{3})*\|{3}$/.test(f[0]), garter:f=>f.every((r,i)=>r===(i%2?'-':'|').repeat(r.length)), seed:f=>f.every((r,i)=>[...r].every((v,j)=>v===((i+j)%2?'-':'|'))),
  moss:f=>f.every((r,i)=>[...r].every((v,j)=>v===(((i>>1)+j)%2?'-':'|'))), basket:f=>f.every((r,i)=>[...r].every((v,j)=>v===(((i>>2)+(j>>2))%2?'-':'|'))), broken:f=>/^\|+$/.test(f[0])&&/^(-\|)*-$/.test(f[1]), mistake:f=>f.every(r=>r.includes('||')||r.includes('|-')), ridge:f=>/^\|+$/.test(f[0]+f[1]+f[2])&&/^-+$/.test(f[3]), eyelet:f=>f.every(r=>/^\|+$/.test(r)) }, col=f=>f.every(r=>r===f[0]);
const drawn=new Set();
for (const M of MODELS) for (const z of M.sizes) for (const ds of [-.25,0,.3]) for (const dr of [-.2,0,.25]) {
  const S=Math.round(M.S*(1+ds)), R=Math.round(M.R*(1+dr)), o=M.make(z,S,R), id=`${M.k} / ${z.en} / ${S}×${R}`; let n=0; runs++; first=0;
  o.steps.forEach((s,i)=>{ steps++; const say=(w)=>bad.push(`${id} step ${i+1}: ${w} — ${s.en}`);
    if (!s.tr||!s.en||/NaN|undefined|-\d+ (sc|düz|sık)|Infinity/.test(s.tr+s.en)) say('text');
    const nums=t=>(t.replace(/\d+,\d+/g,m=>m.replace(',','.')).match(/\d+(\.\d+)?/g)||[]).sort().join(); // both languages must give the same numbers
    if (s.op&&s.op[0]!=='tri'&&s.op[0]!=='sq'&&s.op[0]!=='fan'&&s.op[0]!=='ends'&&s.op[0]!=='even'&&s.op[0]!=='row'&&s.op[0]!=='each'&&s.op[0]!=='plus6'&&s.op[0]!=='add'&&s.op[0]!=='plus8'&&nums(s.tr)!==nums(s.en)) { const A=nums(s.tr).split(','),B=nums(s.en).split(','); const miss=A.filter(x=>!B.includes(x)); if (miss.length) say('languages differ: '+miss); }
    if (s.op) { n=OPS[s.op[0]](n,s.op.slice(1)); if ((s.op[0]==='cast'||s.op[0]==='chain')&&!first) first=n; if (n!==s.n) say(`count ${n}, text says ${s.n}`); } });
  if (o.steps.some(s=>s.op&&s.op[0]==='row')) for (const L of ['tr','en']) { const f=fabric(o.steps,L), k=RULE[M.tex]; if (!f.length||f.some(r=>!r||r.length!==f[0].length)) bad.push(`${id}: ${L} rows do not work out`); else { drawn.add(M.tex); if (!k||!k(f)) bad.push(`${id}: ${L} rows do not give ${M.tex}\n${f.join('\n')}`); } }
  if (o.panel) { const p=o.panel; if (p.r0%2||p.w<10||p.h<10||p.r0+p.h>near2(o.size[1]*R/10)) bad.push(`${id}: picture area`); }
  if (o.sleeve&&Math.abs(o.sleeve[0]-o.sleeve[1])>Math.max(2.2,(M.tol||0)-.9)) bad.push(`${id}: sleeve ${o.sleeve}`); if (o.shoulder!==undefined&&o.shoulder<4) bad.push(`${id}: shoulder ${o.shoulder}`); if (/^slipper(c|boot|-flat|-strap)$/.test(M.k)) { const e=[...o.steps].reverse().find(s=>s.op&&s.op[0]==='even'), g=e.n/S*10/z.l; if (g<1.15||g>1.32) bad.push(`${id}: foot opening ${g.toFixed(2)} of the foot length`); }
  if (o.neck&&o.neck<50) bad.push(id+': neck');
  if (o.neck&&/^pull/.test(M.k)&&o.neck>66) bad.push(id+': neck too wide');
  if (M.ankle) { const e=[...o.steps].reverse().find(s=>s.op&&/Ankle|Eyelet/.test(s.en)); if (Math.abs(e.n/S*10-z.a)>.6) bad.push(`${id}: ankle`); }
  if (!((o.cm2||area(M,z,o.size))>3)) bad.push(id+': area');
  if (M.k==='bootie') { const a=n/S*10; if (Math.abs(a-z.a)>.6) bad.push(`${id}: ankle ${a}`); }
  // finished size against the size that was asked for
  const [a,b]=o.size, tol=(x,y)=>Math.abs(x-y)<=Math.max(M.tol||2.5,y*.12);
  const want={beanie:[z.h*.9,z.l],beaniec:[z.h*.95,z.l],bootie:[z.l,z.w],bag:[z.w,z.d],slipper:[z.w,z.l*.95],tri:[z.w,z.w/2],granny3:[z.w,z.w/2],granny4:[z.w,z.w],cloth:[z.w,z.w],coaster:[z.w,z.w],mat:[z.w,z.w],basket:[z.w,z.w]}[M.k]||(M.want?M.want(z):[z.w,z.l]); if (M.ami) continue; if (o.raglan&&o.raglan[0]-o.raglan[1]>3) bad.push(`${id}: yoke ${o.raglan}`); if (M.shape) { if (!tol(a,z.w)) bad.push(`${id}: width ${a}`); continue; } if (M.sh==='boot'&&/^bootie-(?!knit)/.test(M.k)) { want[0]=z.l; want[1]=z.w; }
  const gaugeBound=['tri','cloth'].includes(M.k)&&(ds!==dr); // these lean on rows = 2 × stitches
  if (!tol(a,want[0])&&M.k!=='fan') bad.push(`${id}: width ${a.toFixed(1)} want ${want[0].toFixed(1)}`); if (M.k==='fan'&&Math.abs(a-want[0])>9*10/S+.1) bad.push(`${id}: width ${a}`);
  if (!gaugeBound&&!(ds&&['tri','cloth'].includes(M.k))&&!tol(b,want[1])) bad.push(`${id}: height ${b.toFixed(1)} want ${want[1].toFixed(1)}`);
}
// unusual gauges must still give sensible words and matching counts
for (const M of MODELS) for (const z of M.sizes) for (const [S,R] of [[11,20],[26,34],[8,9],[20,14],[34,46],[14,24]]) { let n=0; first=0; runs++; M.make(z,S,R).steps.forEach((s,i)=>{ steps++; const at=`${M.k} / ${z.en} / ${S}×${R} step ${i+1}`; if (/NaN|undefined|Infinity|(^|[ *(])-\d|(^|[^\d.,])0 (sc|hdc|dc|stitch|round|row)/.test(s.en)) bad.push(`${at}: ${s.en}`); if (s.op) { n=OPS[s.op[0]](n,s.op.slice(1)); if ((s.op[0]==='cast'||s.op[0]==='chain')&&!first) first=n; if (n!==s.n) bad.push(`${at}: count ${n}, text ${s.n}`); } }); }
console.log(`${MODELS.length} models, ${runs} size and gauge combinations, ${steps} steps replayed, ${drawn.size} knitted textures re-knitted, ${bad.length} problems`);
bad.slice(0,process.env.ALL?1e9:30).forEach(b=>console.log(' -',b)); process.exitCode=bad.length?1:0;
