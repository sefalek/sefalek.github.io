// Own recipes (PDF or photos), album, backup file, moving stitch drawings, and the bridge to the Android app.
// Nothing here uses a server: files stay in this device's IndexedDB.
{
'use strict';
const C=window.CRAFTS, {el,twice,num}=C, N=window.CraftsNative, $=id=>document.getElementById(id), A=()=>C.A();
const X={
en:{ projects:'Projects', files:'My recipes', album:'Album', addPdf:'Add a recipe (PDF or photos)', pdfHelp:'Open a recipe you already have and mark the row you are on. Photos chosen together become the pages of one recipe. The file stays on your device.', noFiles:'No recipes yet.', pages:n=>n===1?'1 page':`${n} pages`, count:n=>`row counter ${n}`, open:'Open', del:'Delete', name:'Recipe name', badFile:n=>`${n} could not be opened.`, locked:n=>`${n} is protected by a password. Save a copy without the password and add that.`, close:'Close', prevPage:'Previous page', nextPage:'Next page', zoomIn:'Zoom in', zoomOut:'Zoom out', page:(a,b)=>`${a} / ${b}`, next:'Next row ↓', up:'Move the marker up', less:'One row fewer', thin:'Thinner', thick:'Thicker', loading:'Opening…', mark:'Tap the page to put the marker on your row.',
  addPhoto:'Add photos of my work', photoHelp:'Photos are made smaller and stay on your device. The place where they were taken is removed.', noPhotos:'No photos yet.', note:'Note', save:'Save to device', full:'There is not enough room on this device.',
  bT:'Backup', bHelp:'One file with your projects, counters, yarn, recipes and album. Keep it in Google Drive, in an e-mail or on a computer, and open it here on your new phone.', bMake:'Save a backup file', bLoad:'Restore from a backup file', bDone:'The backup file is ready.', bBad:'This is not a backup of this app, or the file is damaged. Nothing was changed.', bAsk:(d,p,f)=>`Backup of ${d}: ${num(p)} projects, ${num(f)} recipes and photos. It replaces everything now on this device.`, bGo:'Replace and restore', bNo:'Cancel', bUse:m=>`Space used on this device: about ${m} MB.`, bLast:d=>`Last backup: ${d}.`, bNever:'No backup saved yet.', bBuy:'Purchases are not in the file. They come back from Google Play.', wait:'Please wait…',
  gT:'Google backup', gHelp:'The app also keeps a copy that Android puts in your own Google account, if backup is switched on in the phone settings. On a new phone it comes back when you install the app from Google Play with the same account. Android usually does this once a day, on Wi-Fi and while charging.', gTime:d=>`Copy prepared: ${d}.`, gPart:'Your files are too large for the Google copy, so some recipes or photos are left out. Save a backup file as well.', gNone:'The first copy is not ready yet.', ads:'Ad privacy choices',
  rem:'You have not saved a backup for a while. If this phone is lost, your work is lost too.', later:'Later', anPrev:'‹ Back', anNext:'Forward ›', play:'Play', pause:'Pause', slow:'Slow', learned:'I have learned this', anNum:'The number at the top right is the number of loops on the hook or stitches on the needles.', buyText:'Google Play takes the payment. The purchase belongs to your Google account and comes back on a new phone.', buyFail:'The purchase was not completed. Nothing was opened.', buyWait:'The payment is waiting for approval. The pattern opens when Google Play confirms it.', noPlay:'Google Play cannot be reached now. Please try again later.' },
tr:{ projects:'Projeler', files:'Tariflerim', album:'Albüm', addPdf:'Tarif ekle (PDF veya fotoğraf)', pdfHelp:'Elinizdeki tarifi açın ve kaldığınız satırı işaretleyin. Birlikte seçtiğiniz fotoğraflar tek tarifin sayfaları olur. Dosya cihazınızdan çıkmaz.', noFiles:'Henüz tarif yok.', pages:n=>`${n} sayfa`, count:n=>`sıra sayacı ${n}`, open:'Aç', del:'Sil', name:'Tarif adı', badFile:n=>`${n} açılamadı.`, locked:n=>`${n} parolayla korunuyor. Parolasız bir kopyasını kaydedip onu ekleyin.`, close:'Kapat', prevPage:'Önceki sayfa', nextPage:'Sonraki sayfa', zoomIn:'Yakınlaştır', zoomOut:'Uzaklaştır', page:(a,b)=>`${a} / ${b}`, next:'Sonraki sıra ↓', up:'İşareti yukarı al', less:'Bir sıra eksilt', thin:'İnce', thick:'Kalın', loading:'Açılıyor…', mark:'İşareti satırınıza koymak için sayfaya dokunun.',
  addPhoto:'Yaptığım işin fotoğrafını ekle', photoHelp:'Fotoğraflar küçültülür ve cihazınızda kalır. Çekildiği yer bilgisi silinir.', noPhotos:'Henüz fotoğraf yok.', note:'Not', save:'Cihaza kaydet', full:'Bu cihazda yeterli yer yok.',
  bT:'Yedek', bHelp:'Projeleriniz, sayaçlarınız, ipleriniz, tarifleriniz ve albümünüz tek dosyada toplanır. Dosyayı Google Drive\'da, e-postanızda veya bilgisayarda saklayın; yeni telefonunuzda buradan açın.', bMake:'Yedek dosyası kaydet', bLoad:'Yedek dosyasından geri yükle', bDone:'Yedek dosyası hazır.', bBad:'Bu dosya bu uygulamanın yedeği değil ya da bozulmuş. Hiçbir şey değişmedi.', bAsk:(d,p,f)=>`${d} tarihli yedek: ${num(p)} proje, ${num(f)} tarif ve fotoğraf. Şu an bu cihazda olan her şeyin yerine geçer.`, bGo:'Değiştir ve geri yükle', bNo:'Vazgeç', bUse:m=>`Bu cihazda kullanılan yer: yaklaşık ${m} MB.`, bLast:d=>`Son yedek: ${d}.`, bNever:'Henüz yedek alınmadı.', bBuy:'Satın aldıklarınız dosyada yoktur, Google Play\'den geri gelir.', wait:'Lütfen bekleyin…',
  gT:'Google yedeği', gHelp:'Uygulama ayrıca bir kopya hazırlar. Telefon ayarlarında yedekleme açıksa Android bu kopyayı sizin Google hesabınıza koyar. Yeni telefonda uygulamayı aynı hesapla Google Play\'den kurunca geri gelir. Android bunu genellikle günde bir kez, Wi-Fi\'da ve şarjdayken yapar.', gTime:d=>`Kopya hazırlandı: ${d}.`, gPart:'Dosyalarınız Google kopyası için çok büyük; bazı tarifler veya fotoğraflar dışarıda kaldı. Ayrıca yedek dosyası da kaydedin.', gNone:'İlk kopya henüz hazır değil.', ads:'Reklam gizlilik seçenekleri',
  rem:'Bir süredir yedek almadınız. Telefon kaybolursa emeğiniz de kaybolur.', later:'Sonra', anPrev:'‹ Geri', anNext:'İleri ›', play:'Oynat', pause:'Durdur', slow:'Yavaş', learned:'Bunu öğrendim', anNum:'Sağ üstteki sayı, tığdaki ya da şişlerdeki ilmek sayısıdır.', buyText:'Ödemeyi Google Play alır. Satın aldığınız desen Google hesabınıza bağlıdır, yeni telefonda geri gelir.', buyFail:'Satın alma tamamlanmadı. Hiçbir şey açılmadı.', buyWait:'Ödeme onay bekliyor. Google Play onaylayınca desen açılır.', noPlay:'Google Play\'e şu an ulaşılamıyor. Lütfen sonra tekrar deneyin.' } };
const x=()=>X[A().lang]||X.en, day=d=>new Date(d).toLocaleDateString(A().lang,{day:'numeric',month:'long',year:'numeric'}), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
C.x=x;

/* ---------- files on this device ---------- */
let dbp; const db=()=>dbp||=new Promise((ok,no)=>{ const r=indexedDB.open('crafts-files',1); r.onupgradeneeded=()=>{ for (const s of ['docs','state','photos']) r.result.createObjectStore(s,{keyPath:'id'}); }; r.onsuccess=()=>ok(r.result); r.onerror=()=>{ dbp=null; no(r.error); }; });
const tx=async(stores,mode,run)=>{ const d=await db(); return new Promise((ok,no)=>{ const t=d.transaction(stores,mode); let out; t.oncomplete=()=>ok(out?.result); t.onerror=t.onabort=()=>no(t.error); out=run(n=>t.objectStore(n)); }); };
let edits=0; const all=s=>tx([s],'readonly',f=>f(s).getAll()), one=(s,id)=>tx([s],'readonly',f=>f(s).get(id)), put=(s,v)=>{ edits++; return tx([s],'readwrite',f=>f(s).put(v)); };
const drop=(...pairs)=>{ edits++; return tx([...new Set(pairs.map(p=>p[0]))],'readwrite',f=>{ pairs.forEach(([s,id])=>f(s).delete(id)); }); };
const keep=()=>navigator.storage?.persist?.().catch(()=>{});
async function shrink(file,max,q) { const url=URL.createObjectURL(file); try { const im=new Image(); im.src=url; await im.decode(); const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.naturalWidth*k)); c.height=Math.max(1,Math.round(im.naturalHeight*k)); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height); return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('image')),'image/jpeg',q)); } finally { URL.revokeObjectURL(url); } }
const at=p=>new URL('lib/'+p,document.baseURI).href;
let lib; const pdfjs=()=>lib||=import(at('pdf.js')).then(m=>{ m.GlobalWorkerOptions.workerSrc=at('pdf.worker.js'); return m; }).catch(e=>{ lib=null; throw e; });
const openPdf=async blob=>(await pdfjs()).getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false,standardFontDataUrl:at('fonts/')}).promise;

