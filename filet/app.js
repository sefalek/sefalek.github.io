{
'use strict';
const $ = id => document.getElementById(id);
// To add a language: add a table here and an <option> in index.html.
const T = {
en: { title:'Filet chart maker', draw:'Draw', fit:'Fit', undo:'Undo', redo:'Redo', zoomIn:'Zoom in', zoomOut:'Zoom out', chart:'Chart', prevRow:'Previous row', nextRow:'Next row',
  motif:'Motif', text:'Text', photo:'Photo', yourText:'Name or word', pick:'Choose a photo', private:'The photo stays on your device.', fill:'How much is filled', invert:'Swap filled and open',
  width:'Width in squares', border:'Add a border', gauge:'One square (mm)', gaugeHelp:'Crochet a small swatch and measure one square to get the real size.', save:'Save image', copy:'Copy instructions',
  before:'Before you start', rows:'All rows', rowsHelp:'US terms. Tap a row to follow it on the chart.', heart:'Heart', flower:'Flower', butterfly:'Butterfly', star:'Star', cat:'Cat', tree:'Tree',
  row:(n,h)=>`Row ${n} of ${h}`, o:n=>`${n} open`, x:n=>`${n} filled`,
  size:(w,h,a,b)=>`${w} × ${h} squares, about ${a} × ${b} cm`,
  chain:(n,k,f)=>`Chain ${n}. First dc of row 1 goes in the ${k}th chain from the hook. Open square: dc, ch 2, skip 2, dc. Filled square: 4 dc. Neighbouring squares share a dc. Start each later row with ch 3 if its first square is filled, or ch 5 if it is open.`,
  saved:'Image saved.', copied:'Instructions copied.', fail:'That did not work. Please try again.', badPhoto:'This file could not be opened as a photo.' },
tr: { title:'File tığ işi şeması', draw:'Çiz', fit:'Sığdır', undo:'Geri al', redo:'Yinele', zoomIn:'Yakınlaştır', zoomOut:'Uzaklaştır', chart:'Şema', prevRow:'Önceki sıra', nextRow:'Sonraki sıra',
  motif:'Motif', text:'Yazı', photo:'Fotoğraf', yourText:'İsim veya kelime', pick:'Fotoğraf seç', private:'Fotoğraf cihazınızdan çıkmaz.', fill:'Doluluk miktarı', invert:'Dolu ve boşu değiştir',
  width:'Genişlik (kare)', border:'Kenarlık ekle', gauge:'Bir kare (mm)', gaugeHelp:'Gerçek boyut için küçük bir deneme örün ve bir kareyi ölçün.', save:'Resmi kaydet', copy:'Tarifi kopyala',
  before:'Başlamadan önce', rows:'Tüm sıralar', rowsHelp:'Bir sıraya dokunun, şemada takip edin.', heart:'Kalp', flower:'Çiçek', butterfly:'Kelebek', star:'Yıldız', cat:'Kedi', tree:'Ağaç',
  row:(n,h)=>`Sıra ${n} / ${h}`, o:n=>`${n} boş`, x:n=>`${n} dolu`,
  size:(w,h,a,b)=>`${w} × ${h} kare, yaklaşık ${a} × ${b} cm`,
  chain:(n,k)=>`${n} zincir çekin. 1. sıranın ilk trabzanını tığdan itibaren ${k}. zincire yapın. Boş kare: 1 trabzan, 2 zincir, 2 atla, 1 trabzan. Dolu kare: 4 trabzan. Yan yana kareler bir trabzanı paylaşır. Sonraki sıralara ilk kare doluysa 3, boşsa 5 zincirle başlayın.`,
  saved:'Resim kaydedildi.', copied:'Tarif kopyalandı.', fail:'Olmadı, lütfen tekrar deneyin.', badPhoto:'Bu dosya fotoğraf olarak açılamadı.' }
};
const KEY = 'filet-v1', MOTIFS = ['heart','flower','butterfly','star','cat','tree'];
let S = { lang:(navigator.language||'en').startsWith('tr')?'tr':'en', src:'motif', motif:'heart', text:'LOVE', w:41, border:true, thr:50, inv:false, mm:8, row:0, g:null };
let photo = null, zoom = 10, fitted = true, past = [], future = [];
const t = () => T[S.lang];

/* ---------- picture to squares ---------- */
const canvas = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d',{willReadFrequently:true})]; };
function drawMotif(c, name) { // 100 × 100 box, black on white
  const el = (x,y,a,b,r=0) => { c.beginPath(); c.ellipse(x,y,a,b,r,0,7); c.fill(); };
  const poly = (...p) => { c.beginPath(); p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.fill(); };
  const hole = f => { c.fillStyle = '#fff'; f(); c.fillStyle = '#000'; };
  if (name==='heart') { c.beginPath(); c.moveTo(50,96); c.bezierCurveTo(-22,48,8,-12,50,24); c.bezierCurveTo(92,-12,122,48,50,96); c.fill(); }
  if (name==='flower') { for (let i=0;i<6;i++) { const a=i*Math.PI/3+Math.PI/6; el(50+30*Math.cos(a),50+30*Math.sin(a),19,12.5,a); } hole(()=>el(50,50,14,14)); el(50,50,8,8); }
  if (name==='butterfly') { el(26,32,25,22,.5); el(74,32,25,22,-.5); el(31,71,18,20,-.4); el(69,71,18,20,.4); hole(()=>{el(25,32,9,8);el(75,32,9,8);el(32,71,6,7);el(68,71,6,7);c.fillRect(44,10,3,80);c.fillRect(53,10,3,80);}); el(50,52,3.2,34); }
  if (name==='star') { const p=[]; for (let i=0;i<10;i++) { const r=i%2?21:50, a=i*Math.PI/5-Math.PI/2; p.push([50+r*Math.cos(a),53+r*Math.sin(a)]); } poly(...p); }
  if (name==='cat') { el(50,60,40,36); poly([12,50],[14,4],[44,28]); poly([88,50],[86,4],[56,28]); hole(()=>{el(34,54,7,8);el(66,54,7,8);poly([43,68],[57,68],[50,77]);}); }
  if (name==='tree') { poly([50,0],[76,32],[24,32]); poly([50,18],[86,58],[14,58]); poly([50,38],[98,84],[2,84]); c.fillRect(43,84,14,14); }
}
function sample(src, sw, sh, w, h) { // average brightness of each square, 0..1
  const k = 4, [c,x] = canvas(w*k,h*k);
  x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; x.drawImage(src,0,0,sw,sh,0,0,c.width,c.height);
  const d = x.getImageData(0,0,c.width,c.height).data, out = new Float32Array(w*h);
  for (let y=0;y<h*k;y++) for (let i=0;i<w*k;i++) { const p=(y*w*k+i)*4; out[(y/k|0)*w+(i/k|0)] += (d[p]*.299+d[p+1]*.587+d[p+2]*.114)/255/(k*k); }
  return out;
}
function build() {
  const m = S.border ? 3 : 1; let W = S.w, iw = W-2*m, ih, lum, cut = .5;
  if (S.src==='photo' && photo) {
    ih = Math.max(1, Math.min(200, Math.round(iw*photo.height/photo.width)));
    lum = sample(photo, photo.width, photo.height, iw, ih);
    cut = [...lum].sort((a,b)=>a-b)[Math.min(lum.length-1, Math.floor(lum.length*S.thr/100))];
  } else if (S.src==='text' && S.text.trim()) {
    const [c,x] = canvas(10,10), font = '900 200px "Arial Black",Arial,sans-serif'; x.font = font;
    c.width = Math.ceil(x.measureText(S.text).width)+80; c.height = 340;
    x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.fillStyle='#000'; x.font = font; x.textBaseline='alphabetic'; x.fillText(S.text,40,240);
    const d = x.getImageData(0,0,c.width,c.height).data; let a=c.width,b=0,e=c.height,f=0;
    for (let y=0;y<c.height;y++) for (let i=0;i<c.width;i++) if (d[(y*c.width+i)*4]<128) { if(i<a)a=i; if(i>b)b=i; if(y<e)e=y; if(y>f)f=y; }
    if (b<a) return blank(W, W);
    const tw=b-a+1, th=f-e+1, [c2,x2] = canvas(tw,th); x2.drawImage(c,a,e,tw,th,0,0,tw,th);
    ih = Math.max(3, Math.min(200, Math.round(iw*th/tw))); lum = sample(c2,tw,th,iw,ih);
  } else if (S.src==='text') return blank(W, 15);
  else { const [c,x] = canvas(800,800); x.fillStyle='#fff'; x.fillRect(0,0,800,800); x.fillStyle='#000'; x.scale(8,8); drawMotif(x,S.motif); ih = iw; lum = sample(c,800,800,iw,ih); }
  const H = ih+2*m, cells = new Array(W*H).fill(0), flip = S.src==='photo' && S.inv;
  for (let y=0;y<ih;y++) for (let i=0;i<iw;i++) cells[(y+m)*W+i+m] = +((lum[y*iw+i]<cut)!==flip);
  return frame({w:W,h:H,c:cells});
}
function frame(g) { if (S.border) for (let y=0;y<g.h;y++) for (let i=0;i<g.w;i++) if (!y||!i||y===g.h-1||i===g.w-1) g.c[y*g.w+i]=1; return g; }
const blank = (w,h) => frame({w,h,c:new Array(w*h).fill(0)});

/* ---------- written instructions ---------- */
function rowCells(g, r) { // r counts from the bottom; odd rows (r even) are worked right to left
  const y = g.h-1-r, a = g.c.slice(y*g.w,(y+1)*g.w); return r%2 ? a : a.reverse();
}
function runs(a) { const o=[]; for (const v of a) o.length&&o[o.length-1][0]===v ? o[o.length-1][1]++ : o.push([v,1]); return o; }
const rowText = r => runs(rowCells(S.g,r)).map(([v,n])=>v?t().x(n):t().o(n)).join(', ');
const arrow = r => r%2 ? '→' : '←';
function chainText() { const f = rowCells(S.g,0)[0]; return t().chain(3*S.g.w+(f?3:5), f?4:8); }
function sizeText() { const f = n => new Intl.NumberFormat(S.lang,{maximumFractionDigits:1}).format(n*S.mm/10); return t().size(S.g.w,S.g.h,f(S.g.w),f(S.g.h)); }

/* ---------- drawing ---------- */
const cv = $('cv'), view = $('view');
function paint(c, z, guide) {
  const {w,h,c:g} = S.g, p = z*.8, W = w*z+2*p, H = h*z+2*p, cs = getComputedStyle(view.parentElement);
  const dpr = Math.min(devicePixelRatio||1, Math.sqrt(12e6/(W*H)));
  c.width = Math.round(W*dpr); c.height = Math.round(H*dpr); c.style.width = W+'px'; c.style.height = H+'px';
  const x = c.getContext('2d'); x.scale(dpr,dpr); x.fillStyle = cs.backgroundColor; x.fillRect(0,0,W,H); x.translate(p,p);
  x.strokeStyle = 'rgba(255,248,240,.62)'; x.lineWidth = Math.max(.7,z*.09); x.beginPath();
  for (let i=0;i<=w;i++) { x.moveTo(i*z,0); x.lineTo(i*z,h*z); } for (let y=0;y<=h;y++) { x.moveTo(0,y*z); x.lineTo(w*z,y*z); } x.stroke();
  x.fillStyle = '#fff8f0';
  for (let y=0;y<h;y++) for (let i=0;i<w;i++) if (g[y*w+i]) x.fillRect(i*z,y*z,z+.3,z+.3);
  if (z>=7) { x.strokeStyle='rgba(125,26,60,.28)'; x.lineWidth=Math.max(.6,z*.05); x.beginPath(); // stitches
    for (let y=0;y<h;y++) for (let i=0;i<w;i++) if (g[y*w+i]) for (const k of [0,.33,.67]) { x.moveTo((i+k)*z,y*z+z*.12); x.lineTo((i+k)*z,(y+1)*z-z*.12); } x.stroke(); }
  if (guide) { const y = h-1-S.row; x.fillStyle='rgba(255,200,87,.30)'; x.fillRect(0,y*z,w*z,z); x.strokeStyle='#ffc857'; x.lineWidth=Math.max(2,z*.16); x.strokeRect(0,y*z,w*z,z); }
}
let queued = false;
const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(()=>{ queued=false; paint(cv,zoom,true); }); } };
function fit() { fitted = true; const a = view.clientWidth/(S.g.w+1.6), b = view.clientHeight/(S.g.h+1.6); zoom = Math.max(2,Math.min(40,a,b)); paint(cv,zoom,true); }
function setZoom(z, px = view.clientWidth/2, py = view.clientHeight/2) { // keeps the point under px,py still
  z = Math.max(2,Math.min(48,z)); const r0 = cv.getBoundingClientRect(), v = view.getBoundingClientRect();
  const fx = (v.left+px-r0.left)/r0.width, fy = (v.top+py-r0.top)/r0.height; fitted = false; zoom = z; paint(cv,z,true);
  const r1 = cv.getBoundingClientRect(); view.scrollLeft += r1.left+fx*r1.width-v.left-px; view.scrollTop += r1.top+fy*r1.height-v.top-py;
}
function showRow() { const y=(S.g.h-1-S.row+1.3)*zoom, H=view.clientHeight; if (cv.offsetHeight>H && (y<view.scrollTop+zoom||y>view.scrollTop+H-zoom)) view.scrollTop = y-H/2; }

