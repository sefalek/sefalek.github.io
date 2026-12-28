// node check-lang.cjs           checks every list in lang/ against the English texts of the app
// node check-lang.cjs keys      writes all English texts to lang-keys.json (needs Playwright)
const fs=require('fs'), D=__dirname+'/', {spawn}=require('child_process'), keysFile=D+'lang-keys.json';
async function keys() {
  const {chromium}=require('playwright'), s=spawn('python3',['-m','http.server','8150','-d',D],{stdio:'ignore'}); await new Promise(r=>setTimeout(r,600)); const b=await chromium.launch(), left=new Set(), K={};
  const add=(k,where)=>{ if (!(k in K)&&!/NaN|undefined|^(US terms. Chain|Set up) .0..1./.test(k)) K[k]=where; };
  const page=async()=>{ const c=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'}), p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>m.text().startsWith('ERR')&&console.log(m.text())); await p.addInitScript(()=>{ if (!localStorage['crafts-v1']) localStorage['crafts-v1']=JSON.stringify({lang:'xx',ids:[],counters:[]}); }); await p.goto('http://localhost:8150/'); await p.waitForTimeout(400); return p; };
  const p=await page();
  for (const k of await p.evaluate(()=>{ const v=new Map(); const m=(k,w)=>{ if (!v.has(k)) v.set(k,w); }; const take=w=>{ for (const k of I18N.missed) m(k,w); I18N.missed.clear(); };
    // what the page itself needed, by table
    const all=[...I18N.missed]; I18N.missed.clear(); const say=(s,w)=>{ I18N.say(s); take(w); }; const raw=s=>String(s).replace(/^⟪|⟫$/g,'');
    // functions: every branch, by trying different numbers and both hands
    const N=[0,1,2,3,5,12], A=CRAFTS.A(); for (const left of [false,true]) { A.left=left; for (const [k,,f] of I18N.fns) { const run=(...a)=>{ try { f(...a); } catch {} }; if (k==='note') { for (const r0 of [0,8]) for (const e of [0,3]) for (const kn of [0,1]) run('model',{tr:'x',en:'part',r0,e,k:kn}); continue; } for (const x of [...N,'word']) for (const y of [...N,'word']) for (const z of [0,1,'word']) run(x,y,z,'word'); } } A.left=false; take('sentence with values');
    const add=(list,w)=>{ for (const k of list) if (!v.has(k)) v.set(k,w); }; add(all,'text'); return [...v]; })) add(...k);
  const names=await p.evaluate(()=>{ const u=s=>s.replace(/^⟪|⟫$/g,''); return {pat:PATTERNS.map(e=>u(e[2])),size:MODELS.flatMap(m=>m.sizes.map(z=>u(z.en))),model:MODELS.map(m=>u(m.en)),lesson:DICT.flatMap(d=>[u(d[3])]),how:DICT.flatMap(d=>d[5].map(u))}; }); for (const [w,l] of Object.entries(names)) for (const k of l) if (K[k]==='text') K[k]={pat:'pattern name',size:'size name',model:'model name',lesson:'lesson title',how:'lesson step'}[w];
  // the written steps of all models in every size and many gauges
  const n=await p.evaluate(()=>MODELS.length), part=async a=>{ const q=await page(); const r=await q.evaluate(([a,n])=>{ I18N.missed.clear(); for (let i=a;i<n;i+=4) { const m=MODELS[i]; for (const z of m.sizes) for (const f of [.55,.7,.8,.9,1,1.07,1.15,1.3,1.6,2]) for (const g of [.85,1,1.2]) { try { m.make(z,Math.max(5,Math.round(m.S*f)),Math.max(5,Math.round(m.R*f*g))); } catch (e) { if (f===1&&g===1) console.log('ERR',m.k,e.message); } } } return [...I18N.missed]; },[a,n]); await q.context().close(); return r; };
  for (const r of await Promise.all([0,1,2,3].map(part))) for (const k of r) add(k,'instruction');
  // walk through the screens: words that are still plain English
  const look=async w=>{ for (const t of await p.evaluate(()=>{ const o=[]; const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); while (tw.nextNode()) { const e=tw.currentNode.parentElement; if (['SCRIPT','STYLE'].includes(e.tagName)||e.closest('#lang')) continue; const s=tw.currentNode.data; let clean='', d=0; for (const c of s) { if (c==='⟪') d++; else if (c==='⟫') d--; else if (!d) clean+=c; } if (/\p{L}{2}/u.test(clean)) o.push(clean.trim().slice(0,90)); } for (const e of document.querySelectorAll('[aria-label],[placeholder],[alt]')) for (const a of ['aria-label','placeholder','alt']) { const s=e.getAttribute(a); if (s&&/\p{L}{2}/u.test(s)&&!s.includes('⟪')) o.push(a+': '+s.slice(0,60)); } return o; })) left.add(w+': '+t); for (const k of await p.evaluate(()=>{ const r=[...I18N.missed]; I18N.missed.clear(); return r; })) add(k,'text'); };
  for (const t of ['home','models','learn','projects','profile','gallery','chart']) { await p.evaluate(t=>CRAFTS.open(t),t); await look(t); } for (const t of ['count','conv','stash','set']) { await p.evaluate(t=>{ CRAFTS.setTool(t); CRAFTS.open('tools'); },t); await look(t); }
  for (const c of await p.evaluate(()=>[...document.querySelectorAll('#crafts button')].map(b=>b.dataset.c))) { await p.evaluate(c=>{ CRAFTS.open('chart'); document.querySelector(`#crafts [data-c=${c}]`).click(); document.querySelector('#rows').open=true; },c); await look('chart '+c); }
  for (let i=0;i<n;i+=9) { await p.evaluate(i=>CRAFTS.openModel(MODELS[i]),i); await look('model'); }
  await b.close(); s.kill(); fs.writeFileSync(keysFile,JSON.stringify(K,null,0).replace(/","/g,'",\n"')); const c={}; for (const [k,w] of Object.entries(K)) { (c[w]||=[0,0])[0]++; c[w][1]+=k.length; } console.log(c); console.log([...left].join('\n')||'no plain words left');
}
function check() {
  const K=Object.keys(JSON.parse(fs.readFileSync(keysFile))), slots=s=>(s.match(/\{\d+\}/g)||[]).sort().join(); let bad=0; const say=(...a)=>{ bad++; if (bad<200) console.log(...a); }, only=process.argv[2];
  for (const f of fs.readdirSync(D+'lang').filter(f=>f.endsWith('.js')&&(!only||f===only+'.js'))) { let d; try { d=new Function('I18N',fs.readFileSync(D+'lang/'+f,'utf8')+';return I18N.data')({}); } catch (e) { say(f,'does not load:',e.message); continue; }
    for (const k of K) { const v=d[k]; if (typeof v!=='string'||!v.trim()) { say(f,'missing:',k); continue; } if (slots(k)!==slots(v)&&!k.startsWith('US crochet terms')) say(f,'place holders:',k,'→',v); if (/[<>]/.test(v)&&!/[<>]/.test(k)) say(f,'mark-up:',v); if (/\d/.test(v.replace(/\{\d+\}/g,''))&&!/\d/.test(k.replace(/\{\d+\}/g,''))) say(f,'number that is not in the English text:',k,'→',v); if (k.endsWith(':')!==/[:：]$/.test(v)) say(f,'colon at the end:',k,'→',v); }
    for (const k in d) if (!K.includes(k)) say(f,'not used:',k); for (const k of ['{0} open','{0} filled']) if (!/^\{0\} [^,\d]+$/.test(d[k]||'')) say(f,'must be "{0} word":',d[k]); if (d['{0} open']===d['{0} filled']) say(f,'open = filled'); }
  console.log(K.length,'texts,',bad,'problems'); process.exitCode=bad?1:0;
}
process.argv[2]==='keys'?keys():check();