/* ---------- my recipes ---------- */
let mine='projects', said='';
const fileButton=(label,accept,run)=>{ const i=el('input',{type:'file',className:'sr',accept,multiple:true}); i.onchange=async()=>{ const f=[...i.files]; i.value=''; if (f.length) await run(f); }; return el('label',{className:'file'},el('b',{textContent:label}),i); };
async function addDocs(files) {
  said=x().loading; drawFiles(); const bad=[]; let room=true; const pics=[], isPdf=f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name);
  const store=async(name,type,blobs,n)=>{ try { await put('docs',{id:uid(),name:name.slice(0,80),type,blobs,n,date:Date.now()}); } catch { room=false; } };
  for (const f of files) try { if (isPdf(f)) { const p=await openPdf(f), n=p.numPages; await p.loadingTask.destroy(); await store(f.name.replace(/\.pdf$/i,''),'pdf',[new Blob([await f.arrayBuffer()],{type:'application/pdf'})],n); } else pics.push([f,await shrink(f,2400,.88)]); } catch (e) { bad.push(e?.name==='PasswordException'?x().locked(f.name):x().badFile(f.name)); }
  if (pics.length) await store(pics[0][0].name.replace(/\.\w+$/,''),'img',pics.map(p=>p[1]),pics.length);
  keep(); said=[...bad,...(room?[]:[x().full])].join(' '); drawFiles();
}
async function drawFiles() {
  const box=$('q-files'); let list=[],st=[]; try { [list,st]=await Promise.all([all('docs'),all('state')]); } catch { said=x().full; }
  box.replaceChildren(fileButton(x().addPdf,'application/pdf,image/*',addDocs),el('small',{textContent:x().pdfHelp}),el('p',{className:'ok',textContent:said,role:'status'}),...(list.length?[]:[el('p',{style:'margin:0',textContent:x().noFiles})]),...list.sort((a,b)=>b.date-a.date).map(d=>{ const s=st.find(q=>q.id===d.id), nm=el('input',{type:'text',value:d.name,maxLength:80,onchange:e=>{ d.name=e.target.value.trim()||d.name; put('docs',d).catch(()=>{}); }}); nm.setAttribute('aria-label',x().name);
    return el('div',{className:'card'},nm,el('div',{className:'line'},el('span',{className:'grow',textContent:x().pages(d.n)+(s?.count?', '+x().count(s.count):'')}),el('button',{textContent:x().open,onclick:()=>openDoc(d)}),twice(el('button',{textContent:x().del}),async()=>{ await drop(['docs',d.id],['state',d.id]).catch(()=>{}); drawFiles(); }))); }));
}
/* the reader: a page, a coloured marker on the current row, and a counter */
let R=null, job=0;
const saveState=()=>{ clearTimeout(R.t); const s=R.s; R.t=setTimeout(()=>put('state',s).catch(()=>{}),300); };
async function openDoc(d) {
  const s=await one('state',d.id).catch(()=>null)||{id:d.id,page:0,count:0,h:.03,y:{}}; R={d,s,zoom:1,pdf:null}; $('reader').hidden=false; readerText(); $('rclose').focus(); $('rmsg').textContent=x().loading; const mineR=R;
  try { if (d.type==='pdf') { const p=await openPdf(d.blobs[0]); if (R!==mineR) return p.loadingTask.destroy(); R.pdf=p; } await drawPage(true); } catch { if (R===mineR) $('rmsg').textContent=x().badFile(d.name); }
}
function readerText() { const t=x(); for (const [id,v,l] of [['rclose',t.close],['rgo',t.next],['rthin',t.thin],['rthick',t.thick],['rprev','‹',t.prevPage],['rnext','›',t.nextPage],['rout','−',t.zoomOut],['rin','+',t.zoomIn],['rup','↑',t.up],['rless','−1',t.less]]) { $(id).textContent=v; if (l) $(id).setAttribute('aria-label',l); } }
async function drawPage(top) {
  if (!R) return; const me=++job, {d,s}=R, cv=$('rcv'), W=Math.max(200,Math.min(1100,$('rview').clientWidth)-2)*R.zoom, dpr=Math.min(3,devicePixelRatio||1); s.page=Math.max(0,Math.min(d.n-1,s.page)); $('rpage').textContent=x().page(s.page+1,d.n); $('rprev').disabled=!s.page; $('rnext').disabled=s.page>=d.n-1; $('rout').disabled=R.zoom<=1; $('rin').disabled=R.zoom>=4; $('rcount').textContent=s.count;
  const c=document.createElement('canvas'), fit=(w,h)=>{ const k=Math.min(dpr*W/w,5000/w,5000/h,Math.sqrt(16e6/(w*h))); return k; }; let ratio;
  if (R.pdf) { const p=await R.pdf.getPage(s.page+1); if (me!==job) return; const v0=p.getViewport({scale:1}), v=p.getViewport({scale:fit(v0.width,v0.height)}); c.width=Math.floor(v.width); c.height=Math.floor(v.height); ratio=v0.height/v0.width; await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise; }
  else { const b=await createImageBitmap(d.blobs[s.page]); const k=Math.min(1,fit(b.width,b.height)); c.width=Math.round(b.width*k); c.height=Math.round(b.height*k); ratio=b.height/b.width; c.getContext('2d').drawImage(b,0,0,c.width,c.height); b.close(); }
  if (me!==job||!R) return; cv.width=c.width; cv.height=c.height; cv.getContext('2d').drawImage(c,0,0); cv.style.width=W+'px'; cv.style.height=W*ratio+'px'; $('rmsg').textContent=s.y[s.page]===undefined?x().mark:''; if (top) $('rview').scrollTop=0; band(true);
}
function band(show) { const {s}=R, y=s.y[s.page], b=$('rband'), H=$('rcv').offsetHeight; b.hidden=y===undefined; if (b.hidden) return; b.style.top=y*H+'px'; b.style.height=s.h*H+'px'; if (show) { const v=$('rview'), t=y*H; if (t<v.scrollTop+30||t+s.h*H>v.scrollTop+v.clientHeight-30) v.scrollTop=t-v.clientHeight*.4; } }
const count=n=>{ R.s.count=Math.max(0,R.s.count+n); $('rcount').textContent=R.s.count; }, turn=n=>{ R.s.page+=n; saveState(); drawPage(true).catch(()=>{ $('rmsg').textContent=x().badFile(R.d.name); }); };
$('rsheet').onclick=e=>{ if (!R) return; const r=$('rcv').getBoundingClientRect(), s=R.s; s.y[s.page]=Math.max(0,Math.min(1-s.h,(e.clientY-r.top)/r.height-s.h/2)); $('rmsg').textContent=''; band(); saveState(); };
$('rgo').onclick=()=>{ const s=R.s, y=s.y[s.page]; count(1); if (y===undefined) s.y[s.page]=0; else if (y+s.h*1.5>1&&s.page<R.d.n-1) { s.y[s.page+1]=0; return turn(1); } else s.y[s.page]=Math.min(1-s.h,y+s.h); if (A().vib) navigator.vibrate?.(40); $('rmsg').textContent=''; band(true); saveState(); };
$('rup').onclick=()=>{ const s=R.s; if (s.y[s.page]===undefined) return; s.y[s.page]=Math.max(0,s.y[s.page]-s.h); band(true); saveState(); }; $('rless').onclick=()=>{ count(-1); saveState(); };
const thick=k=>{ const s=R.s; s.h=Math.max(.008,Math.min(.25,s.h*k)); if (s.y[s.page]!==undefined) s.y[s.page]=Math.min(1-s.h,s.y[s.page]); band(); saveState(); }; $('rthin').onclick=()=>thick(1/1.2); $('rthick').onclick=()=>thick(1.2);
$('rprev').onclick=()=>turn(-1); $('rnext').onclick=()=>turn(1); const zoom=k=>{ const v=$('rview'), p=v.scrollTop/Math.max(1,v.scrollHeight); R.zoom=Math.max(1,Math.min(4,R.zoom*k)); drawPage().then(()=>{ v.scrollTop=p*v.scrollHeight; }).catch(()=>{}); }; $('rin').onclick=()=>zoom(1.35); $('rout').onclick=()=>zoom(1/1.35);
async function closeDoc() { if (!R) return; clearTimeout(R.t); const {s,pdf}=R; R=null; job++; $('reader').hidden=true; await put('state',s).catch(()=>{}); pdf?.loadingTask.destroy(); drawFiles(); }
$('rclose').onclick=closeDoc; addEventListener('pagehide',()=>{ if (R) put('state',R.s).catch(()=>{}); }); addEventListener('keydown',e=>{ if (e.key==='Escape'&&R) closeDoc(); }); let rz; addEventListener('resize',()=>{ clearTimeout(rz); rz=setTimeout(()=>R&&drawPage().catch(()=>{}),200); });