/* ---------- state ---------- */
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(()=>{ try { localStorage.setItem(KEY,JSON.stringify(S)); } catch {} },250); };
const copyGrid = g => ({w:g.w,h:g.h,c:g.c.slice()});
const remember = g => { past.push(g); if (past.length>60) past.shift(); future = []; };
function texts() {
  S.row = Math.min(S.row,S.g.h-1);
  $('rowno').textContent = `${t().row(S.row+1,S.g.h)} ${arrow(S.row)}`; $('rowtx').textContent = rowText(S.row);
  $('prev').disabled = !S.row; $('next').disabled = S.row===S.g.h-1; $('undo').disabled = !past.length; $('redo').disabled = !future.length;
  $('wo').textContent = S.w; $('sum').textContent = sizeText(); $('chain').textContent = chainText();
  $('list').replaceChildren(...Array.from({length:S.g.h},(_,r)=>{ const li=document.createElement('li'), b=document.createElement('button'), n=document.createElement('b'); n.textContent=`${r+1} ${arrow(r)}`; b.append(n,rowText(r)); b.dataset.r=r; if(r===S.row) b.setAttribute('aria-current','true'); li.append(b); return li; }));
  save();
}
function goRow(r) { if (r<0||r>=S.g.h) return; S.row = r; redraw(); texts(); showRow(); }
let session = null; // sliding a control is one undo step
function regen(live) { if (!live||session!==live) remember(copyGrid(S.g)); session = live||null; const h = S.g.h; S.g = build(); if (S.g.h!==h) S.row = 0; fit(); texts(); }
function step(from,to) { if (!from.length) return; to.push(copyGrid(S.g)); S.g = from.pop(); session = null; S.row = Math.min(S.row,S.g.h-1); fitted ? fit() : redraw(); texts(); }
function source() {
  document.querySelectorAll('[data-src]').forEach(b=>b.setAttribute('aria-selected',b.dataset.src===S.src));
  for (const k of ['motif','text','photo']) { $('p-'+k).hidden = k!==S.src; }
  document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.motif));
}
function language() {
  document.documentElement.lang = S.lang; document.title = t().title; $('lang').value = S.lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent = t()[e.dataset.t]); document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t()[e.dataset.a]));
  $('p-motif').replaceChildren(...MOTIFS.map(m=>{ const b=document.createElement('button'); b.dataset.m=m; b.textContent=t()[m]; return b; })); source();
}

