// Opens the real app in Chromium and re-makes every pattern from the text on the screen:
//   node crafts/check-charts.cjs      (needs playwright)
// The reading order and the filet stitches are worked out here again, not taken from app.js.
const {chromium}=require('playwright'), http=require('http'), fs=require('fs'), path=require('path');
const type={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{ let p=q.url==='/'?'/index.html':q.url; try { r.setHeader('content-type',type[path.extname(p)]||'text/plain'); r.end(fs.readFileSync(__dirname+p)); } catch { r.statusCode=404; r.end(); } });
const inPage=({lang,crafts,from,to,left,widths})=>{ // runs inside the app
  const $=i=>document.getElementById(i), bad=[]; let charts=0, squares=0;
  const store=()=>{ dispatchEvent(new Event('pagehide')); const a=JSON.parse(localStorage.getItem('crafts-v1')); return JSON.parse(localStorage.getItem('crafts-p-'+a.cur)); };
  const L=$('lang'); L.value=lang; L.dispatchEvent(new Event('change')); document.querySelector('[data-tab=chart]').click(); if ($('left').checked!==!!left) { $('left').checked=!!left; $('left').dispatchEvent(new Event('change')); } $('rows').open=true;
  const filled=lang==='tr'?'dolu':'filled', open=lang==='tr'?'boş':'open';
  for (const craft of crafts) { const b=document.querySelector(`[data-c=${craft}]`); b.click();
    for (const width of widths||[41]) { $('w').value=width; $('w').dispatchEvent(new Event('input'));
    for (const key of [...$('motif').options].map(o=>o.value).slice(from,to)) { const m=$('motif'); m.value=key; m.dispatchEvent(new Event('change')); $('rows').dispatchEvent(new Event('toggle')); const s=store(), {w,h,c}=s.g, id=`${lang} ${craft} ${key} ${width}`; charts++;
      const fail=t=>bad.push(id+': '+t), rows=[...document.querySelectorAll('#list button')].map(e=>[...e.childNodes].slice(1).map(n=>n.textContent).join(''));
      const made=new Array(w*h).fill(-1), diag=craft==='c2c', top=!['filet','tapestry','knit','c2c'].includes(craft); let prev=null;
      if (rows.length!==(diag?w+h-1:h)) fail('row total');
      rows.forEach((t,r)=>{ const said=[]; for (const q of t.split(', ')) { const [n,k]=q.split(' '); for (let i=0;i<+n;i++) said.push(k===filled?1:k===open?0:k.charCodeAt(0)-65); }
        let x,y,dx,dy=0; if (top) { x=0; y=r; dx=1; } else if (!diag) { y=h-1-r; dx=r%2?1:-1; x=r%2?0:w-1; if (left) { dx=-dx; x=w-1-x; } }
        else { // odd count of turns: walk up to the right, then down to the left, from the bottom right corner
          if (r%2) { x=w-1-r; y=h-1; if (x<0) { y+=x; x=0; } dx=1; dy=-1; } else { x=w-1; y=h-1-r; if (y<0) { x+=y; y=0; } dx=-1; dy=1; } if (left) { x=w-1-x; dx=-dx; } }
        if (diag&&prev&&Math.abs(prev[0]-x)+Math.abs(prev[1]-y)!==1) fail(`row ${r+1} does not start next to the end of the last row`);
        for (const v of said) { if (x<0||y<0||x>=w||y>=h||made[y*w+x]!==-1) { fail(`row ${r+1} leaves the chart`); break; } made[y*w+x]=v; prev=[x,y]; x+=dx; y+=dy; } });
      if (made.some((v,i)=>v!==c[i])) fail('picture differs'); squares+=c.length;
      if (!$('proof').textContent.includes(lang==='tr'?'kontrol etti':'Checked')) fail('proof line');
      { const n={}; c.forEach(v=>n[v]=(n[v]||0)+1); if (new Set(c).size<2||Math.max(...Object.values(n))>c.length*.93) fail('almost empty picture'); }
      if (craft==='filet') { // crochet it: every square sits on 4 stitches and shares its edge stitches
        const [ch,from]=$('how').textContent.match(/\d+/g).map(Number).filter((_,i)=>lang==='tr'?[0,2].includes(i):[0,2].includes(i)), first=made[(h-1)*w+(left?0:w-1)];
        const turn=first?3:5, base=ch-turn, need=3*w; // the chain under the first dc is not counted: base chains left for the other stitches
        const lands=first?from-turn:from-turn-2; if (lands!==1) fail(`first dc in chain ${from}`); if (base!==need) fail(`chain ${ch}`);
        for (let y=0;y<h;y++) { const row=made.slice(y*w,(y+1)*w); let dc=1,gap=0; for (const v of row) { if (v) dc+=3; else { dc+=1; gap+=2; } } if (dc+gap!==3*w+1) fail('stitch total'); } }
      if (craft==='tapestry'&&!$('how').textContent.includes(String(w+1))) fail('chain'); if (craft==='knit'&&!$('how').textContent.includes(String(w))) fail('cast on'); if (craft==='loom'&&!$('how').textContent.includes(String(w+1))) fail('warp');
    } } }
  return {charts,squares,bad};
};
if (require.main===module) srv.listen(0,async()=>{ const b=await chromium.launch(), all=['filet','tapestry','c2c','knit','cross','loom','fuse','latch','diamond'];
  const jobs=[]; const N=require('./patterns.js').PATTERNS.length+836, step=130; for (let i=0;i<N;i+=step) all.forEach((k,n)=>jobs.push({lang:(n+i/step)%2?'tr':'en',crafts:[k],from:i,to:i+step})); // every pattern in every craft
  for (const lang of ['tr','en']) for (const k of ['filet','tapestry','c2c','knit']) { jobs.push({lang,crafts:[k],from:0,to:N,left:true,only:12}); jobs.push({lang,crafts:[k],from:0,to:40,widths:[60,13]}); }
  const res=[], names=new Set(); const worker=async()=>{ const p=await (await b.newContext()).newPage(); p.on('pageerror',e=>{ console.log('page error',e.message); process.exitCode=1; }); await p.addInitScript(()=>{ if (!localStorage['crafts-v1']) localStorage['crafts-v1']=JSON.stringify({lang:'en',ids:[],counters:[],all:true}); }); await p.goto('http://localhost:'+srv.address().port); let j; while ((j=jobs.shift())) { if (j.only) j.to=j.from+j.only*5; res.push(await p.evaluate(inPage,j)); } 
    return p; };
  const pages=await Promise.all(Array.from({length:Math.max(4,Math.min(8,require('os').cpus().length*2))},worker));
  // the library itself: names, numbers and no two alike, in colour or in filet
  const lib=await pages[0].evaluate(()=>{ const bad=[], uniq=(what,l)=>{ const m=new Map(); l.forEach(([k,v])=>{ if (m.has(v)) bad.push(`${what}: ${m.get(v)} = ${k}`); m.set(v,k); }); }, low=s=>s.toLowerCase(); if (PATTERNS.length!==1040) bad.push('patterns '+PATTERNS.length); if (FREE.length!==20||FREE.some(k=>!PATTERNS.some(e=>e[0]===k))) bad.push('free list');
    uniq('id',PATTERNS.map(e=>[e[0],e[0]])); uniq('tr name',PATTERNS.map(e=>[e[0],low(e[1])])); uniq('en name',PATTERNS.map(e=>[e[0],low(e[2])]));
    for (const w of [41,33]) { const g=PATTERNS.map(e=>[e[0],motif(e[0],w,w)]); uniq('same picture '+w,g.map(([k,q])=>[k,q.c.map(v=>q.p[v]).join()])); uniq('same filet '+w,g.map(([k,q])=>[k,q.o.join()])); for (const [k,q] of g) { const f=q.o.filter(v=>!v).length/w/w; if (f<.05||f>.93) bad.push(`${k} filet ${Math.round(f*100)}% filled at ${w}`); } }
    return bad; });
  // a picture placed on a garment: right size, centred, right craft and stitch size
  const placed=await pages[0].evaluate(()=>{ const $=i=>document.getElementById(i), bad=[]; let n=0; const L=$('lang'); L.value='en'; L.dispatchEvent(new Event('change'));
    for (const m of MODELS.filter(m=>m.make(m.sizes[0],m.S,m.R).panel)) for (let z=0;z<m.sizes.length;z++) { document.querySelector('[data-tab=models]').click(); $('mq').value=m.en; $('mq').dispatchEvent(new Event('input')); const back=document.querySelector('#model:not([hidden]) > button'); if (back) back.click(); [...document.querySelectorAll('#mgal .tile')].find(b=>[...b.childNodes].some(x=>x.textContent===m.en)).click(); $('msize').value=z; $('msize').dispatchEvent(new Event('change'));
      const p=m.make(m.sizes[z],m.S,m.R).panel, go=document.querySelector('#model .card .main'); if (p.w>200||p.h>250) { if (go) bad.push(m.k+' too large but offered'); continue; } if (!go) { bad.push(m.k+' no chart button'); continue; } go.click(); dispatchEvent(new Event('pagehide')); const a=JSON.parse(localStorage['crafts-v1']), s=JSON.parse(localStorage['crafts-p-'+a.cur]), g=s.g; n++;
      if (g.w!==p.w||g.h!==p.h) bad.push(`${m.k} ${g.w}×${g.h} instead of ${p.w}×${p.h}`); if (s.craft!==(m.t==='hook'?'tapestry':'knit')) bad.push(m.k+' craft'); const xs=[],ys=[]; g.c.forEach((v,i)=>{ if (v) { xs.push(i%g.w); ys.push(i/g.w|0); } }); const l=Math.min(...xs), r=g.w-1-Math.max(...xs), t=Math.min(...ys), d=g.h-1-Math.max(...ys); if (l<0||Math.abs(l-r)>g.w*.12+2||Math.abs(t-d)>g.h*.12+2) bad.push(`${m.k} not centred ${[l,r,t,d]}`); if (p.r0&&!$('pnote').textContent.includes(String(p.r0))) bad.push(m.k+' note'); if (!$('proof').textContent.includes('Checked')) bad.push(m.k+' proof'); }
    return {n,bad}; });
  const bad=[...res.flatMap(r=>r.bad),...placed.bad,...lib], sum=k=>res.reduce((a,r)=>a+r[k],0); console.log(`${sum('charts')} charts re-made from their written rows, ${sum('squares')} squares, ${placed.n} pictures placed on models, ${bad.length} problems`); bad.slice(0,25).forEach(x=>console.log(' -',x)); if (bad.length) process.exitCode=1; await b.close(); srv.close(); });