/* ---------- album ---------- */
let urls=[], shown=null, saidA='';
async function drawAlbum() {
  const box=$('q-album'); let list=[]; try { list=await all('photos'); } catch { saidA=x().full; } urls.forEach(u=>URL.revokeObjectURL(u)); urls=[];
  box.replaceChildren(fileButton(x().addPhoto,'image/*',async f=>{ const bad=[]; saidA=''; for (const q of f) { let b; try { b=await shrink(q,1600,.85); } catch { bad.push(x().badFile(q.name)); continue; } try { await put('photos',{id:uid(),blob:b,note:'',date:Date.now()}); } catch { bad.push(x().full); break; } } keep(); saidA=bad.join(' '); drawAlbum(); }),el('small',{textContent:x().photoHelp}),el('p',{className:'ok',textContent:saidA,role:'status'}),...(list.length?[]:[el('p',{style:'margin:0',textContent:x().noPhotos})]),
    el('div',{className:'pics'},...list.sort((a,b)=>b.date-a.date).map(p=>{ const u=URL.createObjectURL(p.blob); urls.push(u); return el('button',{onclick:()=>view(p,u)},el('img',{src:u,alt:p.note||day(p.date),loading:'lazy'}),p.note||day(p.date)); })));
}
function view(p,u) { shown=p; const t=x(); $('phimg').src=u; $('phimg').alt=p.note||day(p.date); $('phl').textContent=t.note; $('phn').value=p.note; $('phsave').textContent=t.save; $('phclose').textContent=t.close; const b=$('phdel'); delete b.dataset.sure; b.textContent=t.del; twice(b,async()=>{ shown=null; $('photo').close(); await drop(['photos',p.id]).catch(()=>{}); drawAlbum(); }); $('photo').showModal(); }
$('phsave').onclick=()=>C.saveFile(`${new Date(shown.date).toISOString().slice(0,10)}.jpg`,shown.blob).catch(()=>{}); $('phclose').onclick=()=>$('photo').close(); $('photo').onclose=async()=>{ if (shown&&shown.note!==$('phn').value) { shown.note=$('phn').value; await put('photos',shown).catch(()=>{}); drawAlbum(); } shown=null; };