/* ---------- controls ---------- */
$('lang').onchange = e => { S.lang = e.target.value; language(); texts(); };
document.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{ S.src=b.dataset.src; source(); if (S.src!=='photo'||photo) regen(); else save(); });
$('p-motif').onclick = e => { const m=e.target.dataset.m; if (m) { S.motif=m; source(); regen(); } };
$('txt').oninput = e => { S.text=e.target.value; regen('txt'); };
const canBuild = () => S.src!=='photo'||photo;
$('w').oninput = e => { S.w=+e.target.value; $('wo').textContent=S.w; if (canBuild()) regen('w'); };
$('thr').oninput = e => { S.thr=+e.target.value; if (photo) regen('thr'); };
$('inv').onchange = e => { S.inv=e.target.checked; if (photo) regen(); };
$('brd').onchange = e => { S.border=e.target.checked; if (canBuild()) regen(); };
$('mm').oninput = e => { const v=+e.target.value; if (v>0) { S.mm=v; $('sum').textContent=sizeText(); save(); } };
$('file').onchange = async e => { const f=e.target.files[0]; e.target.value=''; if (!f) return; const url=URL.createObjectURL(f), im=new Image();
  try { im.src=url; await im.decode(); const k=Math.min(1,1200/Math.max(im.naturalWidth,im.naturalHeight)), [c,x]=canvas(Math.max(1,im.naturalWidth*k|0),Math.max(1,im.naturalHeight*k|0)); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); photo=c; $('msg').textContent=''; regen(); }
  catch { $('msg').textContent=t().badPhoto; } finally { URL.revokeObjectURL(url); } };
