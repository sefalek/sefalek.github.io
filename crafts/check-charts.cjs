// Opens the real app in Chromium and re-makes every pattern from the text on the screen:
//   node crafts/check-charts.cjs      (needs playwright)
// The reading order and the filet stitches are worked out here again, not taken from app.js.
const {chromium}=require('playwright'), http=require('http'), fs=require('fs'), path=require('path');
const type={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{ let p=q.url==='/'?'/index.html':q.url; try { r.setHeader('content-type',type[path.extname(p)]||'text/plain'); r.end(fs.readFileSync(__dirname+p)); } catch { r.statusCode=404; r.end(); } });
const inPage=({lang,crafts})=>{ // runs inside the app
  const $=i=>document.getElementById(i), bad=[]; let charts=0, squares=0;
  const store=()=>{ dispatchEvent(new Event('pagehide')); const a=JSON.parse(localStorage.getItem('crafts-v1')); return JSON.parse(localStorage.getItem('crafts-p-'+a.cur)); };
  const L=$('lang'); L.value=lang; L.dispatchEvent(new Event('change')); document.querySelector('[data-tab=chart]').click(); $('rows').open=true;
  const filled=lang==='tr'?'dolu':'filled', open=lang==='tr'?'boş':'open';
  for (const craft of crafts) { const b=document.querySelector(`[data-c=${craft}]`); b.click();
    for (const width of [41,60]) { $('w').value=width; $('w').dispatchEvent(new Event('input'));
    for (const key of [...$('motif').options].map(o=>o.value)) { const m=$('motif'); m.value=key; m.dispatchEvent(new Event('change')); $('rows').dispatchEvent(new Event('toggle')); const s=store(), {w,h,c}=s.g, id=`${lang} ${craft} ${key} ${width}`; charts++;
      const fail=t=>bad.push(id+': '+t), rows=[...document.querySelectorAll('#list button')].map(e=>[...e.childNodes].slice(1).map(n=>n.textContent).join(''));
      const made=new Array(w*h).fill(-1), diag=craft==='c2c', top=!['filet','tapestry','knit','c2c'].includes(craft); let prev=null;
      if (rows.length!==(diag?w+h-1:h)) fail('row total');
      rows.forEach((t,r)=>{ const said=[]; for (const q of t.split(', ')) { const [n,k]=q.split(' '); for (let i=0;i<+n;i++) said.push(k===filled?1:k===open?0:k.charCodeAt(0)-65); }
        let x,y,dx,dy=0; if (top) { x=0; y=r; dx=1; } else if (!diag) { y=h-1-r; dx=r%2?1:-1; x=r%2?0:w-1; }
        else { // odd count of turns: walk up to the right, then down to the left, from the bottom right corner
          if (r%2) { x=w-1-r; y=h-1; if (x<0) { y+=x; x=0; } dx=1; dy=-1; } else { x=w-1; y=h-1-r; if (y<0) { x+=y; y=0; } dx=-1; dy=1; } }
        if (diag&&prev&&Math.abs(prev[0]-x)+Math.abs(prev[1]-y)!==1) fail(`row ${r+1} does not start next to the end of the last row`);
        for (const v of said) { if (x<0||y<0||x>=w||y>=h||made[y*w+x]!==-1) { fail(`row ${r+1} leaves the chart`); break; } made[y*w+x]=v; prev=[x,y]; x+=dx; y+=dy; } });
      if (made.some((v,i)=>v!==c[i])) fail('picture differs'); squares+=c.length;
      if (!$('proof').textContent.includes(lang==='tr'?'kontrol etti':'Checked')) fail('proof line');
      if (new Set(c).size<2) fail('empty picture');
      if (craft==='filet') { // crochet it: every square sits on 4 stitches and shares its edge stitches
        const [ch,from]=$('how').textContent.match(/\d+/g).map(Number).filter((_,i)=>lang==='tr'?[0,2].includes(i):[0,2].includes(i)), first=made[(h-1)*w+w-1];
        const turn=first?3:5, base=ch-turn, need=3*w; // the chain under the first dc is not counted: base chains left for the other stitches
        const lands=first?from-turn:from-turn-2; if (lands!==1) fail(`first dc in chain ${from}`); if (base!==need) fail(`chain ${ch}`);
        for (let y=0;y<h;y++) { const row=made.slice(y*w,(y+1)*w); let dc=1,gap=0; for (const v of row) { if (v) dc+=3; else { dc+=1; gap+=2; } } if (dc+gap!==3*w+1) fail('stitch total'); } }
      if (craft==='tapestry'&&!$('how').textContent.includes(String(w+1))) fail('chain'); if (craft==='knit'&&!$('how').textContent.includes(String(w))) fail('cast on'); if (craft==='loom'&&!$('how').textContent.includes(String(w+1))) fail('warp');
    } } }
  return {charts,squares,bad};
};
if (require.main===module) srv.listen(0,async()=>{ const b=await chromium.launch(), all=['filet','tapestry','c2c','knit','cross','loom','fuse','latch','diamond'];
  const jobs=['tr','en'].flatMap(lang=>[0,3,6].map(i=>({lang,crafts:all.slice(i,i+3)})));
  const res=await Promise.all(jobs.map(async j=>{ const p=await (await b.newContext()).newPage(); p.on('pageerror',e=>console.log('page error',e.message)); await p.goto('http://localhost:'+srv.address().port); return p.evaluate(inPage,j); }));
  const bad=res.flatMap(r=>r.bad), sum=k=>res.reduce((a,r)=>a+r[k],0); console.log(`${sum('charts')} charts re-made from their written rows, ${sum('squares')} squares, ${bad.length} problems`); bad.slice(0,20).forEach(x=>console.log(' -',x)); process.exitCode=bad.length?1:0; await b.close(); srv.close(); });
