// node pictures.cjs <folder> [codes…]: phone pictures (1080×1920) for the store page in every language, with a line from store/<code>.txt on top, and the wide picture (1024×500).
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=__dirname+'/../crafts/',S=__dirname+'/store/',[out,...want]=process.argv.slice(2),codes=want.length?want:fs.readdirSync(S).map(f=>f.slice(0,-4));
const TYPE={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json'};
const web=http.createServer((q,r)=>{ const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')); fs.readFile(f,(e,d)=>{ r.writeHead(e?404:200,{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream'}); r.end(d); }); });
const SHOTS=[ // bullet of the store text, and how to get to the screen
  [0,()=>CRAFTS.open('models')],
  [2,()=>{ CRAFTS.open('gallery'); document.querySelector('#gal .tile[data-k=cat]').click(); }],
  [4,()=>{ CRAFTS.openModel(MODELS.find(m=>m.k==='pullwom')); document.querySelector('#mgo').click(); document.querySelector('.wk').click(); document.querySelector('#wnext').click(); }],
  [5,()=>{ document.querySelector('#wclose')?.click(); CRAFTS.open('tools'); CRAFTS.setTool('count'); }],
  [3,()=>{ CRAFTS.open('learn'); document.querySelectorAll('#t-learn .lesson')[3].click(); }],
  [9,()=>{ document.querySelector('#anclose').click(); CRAFTS.open('tools'); CRAFTS.setTool('calc'); }],
  [1,()=>{ CRAFTS.openModel(MODELS.find(m=>m.k==='mc-wall')); }]];
(async()=>{ await new Promise(r=>web.listen(0,r)); const url=`http://localhost:${web.address().port}/`, b=await chromium.launch(), jobs=[...codes];
  const one=async c=>{ const text=fs.readFileSync(S+c+'.txt','utf8').split('\n'), lines=text.filter(l=>l.startsWith('• ')).map(l=>l.slice(2)), dir=out+'/'+c, rtl=c==='ar'||c==='fa'; fs.mkdirSync(dir,{recursive:true});
    const x=await b.newContext({viewport:{width:400,height:620},deviceScaleFactor:2.25,serviceWorkers:'block',reducedMotion:'reduce'}), p=await x.newPage(), f=await x.newPage();
    await p.addInitScript(l=>{ localStorage['crafts-v1']=JSON.stringify({lang:l,noads:true,ids:[],counters:[{n:'',v:23,to:40},{n:'',v:6}]}); },c); await p.goto(url); await p.waitForFunction(()=>window.CRAFTS&&document.querySelectorAll('#gal .tile').length); await p.addStyleTag({content:'.ad{display:none!important}'});
    const frame=async(size,html,file)=>{ await f.setViewportSize(size); await f.setContent(`<html lang="${c}" dir="${rtl?'rtl':'ltr'}"><style>*{box-sizing:border-box}body{margin:0;background:#E9DFD5;color:#443C36;font-family:system-ui,"Noto Sans",sans-serif;height:100vh;display:flex}</style>${html}</html>`); await f.waitForTimeout(150); return f.screenshot({path:file,type:'jpeg',quality:88,scale:'css'}); };
    for (let i=0;i<SHOTS.length;i++) { const [n,go]=SHOTS[i]; await p.evaluate(go); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(900); const pic=(await p.screenshot()).toString('base64');
      await frame({width:1080,height:1920},`<body style="flex-direction:column;align-items:center"><div style="height:430px;padding:40px 70px 24px;display:flex;align-items:center;text-align:center;font-weight:600;line-height:1.3;font-size:${lines[n].length>110?42:lines[n].length>75?48:54}px"><div>${lines[n]}</div></div><img style="width:900px;height:1400px;border-radius:44px;border:10px solid #443C36" src="data:image/png;base64,${pic}"></body>`,`${dir}/${i+1}.jpg`); }
    const pics=['womcardi','a-bunny','mc-wall','scarf-cable'].map(k=>`<img style="width:230px;height:230px;object-fit:cover;border-radius:28px" src="data:image/webp;base64,${fs.existsSync(R+`img/m/${k}.webp`)?fs.readFileSync(R+`img/m/${k}.webp`).toString('base64'):''}">`).join('');
    await frame({width:1024,height:500},`<body style="align-items:center;gap:34px;padding:0 40px"><div style="flex:1;font-size:46px;font-weight:700;line-height:1.2">${text[0]}</div><div style="display:grid;grid-template-columns:230px 230px;gap:10px">${pics}</div></body>`,`${dir}/wide.jpg`); await x.close(); };
  await Promise.all([1,2,3].map(async()=>{ for (let c;c=jobs.shift();) await one(c).catch(e=>{ console.log(c,'FAILED',e.message); process.exitCode=1; }); })); await b.close(); web.close(); console.log('done'); })();