$('undo').onclick = () => step(past,future); $('redo').onclick = () => step(future,past);
$('in').onclick = () => setZoom(zoom*1.4); $('out').onclick = () => setZoom(zoom/1.4); $('fit').onclick = fit;
$('draw').onclick = e => { const on = view.classList.toggle('draw'); e.target.setAttribute('aria-pressed',on); };
$('prev').onclick = () => goRow(S.row-1); $('next').onclick = () => goRow(S.row+1);
$('list').onclick = e => { const b=e.target.closest('button'); if (b) goRow(+b.dataset.r); };

const fingers = new Map(); let brush=null, before=null, pinch=null;
const cellAt = e => { const r=cv.getBoundingClientRect(), i=Math.floor((e.clientX-r.left)/zoom-.8), y=Math.floor((e.clientY-r.top)/zoom-.8); return i<0||y<0||i>=S.g.w||y>=S.g.h ? null : [i,y]; };
function dot(i,y) { if (i>=0&&y>=0&&i<S.g.w&&y<S.g.h) S.g.c[y*S.g.w+i]=brush; }
let last=null;
function stroke(e) { const p=cellAt(e); if (!p) { last=null; return; } if (last) { const n=Math.max(Math.abs(p[0]-last[0]),Math.abs(p[1]-last[1]),1); for (let k=0;k<=n;k++) dot(Math.round(last[0]+(p[0]-last[0])*k/n),Math.round(last[1]+(p[1]-last[1])*k/n)); } else dot(...p); last=p; redraw(); }
view.addEventListener('pointerdown', e => {
  if (!view.classList.contains('draw')) return; fingers.set(e.pointerId,e);
  if (fingers.size===2) { if (before) { S.g=before; before=null; brush=null; redraw(); } const [a,b]=[...fingers.values()]; pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:zoom,x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}; return; }
  const p=cellAt(e); if (!p||fingers.size>1) return; e.preventDefault(); try { view.setPointerCapture(e.pointerId); } catch {} before=copyGrid(S.g); brush=1-S.g.c[p[1]*S.g.w+p[0]]; last=null; stroke(e);
});
view.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId,e);
  if (pinch&&fingers.size===2) { const [a,b]=[...fingers.values()], v=view.getBoundingClientRect(), x=(a.clientX+b.clientX)/2, y=(a.clientY+b.clientY)/2; setZoom(pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.d,x-v.left,y-v.top); view.scrollLeft-=x-pinch.x; view.scrollTop-=y-pinch.y; pinch.x=x; pinch.y=y; }
  else if (brush!==null) stroke(e); });