/* ---------- backup: one file. 8 letters, length of the list, the list (JSON), then the files one after another ---------- */
const MAGIC='CRAFTS1\n';
async function pack(limit=Infinity) {
  const ls={}; for (let i=0;i<localStorage.length;i++) { const k=localStorage.key(i); if (k===C.KEY||k.startsWith(C.PK)) ls[k]=localStorage.getItem(k); } if (ls[C.KEY]) { const a=JSON.parse(ls[C.KEY]); delete a.own; delete a.all; ls[C.KEY]=JSON.stringify(a); }
  const [docs,state,photos]=await Promise.all(['docs','state','photos'].map(s=>all(s).catch(()=>[]))), head={v:1,date:Date.now(),partial:false,ls,docs:[],photos:[],state}, blobs=[]; let room=limit-new Blob([JSON.stringify(ls)]).size-2e5;
  const size=d=>d.blobs.reduce((a,b)=>a+b.size,0), take=n=>{ if (n>room) { head.partial=true; return false; } room-=n; return true; };
  for (const p of photos.sort((a,b)=>b.date-a.date)) if (take(p.blob.size)) { head.photos.push({id:p.id,note:p.note,date:p.date,size:p.blob.size}); blobs.push(p.blob); }
  for (const d of docs.sort((a,b)=>size(a)-size(b))) if (take(size(d))) { head.docs.push({id:d.id,name:d.name,type:d.type,n:d.n,date:d.date,sizes:d.blobs.map(b=>b.size)}); blobs.push(...d.blobs); }
  const list=new TextEncoder().encode(JSON.stringify(head)), len=new Uint8Array(4); new DataView(len.buffer).setUint32(0,list.length,true); return {blob:new Blob([MAGIC,len,list,...blobs],{type:'application/octet-stream'}),partial:head.partial};
}
// reads and checks the whole file before anything is changed; throws when something is wrong
async function unpack(file) {
  const no=()=>{ throw new Error('backup'); }, str=v=>typeof v==='string', int=v=>Number.isSafeInteger(v)&&v>=0; if (file.size<12||await file.slice(0,8).text()!==MAGIC) no(); const len=new DataView(await file.slice(8,12).arrayBuffer()).getUint32(0,true); if (len>1e8||12+len>file.size) no();
  const h=JSON.parse(await file.slice(12,12+len).text()); if (h.v!==1||!int(h.date)||!h.ls||typeof h.ls!=='object'||![h.docs,h.photos,h.state].every(Array.isArray)) no();
  const ls={}; for (const [k,v] of Object.entries(h.ls)) { if (!str(v)||!(k===C.KEY||k.startsWith(C.PK))) no(); const q=JSON.parse(v); if (!q||typeof q!=='object') no(); if (k===C.KEY) { delete q.own; delete q.all; const im=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);/.test(v)?v:''; q.avatar=im(q.avatar); if (q.mp&&typeof q.mp==='object') for (const m of Object.values(q.mp)) if (m) m.cover=im(m.cover); } else for (const f of ['photo','cover']) if (q[f]&&!/^data:image\/(jpeg|png|webp);/.test(q[f])) q[f]=null; ls[k]=JSON.stringify(q); } if (!ls[C.KEY]) no();
  let pos=12+len; const cut=(n,type)=>{ if (!int(n)||pos+n>file.size) no(); const b=file.slice(pos,pos+n,type); pos+=n; return b; };
  const photos=h.photos.map(p=>{ if (!str(p.id)||!str(p.note)||!int(p.date)) no(); return {id:p.id,note:p.note.slice(0,120),date:p.date,blob:cut(p.size,'image/jpeg')}; });
  const docs=h.docs.map(d=>{ if (!str(d.id)||!str(d.name)||!['pdf','img'].includes(d.type)||!int(d.n)||!int(d.date)||!Array.isArray(d.sizes)||!d.sizes.length) no(); return {id:d.id,name:d.name.slice(0,80),type:d.type,n:d.type==='img'?d.sizes.length:d.n,date:d.date,blobs:d.sizes.map(n=>cut(n,d.type==='pdf'?'application/pdf':'image/jpeg'))}; }); if (pos!==file.size) no();
  const f=v=>typeof v==='number'&&v>=0&&v<=1, state=h.state.filter(s=>s&&docs.some(d=>d.id===s.id)&&int(s.page)&&int(s.count)&&f(s.h)&&s.y&&typeof s.y==='object'&&Object.values(s.y).every(f)).map(({id,page,count,h,y})=>({id,page,count,h,y}));
  return {date:h.date,ls,docs,photos,state,projects:Object.keys(ls).length-1};
}
async function restore(b) {
  // the files are copied into memory first, so that a source that disappears cannot leave half a restore
  const copy=async q=>new Blob([await q.arrayBuffer()],{type:q.type}); for (const p of b.photos) p.blob=await copy(p.blob); for (const d of b.docs) for (let i=0;i<d.blobs.length;i++) d.blobs[i]=await copy(d.blobs[i]);
  const cur=C.get(C.KEY)||{}, a=JSON.parse(b.ls[C.KEY]); a.own=Array.isArray(cur.own)?cur.own:[]; a.all=!!cur.all; b.ls[C.KEY]=JSON.stringify(a); C.stop();
  const old={}; for (let i=localStorage.length;i--;) { const k=localStorage.key(i); if (k===C.KEY||k.startsWith(C.PK)) old[k]=localStorage.getItem(k); }
  const write=o=>{ for (const k of Object.keys({...old,...b.ls})) localStorage.removeItem(k); for (const k in o) localStorage.setItem(k,o[k]); };
  try { write(b.ls); await tx(['docs','state','photos'],'readwrite',f=>{ for (const s of ['docs','state','photos']) { f(s).clear(); b[s].forEach(v=>f(s).put(v)); } }); } catch (e) { write(old); throw e; }
  location.reload();
}
let saidB=''; const mb=n=>num(n/1048576,n<1e7?1:0);
async function backup() {
  const box=$('backup'); if (!box) return; const t=x(), a=A(), say=el('p',{className:'ok',role:'status',textContent:saidB}), use=el('small'); navigator.storage?.estimate?.().then(e=>{ use.textContent=t.bUse(mb(e.usage||0)); }).catch(()=>{});
  const load=el('input',{type:'file',className:'sr'}), ask=el('div',{className:'stack'}); load.onchange=async()=>{ const f=load.files[0]; load.value=''; ask.replaceChildren(); if (!f) return; say.textContent=t.wait; let b; try { b=await unpack(f); } catch { say.textContent=t.bBad; return; } say.textContent=t.bAsk(day(b.date),b.projects,b.docs.length+b.photos.length); const go=el('button',{className:'main',textContent:t.bGo}); go.onclick=async()=>{ go.disabled=true; say.textContent=t.wait; try { await restore(b); } catch { ask.replaceChildren(); say.textContent=t.full; setTimeout(()=>location.reload(),2500); } }; ask.replaceChildren(go,el('button',{textContent:t.bNo,onclick:()=>{ ask.replaceChildren(); say.textContent=''; }})); };
  const g=[]; if (N) { const i=JSON.parse(N.autoInfo()); g.push(el('h2',{textContent:t.gT}),el('small',{textContent:t.gHelp}),el('small',{textContent:i.time?t.gTime(new Date(i.time).toLocaleString(a.lang,{dateStyle:'medium',timeStyle:'short'})):t.gNone}),...(i.partial?[el('p',{className:'ok',textContent:t.gPart})]:[]),...(i.adOptions?[el('button',{textContent:t.ads,onclick:()=>N.showAdOptions()})]:[])); }
  box.replaceChildren(...g,el('h2',{textContent:t.bT}),el('small',{textContent:t.bHelp}),el('button',{id:'bmake',className:'main',textContent:t.bMake,onclick:make}),el('label',{className:'file'},el('b',{textContent:t.bLoad}),load),say,ask,el('small',{textContent:a.backupAt?t.bLast(day(a.backupAt)):t.bNever}),use,el('small',{textContent:t.bBuy}));
}
async function make() { saidB=x().wait; backup(); try { C.flush(); const {blob}=await pack(); await C.saveFile(`crafts-${new Date().toISOString().slice(0,10)}.craftbackup`,blob); saidB=x().bDone; A().backupAt=Date.now(); C.save(); $('remind').replaceChildren(); } catch { saidB=x().badFile(x().bT); } await backup(); saidB=''; }
C.backup=backup;
async function remind() { const a=A(), box=$('remind'), W=14*864e5; box.replaceChildren(); if (N) return; if (!a.reminded) { a.reminded=Date.now(); return C.save(); } if (Date.now()-Math.max(a.reminded,a.backupAt)<W) return; const [d,p]=await Promise.all([all('docs'),all('photos')]).catch(()=>[[],[]]); if (a.ids.length<2&&!d.length&&!p.length&&!a.stash.length) return;
  box.replaceChildren(el('div',{className:'card'},el('p',{style:'margin:0',textContent:x().rem}),el('div',{className:'line'},el('button',{className:'main',textContent:x().bMake,onclick:make}),el('button',{textContent:x().later,onclick:()=>{ a.reminded=Date.now(); C.save(); box.replaceChildren(); }})))); }

