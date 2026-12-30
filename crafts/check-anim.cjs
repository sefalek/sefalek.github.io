// node crafts/check-anim.cjs: every dictionary entry has a moving drawing whose loop counts agree with its text.
const {ANIM,animKey,animFrames,animDraw}=require('./anim.js'), {DICT}=new Function(require('fs').readFileSync(__dirname+'/guide.js','utf8').replace(/if \(typeof module.*/,'')+';return {DICT}')();
const bad=[]; let frames=0; const used=new Set();
for (const d of DICT) { const en=d[3], k=animKey(en); if (!k) { bad.push(en+': no drawing'); continue; } used.add(k); const a=ANIM[k], F=animFrames(a); frames+=F.length;
  if (new Set(F.map(f=>f.step)).size!==d[5].length&&!(k==='Garter stitch')) bad.push(`${en}: ${new Set(F.map(f=>f.step)).size} steps drawn, ${d[5].length} written`);
  F.forEach(f=>{ if (/NaN|undefined/.test(animDraw(a,f))) bad.push(en+': drawing'); });
  if (a.hook) { if (F[F.length-1].n!==1) bad.push(en+': ends with '+F[F.length-1].n+' loops'); if (F.some(f=>f.n<1)) bad.push(en+': no loop');
    d[5].forEach((x,i)=>{ const m=x.match(/: (\d) loops(?: on the hook)?\.?$/); if (m&&F.filter(f=>f.step===i).pop().n!==+m[1]) bad.push(`${en}: text ${m[1]} loops`); });
    d[4].forEach((x,i)=>{ const m=x.match(/(\d) ilmek olur/); if (m&&F.filter(f=>f.step===i).pop().n!==+m[1]) bad.push(`${en}: tr text ${m[1]}`); }); }
  if (a.knit&&!a.bare) { const f=F[F.length-1], diff=f.L+f.R-(F[0].L+F[0].R), all=d[5].join(' '), want=/adds 1/.test(all)||/you get a new stitch/.test(all)?1:/removes 1/.test(all)?-1:0; if (diff!==want) bad.push(`${en}: ${diff} stitches, text says ${want}`); } }
for (const k in ANIM) if (!used.has(k)) bad.push(k+': not in the dictionary');
console.log(`${DICT.length} entries, ${frames} pictures, ${bad.length} problems`); bad.forEach(b=>console.log(' -',b)); process.exitCode=bad.length?1:0;