const lift = e => { if (!fingers.delete(e.pointerId)) return; if (fingers.size<2) pinch=null; if (brush!==null) { brush=null; remember(before); before=null; session=null; texts(); } };
view.addEventListener('pointerup',lift); view.addEventListener('pointercancel',lift);
// pinch while not drawing
let tp=null; const span = e => Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
view.addEventListener('touchstart',e=>{ if (e.touches.length===2&&!view.classList.contains('draw')) tp={d:span(e),z:zoom}; },{passive:true});
view.addEventListener('touchmove',e=>{ if (tp&&e.touches.length===2) { e.preventDefault(); const v=view.getBoundingClientRect(); setZoom(tp.z*span(e)/tp.d,(e.touches[0].clientX+e.touches[1].clientX)/2-v.left,(e.touches[0].clientY+e.touches[1].clientY)/2-v.top); } },{passive:false});
view.addEventListener('touchend',()=>tp=null);
view.addEventListener('wheel',e=>{ if (e.ctrlKey||e.metaKey) { e.preventDefault(); const v=view.getBoundingClientRect(); setZoom(zoom*Math.exp(-e.deltaY/300),e.clientX-v.left,e.clientY-v.top); } },{passive:false});

$('copy').onclick = async () => { const s=[t().title,sizeText(),chainText(),'',...Array.from({length:S.g.h},(_,r)=>`${r+1} ${arrow(r)} ${rowText(r)}`)].join('\n'); try { await navigator.clipboard.writeText(s); $('msg').textContent=t().copied; } catch { $('msg').textContent=t().fail; } };
$('png').onclick = async () => { try { const c=document.createElement('canvas'); paint(c,24,false); const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png'));
    const dl = window.claude?.use ? await window.claude.use('downloads') : null;
    if (dl) await dl.save({filename:'filet-chart.png',data:blob});
    else { const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='filet-chart.png'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); }
    $('msg').textContent=t().saved; } catch { $('msg').textContent=t().fail; } };

/* ---------- start ---------- */
try { const o=JSON.parse(localStorage.getItem(KEY)||'null'); if (o&&T[o.lang]&&o.g&&o.g.c.length===o.g.w*o.g.h) S={...S,...o}; } catch {}
$('txt').value=S.text; $('w').value=S.w; $('thr').value=S.thr; $('inv').checked=S.inv; $('brd').checked=S.border; $('mm').value=S.mm;
language(); if (!S.g) S.g=build(); fit(); texts();
const ro=new ResizeObserver(()=>{ if (fitted) fit(); }); ro.observe(view);
const mo=new MutationObserver(redraw); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
if ('serviceWorker' in navigator && location.hostname==='sefalek.github.io') navigator.serviceWorker.register('sw.js').catch(()=>{});
}