/* ---------- moving drawings ---------- */
let M=null; const calm=matchMedia('(prefers-reduced-motion: reduce)');
C.animate=(d,from)=>{ const k=animKey(d[3]), a=ANIM[k]; M={d,a,F:animFrames(a),i:0,on:!calm.matches,from}; const t=x(); $('anprev').textContent=t.anPrev; $('annext').textContent=t.anNext; $('ansl').textContent=t.slow; $('anclose').textContent=t.close; $('anh').textContent=d[A().lang==='tr'?2:3]; $('andone').textContent=t.learned; $('andone').onclick=()=>{ C.learned(d); $('anim').close(); }; $('anim').showModal(); frame(); };
function frame() { if (!M) return; clearTimeout(M.t); const f=M.F[M.i], tr=A().lang==='tr', steps=M.d[tr?4:5]; let s=animDraw(M.a,f); if (A().left&&(M.a.hook||M.a.knit)) { const n=s.match(/<text[\s\S]*<\/text>/)?.[0]||''; s=`<g transform="translate(200 0) scale(-1 1)">${s.replace(n,'')}</g>${n}`; }
  $('ansvg').innerHTML=s; $('ant').replaceChildren(el('b',{textContent:`${f.step+1}. `}),steps[f.step]||'',...(M.a.hook||M.a.knit?[el('br'),el('small',{textContent:x().anNum})]:[])); $('anplay').textContent=M.on?x().pause:x().play; if (M.on) { const last=M.i===M.F.length-1, turnover=!last&&M.F[M.i+1].step!==f.step; M.t=setTimeout(()=>{ if (M) { M.i=(M.i+1)%M.F.length; frame(); } },(last?2200:turnover?1800:850)*($('anslow').checked?2:1)); } }
const nudge=n=>{ M.on=false; M.i=(M.i+n+M.F.length)%M.F.length; frame(); }; $('anprev').onclick=()=>nudge(-1); $('annext').onclick=()=>nudge(1); $('anplay').onclick=()=>{ M.on=!M.on; frame(); }; $('anclose').onclick=()=>$('anim').close(); $('anim').onclose=()=>{ clearTimeout(M?.t); M=null; };

/* ---------- screens ---------- */
function show(k) { mine=k; document.querySelectorAll('[data-mine]').forEach(b=>{ b.setAttribute('aria-selected',b.dataset.mine===k); b.textContent=x()[b.dataset.mine]; }); for (const q of ['projects','files','album']) $('q-'+q).hidden=q!==k; if (k==='files') { said=''; drawFiles(); } if (k==='album') { saidA=''; drawAlbum(); } }
document.querySelectorAll('[data-mine]').forEach(b=>b.onclick=()=>show(b.dataset.mine)); C.shown=k=>{ C.screen(k); if (k==='projects') { show(mine); remind(); } if (k==='tools') backup(); };
C.relang=()=>{ show(mine); remind(); backup(); };

/* ---------- Android app: Google Play purchases, saving, automatic Google backup ---------- */
const b64=async blob=>{ const u=new Uint8Array(await blob.arrayBuffer()); let s=''; for (let i=0;i<u.length;i+=0x8000) s+=String.fromCharCode(...u.subarray(i,i+0x8000)); return btoa(s); };
const send=async(blob,chunk)=>{ for (let i=0;i<blob.size;i+=393216) chunk(await b64(blob.slice(i,i+393216))); };
let savedCb=null; C.nativeSave=async(name,blob)=>{ if (!N.saveStart(name)) throw new Error('save'); await send(blob,c=>{ if (!N.saveChunk(c)) throw new Error('save'); }); const done=new Promise((ok,no)=>{ savedCb=v=>v?ok():no(new Error('save')); }); N.saveEnd(); return done; }; C.nativeSaved=v=>{ savedCb?.(v); savedCb=null; };
if (N) {
  document.querySelectorAll('.ad').forEach(a=>{ a.style.display='none'; }); // the app shows real ads around the page
  // the phone's back button: closes what is open; false = nothing left to close
  C.back=()=>{ const d=[...document.querySelectorAll('dialog[open]')].pop(); if (d) { d.close(); return true; } if (R) { closeDoc(); return true; } if (!$('focusv').hidden) { $('fclose').click(); return true; } if (!$('t-models').hidden&&C.shown0()) { $('mback').click(); return true; } const back={gallery:'models',chart:'projects',tools:'profile'}[C.A().tab]; if (back) { C.open(back); return true; } if ($('t-home').hidden) { C.open('home'); return true; } return false; };
  const pid=k=>k==='all'?'all_patterns':'pattern_'+k.toLowerCase().replace(/[^a-z0-9]/g,'_'), byPid=new Map(PATTERNS.map(e=>[pid(e[0]),e[0]])); let after=null;
  C.pay=(k,ok)=>{ after={k,ok}; N.buy(pid(k)); }; C.price=k=>N.price(pid(k)); C.wantPrice=k=>N.wantPrice(pid(k)); C.shopText=()=>x().buyText;
  // called by the app: the full list of what this Google account owns
  C.playOwned=list=>{ const own=list.map(p=>byPid.get(p)).filter(Boolean), every=list.includes('all_patterns'); C.setOwned(own,every); if (after&&(every||own.includes(after.k))) { const f=after.ok; after=null; f(); } }; C.playPrices=()=>C.repaint?.(); C.playSay=k=>{ after=null; $('btext').textContent=x()[k]||x().noPlay; };
  const mark=()=>{ let s=edits+'|'; for (let i=0;i<localStorage.length;i++) { const k=localStorage.key(i), v=localStorage.getItem(k); let h=0; for (let j=0;j<v.length;j++) h=(h*31+v.charCodeAt(j))|0; s+=k+h+v.length; } return s; };
  let done='', busy=false; const auto=async()=>{ if (busy) return; const m=mark(); if (m===done) return; busy=true; try { const {blob,partial}=await pack(20e6); if (!N.autoStart()) throw 0; await send(blob,c=>{ if (!N.autoChunk(c)) throw new Error('auto'); }); if (N.autoEnd(blob.size,partial)) done=m; } catch {} busy=false; };
  const first=!localStorage.getItem(C.KEY), info=JSON.parse(N.autoInfo()), begin=()=>{ setInterval(auto,30000); document.addEventListener('visibilitychange',()=>{ if (document.hidden) { C.flush(); auto(); } }); N.ready(); };
  if (first&&info.size) fetch('auto/backup.bin').then(r=>{ if (!r.ok) throw 0; return r.blob(); }).then(unpack).then(restore).catch(begin); else begin();
}
show('projects'); remind(); backup(); C.shown(A().tab);
}
