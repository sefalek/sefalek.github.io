{
'use strict';
const $ = id => document.getElementById(id), el = (n,p={},...k) => { const e=Object.assign(document.createElement(n),p); e.append(...k); return e; };
/* Each craft: way it is read, size of one square in mm (w,h), look.
   read: flat = bottom up, rows alternate · c2c = diagonal from the bottom right · top = top down, left to right */
const CRAFTS = {
  filet:{read:'flat',mm:[8,8]}, tapestry:{read:'flat',mm:[5,5]}, c2c:{read:'c2c',mm:[18,18]}, knit:{read:'flat',mm:[4.5,3.3]}, cross:{read:'top',mm:[1.8,1.8]},
  loom:{read:'top',mm:[1.3,1.6]}, fuse:{read:'top',mm:[5,5]}, latch:{read:'top',mm:[5,5]}, diamond:{read:'top',mm:[2.5,2.5]} };
// To add a language: add a table here and an <option> in index.html.
const T = {
en: { projectsS:'Projects', tools:'Tools', kind:'Type', levelT:'Level', search:'Search', favs:'★ Favourites', mine:'My patterns', tech:'Technique', all:'All', dict:'Stitches', show:'▶ Watch how', conv:'Sizes', stash:'My yarn', focus:'Start working (large view)', lefty:'I am left-handed', close:'Close', settings:'Settings', awake:'Keep the screen on', noawake:'This device does not allow it.', awakeHelp:'Off by default. When on, the screen does not turn off while the app is open. It uses more battery.', big:'Larger text', vib:'Vibrate when I move to the next row', theme:'Colours', themes:{'':'Same as the device',light:'Light',dark:'Dark'}, techs:{hook:'Crochet',knit:'Knitting, flat',round:'Knitting, in the round'},
  found:n=>`${n} found`, none:'Nothing matches. Change the filters.', favAdd:'Add to favourites', buyOne:p=>`Unlock this pattern · ${p}`, buyAll:p=>`Unlock all patterns · ${p}`, buyText:'Test version: nothing is charged and the pattern opens at once. Real payment starts in the store app.', patLevel:'Pattern', locked:p=>`Costs ${p}`,
  place:'Put a pattern on it', placeHelp:(w,h)=>`The picture goes on an area of ${w} × ${h} stitches.`, placeW:'Pattern width (stitches)', placeGo:'Open the chart', placeBig:'This area is too large for a chart. Choose a smaller size or thicker yarn.',
  note:(m,p)=>`This chart is for ${m}, ${p.en}. ${p.r0?`Work ${p.r0} rows as written, then follow the chart from row 1.`:'Follow the chart from the first row.'} Work it in ${p.k?'stockinette':'single crochet'}.${p.e?` Knit ${p.e} extra stitches at each side in garter stitch; they are not on the chart.`:''} Colourwork tightens the fabric, so swatch in pattern.`, odd:'These numbers are unusual for this fabric. Did you mix up stitches and rows?', needles:'Knitting needles', hooks:'Crochet hooks', convHelp:'Old UK sizes can differ by maker. When in doubt, use the mm size.', terms3:['Turkish','US name','UK name'],
  stName:'Yarn name', stG:'I have (g)', stSw:'Weight of a 10 × 10 cm swatch (g)', stP:'Price paid', stAdd:'Add yarn', stCan:'What can I make with it?', stNone:'Not enough for any model yet.', stHelp:'The list compares your yarn with the estimated need plus 10%. It shows the largest size your yarn is enough for.', stCost:c=>`cost about ${c}`,
  gallery:'Patterns', models:'Models', ad:'Advertising space (320 × 50)', seeAll:'See all patterns', craft:'Craft', galHelp:'Tap a pattern to open its chart and instructions for this craft.', kit:'Materials', work:'How to work it', grams:'Weight of a 10 × 10 swatch (g)', gramsOut:(a,l)=>`About ${a} g of yarn in all${l}. Buy 10% more.`, gramsCm:'Weight of a 10 × 10 cm swatch (g)', gramsHelp:'Weigh your swatch to see how much yarn you need.',
  proof:(r,n)=>`Checked by the app: the ${r} written rows give all ${n} squares of the chart.`, proofBad:'The written rows do not match the chart. Please do not use them.',
  back:'All models', msz:'Size', gS:'Stitches in 10 cm', gR:'Rows in 10 cm', gHelp:'Make a swatch, count, and enter your own numbers. The pattern recalculates.', done:'Finished size', steps:'Instructions', terms:'US crochet terms: ch = chain, sc = single crochet, hdc = half double, dc = double crochet, sc2tog = 2 together. Knitting: k = knit, p = purl, yo = yarn over, k2tog = knit 2 together.', level:['','Easy','Medium','Hard'], tested:'Stitch counts are checked by a program. The model has not yet been made up by a test maker.',
  title:'Craft chart studio', chart:'Chart', counter:'Counter', projects:'My projects', draw:'Draw', fit:'Fit', undo:'Undo', redo:'Redo', zoomIn:'Zoom in', zoomOut:'Zoom out', prevRow:'Previous row', nextRow:'Next row',
  crafts:{filet:'Filet crochet',tapestry:'Tapestry crochet',c2c:'C2C blanket',knit:'Knitting',cross:'Cross stitch',loom:'Bead loom',fuse:'Fuse beads',latch:'Latch hook',diamond:'Diamond painting'},
  name:'Project name', motif:'Motif', text:'Text', photo:'Photo', yourText:'Name or word', pick:'Choose a photo', private:'The photo stays on your device.', fill:'How much is filled', invert:'Swap filled and open', colors:'Number of colours',
  width:'Width in squares', border:'Add a border', palette:'Colours', palHelp:'Tap a colour, then draw with it.', change:'Change the selected colour',
  sizeT:'Finished size', mmw:'Square width (mm)', mmh:'Square height (mm)', gaugeHelp:'These are starting values. Make a small swatch and measure one square to get the real size.', save:'Save image', copy:'Copy instructions',
  before:'Before you start', rows:'All rows', rowsHelp:'Tap a row to follow it on the chart.',
  addCounter:'Add a counter', cname:'Counter', reset:'Reset', del:'Delete', sure:'Tap again to confirm', newProject:'New project', open:'Open', current:'Open now', local:'Everything is kept only on this device. Save a backup from Settings.', untitled:'Untitled',
  row:(n,h)=>`Row ${n} of ${h}`, o:n=>`${n} open`, x:n=>`${n} filled`, size:(w,h,a,b)=>`${w} × ${h} squares, about ${a} × ${b} cm`,
  how:{ filet:(w,h,f)=>`US terms. Chain ${3*w+(f?3:5)}. The first dc of row 1 goes in the ${f?4:8}th chain from the hook. Open square: dc, ch 2, skip 2, dc. Filled square: 4 dc. Neighbouring squares share a dc. Start each later row with ch 3 if its first square is filled, or ch 5 if it is open.`,
    tapestry:w=>`US terms. Chain ${w+1}. Work row 1 from the 2nd chain: 1 sc per square, ${w} sc. Ch 1 and turn at the end of each row. Carry the unused colours inside the stitches.`,
    c2c:()=>`Each square is one C2C block. Start in the bottom ${A.left?'left':'right'} corner with one block and work diagonal rows, turning after each. Add a block at each end until you reach an edge, then decrease on that side.`,
    knit:w=>`Cast on ${w} stitches. Odd rows are the right side: knit, read ${A.left?'left to right':'right to left'}. Even rows are the wrong side: purl, read ${A.left?'right to left':'left to right'}. Carry the unused colours behind the work.`,
    cross:(w,h)=>`One square is one full cross. The starting size is for 14-count fabric. Leave about 5 cm of empty fabric on every side. Find the centre of the chart (square ${Math.ceil(w/2)}, row ${Math.ceil(h/2)}) and the centre of the fabric, and start there.`,
    loom:w=>`Set up ${w+1} warp threads for ${w} beads across. Thread one row of beads at a time, following the chart from the top.`,
    fuse:(w,h)=>`You need a pegboard area of ${w} × ${h} pegs. Place the beads row by row, then iron as the bead maker describes.`,
    latch:(w,h)=>`You need a canvas of ${w} × ${h} holes plus a margin for the hem. One square is one knot.`,
    diamond:(w,h)=>`One square is one 2.5 mm drill. The chart has ${w*h} drills in total. Work a small area at a time so the glue stays clean.` },
  saved:'Image saved.', copied:'Instructions copied.', fail:'That did not work. Please try again.', badPhoto:'This file could not be opened as a photo.', full:'This device has no room left to save. Delete an old project.' },
tr: { projectsS:'Projeler', tools:'Araçlar', kind:'Tür', levelT:'Zorluk', search:'Ara', favs:'★ Favoriler', mine:'Açık desenlerim', tech:'Teknik', all:'Hepsi', dict:'Teknikler', show:'▶ Nasıl yapıldığını izle', conv:'Numara', stash:'İplerim', focus:'Örmeye başla (büyük ekran)', lefty:'Solağım', close:'Kapat', settings:'Ayarlar', awake:'Ekran açık kalsın', noawake:'Bu cihaz buna izin vermiyor.', awakeHelp:'Normalde kapalıdır. Açarsanız uygulama açıkken ekran kararmaz. Pil daha çabuk biter.', big:'Yazılar büyük olsun', vib:'Sonraki sıraya geçince titresin', theme:'Renkler', themes:{'':'Cihazla aynı',light:'Açık',dark:'Koyu'}, techs:{hook:'Tığ',knit:'Düz şiş',round:'Daire şiş'},
  found:n=>`${n} sonuç`, none:'Uyan bir şey yok. Süzgeçleri değiştirin.', favAdd:'Favorilere ekle', buyOne:p=>`Bu deseni aç · ${p}`, buyAll:p=>`Tüm desenleri aç · ${p}`, buyText:'Deneme sürümü: ücret alınmaz, desen hemen açılır. Gerçek ödeme mağaza uygulamasında başlayacak.', patLevel:'Desen', locked:p=>`Ücreti ${p}`,
  place:'Üzerine desen koy', placeHelp:(w,h)=>`Resim ${w} × ${h} ilmeklik alana yerleşir.`, placeW:'Desen genişliği (ilmek)', placeGo:'Şemayı aç', placeBig:'Bu alan şema için çok büyük. Daha küçük beden veya daha kalın ip seçin.',
  note:(m,p)=>`Bu şema şunun için: ${m}, ${p.tr}. ${p.r0?`Tarifteki gibi ${p.r0} sıra örün, sonra şemayı 1. sıradan izleyin.`:'Şemayı ilk sıradan izleyin.'} ${p.k?'Düz örgüyle':'Sık iğneyle'} örülür.${p.e?` İki yanda ${p.e} ilmeklik haroşo kenar şemada yoktur, ayrıca örülür.`:''} Renkli örgü kumaşı daraltır; denemenizi desenli örün.`, odd:'Bu sayılar bu örgü için alışılmadık. İlmek ile sırayı karıştırmış olabilir misiniz?', needles:'Şişler', hooks:'Tığlar', convHelp:'Eski İngiliz numaraları üreticiye göre değişebilir. Emin değilseniz mm ölçüsünü kullanın.', terms3:['Türkçe','ABD adı','İngiltere adı'],
  stName:'İpin adı', stG:'Elimde (g)', stSw:'10 × 10 cm denemenin ağırlığı (g)', stP:'Ödediğim', stAdd:'İp ekle', stCan:'Bununla ne yapabilirim?', stNone:'Henüz hiçbir modele yetmiyor.', stHelp:'Liste, ipinizi tahmini ihtiyaç artı %10 ile karşılaştırır. Her modelin ipinize yeten en büyük bedeni gösterilir.', stCost:c=>`maliyeti yaklaşık ${c}`,
  gallery:'Desenler', models:'Modeller', ad:'Reklam alanı (320 × 50)', seeAll:'Tüm desenler', craft:'El işi', galHelp:'Bir desene dokunun; seçtiğiniz el işine göre şeması ve tarifi açılır.', kit:'Malzemeler', work:'Nasıl yapılır', grams:'10 × 10 karelik denemenin ağırlığı (g)', gramsOut:(a,l)=>`Toplam yaklaşık ${a} g ip${l}. %10 fazla alın.`, gramsCm:'10 × 10 cm denemenin ağırlığı (g)', gramsHelp:'Ne kadar ip gerektiğini görmek için denemenizi tartın.',
  proof:(r,n)=>`Uygulama kontrol etti: yazılı ${r} sıra, şemadaki ${n} karenin tamamını veriyor.`, proofBad:'Yazılı sıralar şemayla uyuşmuyor. Lütfen kullanmayın.',
  back:'Tüm modeller', msz:'Beden', gS:'10 cm\'de ilmek', gR:'10 cm\'de sıra', gHelp:'Bir deneme örüp sayın ve kendi sayılarınızı yazın. Tarif yeniden hesaplanır.', done:'Bitmiş ölçü', steps:'Tarif', terms:'Kayan ilmek: tığı batırıp ipi tek seferde çekmek. Dolama: ipi şişe bir kez dolamak.', level:['','Kolay','Orta','Zor'], tested:'İlmek sayıları programla kontrol edildi. Model henüz bir deneme örücüsü tarafından örülmedi.',
  title:'El işi şema atölyesi', chart:'Şema', counter:'Sayaç', projects:'Projelerim', draw:'Çiz', fit:'Sığdır', undo:'Geri al', redo:'Yinele', zoomIn:'Yakınlaştır', zoomOut:'Uzaklaştır', prevRow:'Önceki sıra', nextRow:'Sonraki sıra',
  crafts:{filet:'File tığ işi',tapestry:'Renkli tığ işi',c2c:'Köşeden battaniye',knit:'Şiş örgü',cross:'Kanaviçe',loom:'Boncuk dokuma',fuse:'Ütü boncuğu',latch:'Düğümlü halı',diamond:'Elmas boyama'},
  name:'Proje adı', motif:'Motif', text:'Yazı', photo:'Fotoğraf', yourText:'İsim veya kelime', pick:'Fotoğraf seç', private:'Fotoğraf cihazınızdan çıkmaz.', fill:'Doluluk miktarı', invert:'Dolu ve boşu değiştir', colors:'Renk sayısı',
  width:'Genişlik (kare)', border:'Kenarlık ekle', palette:'Renkler', palHelp:'Bir renge dokunun, sonra o renkle çizin.', change:'Seçili rengi değiştir',
  sizeT:'Bitmiş boyut', mmw:'Kare eni (mm)', mmh:'Kare boyu (mm)', gaugeHelp:'Bunlar başlangıç değerleridir. Gerçek boyut için küçük bir deneme yapıp bir kareyi ölçün.', save:'Resmi kaydet', copy:'Tarifi kopyala',
  before:'Başlamadan önce', rows:'Tüm sıralar', rowsHelp:'Bir sıraya dokunun, şemada takip edin.',
  addCounter:'Sayaç ekle', cname:'Sayaç', reset:'Sıfırla', del:'Sil', sure:'Onay için tekrar dokunun', newProject:'Yeni proje', open:'Aç', current:'Şu an açık', local:'Her şey yalnızca bu cihazda saklanır. Ayarlar bölümünden yedek alın.', untitled:'Adsız',
  row:(n,h)=>`Sıra ${n} / ${h}`, o:n=>`${n} boş`, x:n=>`${n} dolu`, size:(w,h,a,b)=>`${w} × ${h} kare, yaklaşık ${a} × ${b} cm`,
  how:{ filet:(w,h,f)=>`${3*w+(f?3:5)} zincir çekin. 1. sıranın ilk trabzanını tığdan itibaren ${f?4:8}. zincire yapın. Boş kare: 1 trabzan, 2 zincir, 2 atla, 1 trabzan. Dolu kare: 4 trabzan. Yan yana kareler bir trabzanı paylaşır. Sonraki sıralara ilk kare doluysa 3, boşsa 5 zincirle başlayın.`,
    tapestry:w=>`${w+1} zincir çekin. 1. sıraya tığdan itibaren 2. zincirden başlayın: her kareye 1 sık iğne, toplam ${w}. Her sıra sonunda 1 zincir çekip dönün. Kullanmadığınız ipleri ilmeklerin içinde taşıyın.`,
    c2c:()=>`Her kare bir bloktur. ${A.left?'Sol':'Sağ'} alt köşeden tek blokla başlayın, çapraz sıralar halinde ve her sırada dönerek örün. Kenara gelene kadar iki uca birer blok ekleyin, sonra o kenarda azaltın.`,
    knit:w=>`${w} ilmek atın. Tek sıralar ön yüzdür: düz örün, ${A.left?'soldan sağa':'sağdan sola'} okuyun. Çift sıralar arka yüzdür: ters örün, ${A.left?'sağdan sola':'soldan sağa'} okuyun. Kullanmadığınız ipleri arkadan taşıyın.`,
    cross:(w,h)=>`Her kare bir tam çarpıdır. Başlangıç ölçüsü 14 count etamin içindir. Her kenarda yaklaşık 5 cm boş kumaş bırakın. Şemanın ortasını (${Math.ceil(w/2)}. kare, ${Math.ceil(h/2)}. sıra) ve kumaşın ortasını bulup oradan başlayın.`,
    loom:w=>`${w} boncukluk en için ${w+1} çözgü ipi gerin. Şemayı üstten izleyerek her seferinde bir sıra boncuk dizin.`,
    fuse:(w,h)=>`${w} × ${h} çivilik bir plaka alanı gerekir. Boncukları sıra sıra dizin, sonra üreticinin tarifine göre ütüleyin.`,
    latch:(w,h)=>`${w} × ${h} delikli kanvas ve kenar payı gerekir. Her kare bir düğümdür.`,
    diamond:(w,h)=>`Her kare 2,5 mm'lik bir taştır. Şemada toplam ${w*h} taş var. Yapışkan temiz kalsın diye küçük alanlar halinde çalışın.` },
  saved:'Resim kaydedildi.', copied:'Tarif kopyalandı.', fail:'Olmadı, lütfen tekrar deneyin.', badPhoto:'Bu dosya fotoğraf olarak açılamadı.', full:'Kayıt için yer kalmadı. Eski bir projeyi silin.' }
};
const KEY='crafts-v1', PK='crafts-p-';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fresh=(craft='filet')=>({id:uid(),name:'',craft,src:'motif',motif:'heart',text:'LOVE',w:41,border:true,thr:50,inv:false,n:6,mm:{},row:0,sel:1,photo:null,g:null});
let A={fav:[],own:[],all:false,left:false,awake:false,big:false,vib:false,theme:'',tool:'count',backupAt:0,reminded:0,stash:[],models:{},lang:(navigator.language||'en').startsWith('tr')?'tr':'en',tab:'gallery',cur:null,ids:[],counters:[{n:'',v:0}]}, S=fresh();
let photo=null, zoom=10, fitted=true, past=[], future=[];
const t=()=>T[A.lang], C=()=>CRAFTS[S.craft], mm=()=>S.mm[S.craft]||C().mm, ratio=()=>mm()[1]/mm()[0], two=()=>S.craft==='filet';
const LET=i=>String.fromCharCode(65+i);
const dark=h=>{ const n=parseInt(h.slice(1),16); return (n>>16)*.299+(n>>8&255)*.587+(n&255)*.114<140; };

/* ---------- picture to squares ---------- */
const canvas = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d',{willReadFrequently:true})]; };
const byInk=new Map();
// where the squares of one side lie in the 100 units of the drawing; null = background
function spots(n,rep,half,fix) {
  const at=(i,m,U)=>[i/m*U,U/m];
  if (rep) { const u=fix||Math.max(4,2*(rep>=50?Math.floor:Math.round)(n*rep/200)); return Array.from({length:n},(_,i)=>at(i%u,u,rep)); }
  if (half) { const a=n>>1, m=half*Math.floor(a/half); if (m>=half*2) { const l=Array.from({length:a},(_,i)=>i<a-m?null:at(i-a+m,m,50)); return [...l,...(n%2?[l[a-1]]:[]),...l.map(v=>v&&[v[0],v[1],1]).reverse()]; } }
  return Array.from({length:n},(_,i)=>at(i,n,100));
}
function motif(key,w,h) { // each square takes the colour that covers most of it; returns {c = colour of each square, p = colours, o = squares left open in filet}
  const [c,x]=canvas(600,600); x.scale(6,6); const bg='#fff4e6', used=drawPattern(x,key,bg), p=[bg,...new Set(used.map(u=>u.slice(0,7)))], raw=[[bg,0,1],...used.map(u=>{ const q=u.slice(0,7), o=u.length>7; return [o?openShade(q):q,p.indexOf(q),o?1:0]; })], G=(PATTERNS.find(e=>e[0]===key)||[])[5]||{};
  const rgb=raw.map(q=>parseInt(q[0].slice(1),16)).map(n=>[n>>16,n>>8&255,n&255]), d=x.getImageData(0,0,600,600).data, k=6, out=[], open=[], X=spots(w,G.x,G.m,G.u), Y=spots(h,G.y,G.m,G.u); byInk.clear();
  const nearest=o=>{ const n=d[o]<<16|d[o+1]<<8|d[o+2]; let v=byInk.get(n); if (v===undefined) { let b=1e9; rgb.forEach((r,i)=>{ const e=(r[0]-d[o])**2+(r[1]-d[o+1])**2+(r[2]-d[o+2])**2; if (e<b) { b=e; v=i; } }); byInk.set(n,v); } return v; };
  const px=(s,a)=>Math.min(599,(s[0]+(a+.5)/k*s[1])*6|0);
  for (let y=0;y<h;y++) for (let i=0;i<w;i++) { if (!X[i]||!Y[y]) { out.push(0); open.push(1); continue; } const n=p.map(()=>0), f=p.map(()=>0); for (let a=0;a<k;a++) for (let b=0;b<k;b++) { const r=raw[nearest((px(Y[y],a)*600+px(X[i],b))*4)]; n[r[1]]++; f[r[1]]+=r[2]?1:-1; } const v=n.indexOf(Math.max(...n)); out.push(v); open.push(!v||f[v]>0?1:0); }
  return {c:out,p,o:open};
}
function sample(src,sw,sh,w,h) { // average colour of each square
  const k=3,[c,x]=canvas(w*k,h*k); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; x.drawImage(src,0,0,sw,sh,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height).data, out=new Float32Array(w*h*3);
  for (let y=0;y<h*k;y++) for (let i=0;i<w*k;i++) { const p=(y*w*k+i)*4, q=((y/k|0)*w+(i/k|0))*3; for (let j=0;j<3;j++) out[q+j]+=d[p+j]/(k*k); }
  return out;
}
const grey=s=>Float32Array.from({length:s.length/3},(_,i)=>s[i*3]*.299+s[i*3+1]*.587+s[i*3+2]*.114);
function reduce(s,n) { // k-means, starting from colours far apart, so the result is always the same
  const N=s.length/3, W=[.55,.77,.33], d2=(i,c)=>{ let a=0; for (let j=0;j<3;j++) a+=((s[i*3+j]-c[j])*W[j])**2; return a; }, at=i=>[s[i*3],s[i*3+1],s[i*3+2]];
  const m=[0,0,0]; for (let i=0;i<s.length;i++) m[i%3]+=s[i]/N; let first=0,b=1e9; for (let i=0;i<N;i++) { const v=d2(i,m); if (v<b) { b=v; first=i; } }
  let K=[at(first)]; const near=new Float32Array(N).fill(1e9);
  while (K.length<n) { let far=-1,v=1; for (let i=0;i<N;i++) { near[i]=Math.min(near[i],d2(i,K[K.length-1])); if (near[i]>v) { v=near[i]; far=i; } } if (far<0) break; K.push(at(far)); }
  const c=new Array(N); let cnt;
  for (let it=0;it<12;it++) { const sum=K.map(()=>[0,0,0]); cnt=K.map(()=>0); for (let i=0;i<N;i++) { let q=0,v=1e9; for (let k=0;k<K.length;k++) { const e=d2(i,K[k]); if (e<v) { v=e; q=k; } } c[i]=q; cnt[q]++; for (let j=0;j<3;j++) sum[q][j]+=s[i*3+j]; } K=K.map((o,k)=>cnt[k]?sum[k].map(v=>v/cnt[k]):o); }
  const ord=K.map((_,k)=>k).filter(k=>cnt[k]).sort((a,b)=>cnt[b]-cnt[a]), back=[]; ord.forEach((k,i)=>back[k]=i);
  return {c:c.map(k=>back[k]),p:ord.map(k=>'#'+K[k].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))};
}
function build() {
  const m=S.border?3:1, W=S.w, iw=W-2*m, rows=r=>Math.max(1,Math.min(250,Math.round(iw*r/ratio()))); let ih, inner, p=two()?['#7d1a3c','#fff8f0']:['#fff4e6','#b3224d'];
  const bin=(s,cut,flip)=>Array.from(grey(s),v=>+((v<cut)!==flip));
  if (S.src==='photo'&&photo) { ih=rows(photo.height/photo.width); const s=sample(photo,photo.width,photo.height,iw,ih);
    if (two()) { const l=[...grey(s)].sort((a,b)=>a-b); inner=bin(s,l[Math.min(l.length-1,Math.floor(l.length*S.thr/100))],S.inv); } else { const r=reduce(s,S.n); inner=r.c; p=r.p.length>1?r.p:[r.p[0],'#000000']; } }
  else if (S.src==='text') { const [c,x]=canvas(10,10), font='900 200px "Arial Black",Arial,sans-serif'; x.font=font; c.width=Math.ceil(x.measureText(S.text).width)+80; c.height=340;
    x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.fillStyle='#000'; x.font=font; x.fillText(S.text,40,240);
    const d=x.getImageData(0,0,c.width,c.height).data; let a=c.width,b=-1,e=c.height,f=0; for (let y=0;y<c.height;y++) for (let i=0;i<c.width;i++) if (d[(y*c.width+i)*4]<128) { if(i<a)a=i; if(i>b)b=i; if(y<e)e=y; if(y>f)f=y; }
    if (b<a) { ih=9; inner=new Array(iw*ih).fill(0); } else { const tw=b-a+1,th=f-e+1,[c2,x2]=canvas(tw,th); x2.drawImage(c,a,e,tw,th,0,0,tw,th); ih=Math.max(3,rows(th/tw)); inner=bin(sample(c2,tw,th,iw,ih),128,false); } }
  else if (S.panel&&S.src==='motif') { const {w,h}=S.panel, mw=Math.min(W,w), mh=Math.min(h,Math.max(1,Math.round(mw/ratio()))), q=motif(S.motif,mw,mh), c=new Array(w*h).fill(0), ox=(w-mw)>>1, oy=(h-mh)>>1; for (let y=0;y<mh;y++) for (let i=0;i<mw;i++) c[(y+oy)*w+i+ox]=q.c[y*mw+i]; return {w,h,c,p:q.p}; }
  else { ih=rows(1); const q=motif(S.motif,iw,ih); if (two()) inner=q.o.map(v=>+!v); else { inner=q.c; p=q.p; } }
  // the space around the picture: the lightest colour, or open squares
  let bg=0, fr=1; if (S.src==='photo'&&!two()&&p.length>1) { const lum=p.map(h=>{const n=parseInt(h.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11;}); bg=lum.indexOf(Math.max(...lum)); fr=lum.indexOf(Math.min(...lum)); }
  const H=ih+2*m, c=new Array(W*H).fill(bg);
  for (let y=0;y<ih;y++) for (let i=0;i<iw;i++) c[(y+m)*W+i+m]=inner[y*iw+i];
  if (S.border) for (let y=0;y<H;y++) for (let i=0;i<W;i++) if (!y||!i||y===H-1||i===W-1) c[y*W+i]=fr;
  return {w:W,h:H,c,p};
}

/* ---------- written instructions ---------- */
const rowCount=()=>C().read==='c2c'?S.g.w+S.g.h-1:S.g.h;
const squares=r=>{ const q=path(r); if (!A.left||C().read==='top') return q; return C().read==='c2c'?q.map(([x,y])=>[S.g.w-1-x,y]):q.reverse(); };
function path(r) { // the squares of row r (from 0) in working order, as [x,y]
  const {w,h}=S.g, o=[], kind=C().read;
  if (kind==='c2c') { for (let a=Math.max(0,r-w+1);a<=Math.min(r,h-1);a++) o.push([w-1-(r-a),h-1-a]); return r%2?o:o.reverse(); }
  const y=kind==='top'?r:h-1-r; for (let i=0;i<w;i++) o.push([i,y]); return kind==='flat'&&r%2===0?o.reverse():o;
}
const arrow=r=>({top:'→',flat:r%2^A.left?'→':'←',c2c:A.left?(r%2?'↖':'↘'):r%2?'↗':'↙'})[C().read];
function runs(r) { const o=[]; for (const [x,y] of squares(r)) { const v=S.g.c[y*S.g.w+x], l=o[o.length-1]; l&&l[0]===v?l[1]++:o.push([v,1]); } return o; }
const word=([v,n])=>two()?(v?t().x(n):t().o(n)):`${n} ${LET(v)}`;
const rowText=r=>runs(r).map(word).join(', ');
const num=(n,d=1)=>new Intl.NumberFormat(A.lang,{maximumFractionDigits:d}).format(n);
const sizeText=()=>t().size(S.g.w,S.g.h,num(S.g.w*mm()[0]/10),num(S.g.h*mm()[1]/10));
const howText=()=>{ const [x,y]=squares(0)[0]; return t().how[S.craft](S.g.w,S.g.h,S.g.c[y*S.g.w+x]); };
const counts=()=>{ const o=S.g.p.map(()=>0); for (const v of S.g.c) o[v]++; return o; };

/* ---------- drawing ---------- */
const cv=$('cv'), view=$('view');
function paint(c,z,guide,letters=true,legend=0) {
  const {w,h,c:g,p}=S.g, zh=z*ratio(), pad=Math.max(4,z*.8), W=w*z+2*pad, H=h*zh+2*pad+legend, bg=getComputedStyle(view.parentElement).backgroundColor;
  const dpr=Math.min(devicePixelRatio||1,Math.sqrt(12e6/(W*H))); c.width=Math.round(W*dpr); c.height=Math.round(H*dpr); c.style.width=W+'px'; c.style.height=H+'px';
  const x=c.getContext('2d'); x.scale(dpr,dpr); x.fillStyle=bg; x.fillRect(0,0,W,H); x.save(); x.translate(pad,pad);
  const grid=(st,lw,step)=>{ x.strokeStyle=st; x.lineWidth=lw; x.beginPath(); for (let i=0;i<=w;i+=step) { x.moveTo(i*z,0); x.lineTo(i*z,h*zh); } for (let y=h;y>=0;y-=step) { x.moveTo(0,y*zh); x.lineTo(w*z,y*zh); } x.stroke(); };
  if (two()) {
    grid('rgba(255,248,240,.62)',Math.max(.7,z*.09),1); x.fillStyle='#fff8f0'; for (let y=0;y<h;y++) for (let i=0;i<w;i++) if (g[y*w+i]) x.fillRect(i*z,y*zh,z+.3,zh+.3);
    if (z>=7) { x.strokeStyle='rgba(125,26,60,.28)'; x.lineWidth=Math.max(.6,z*.05); x.beginPath(); for (let y=0;y<h;y++) for (let i=0;i<w;i++) if (g[y*w+i]) for (const k of [0,.33,.67]) { x.moveTo((i+k)*z,y*zh+zh*.12); x.lineTo((i+k)*z,(y+1)*zh-zh*.12); } x.stroke(); }
  } else {
    const k=S.craft, fine=z>=7; x.fillStyle=k==='cross'?'#fdf8ee':k==='knit'&&fine?'#2a1a20':k==='fuse'||k==='loom'?'#f4ecec':p[0]; x.fillRect(0,0,w*z,h*zh);
    p.forEach((col,v)=>{ x.fillStyle=x.strokeStyle=col; x.beginPath(); for (let y=0;y<h;y++) for (let i=0;i<w;i++) if (g[y*w+i]===v) { const a=i*z,b=y*zh;
        if (!fine||k==='tapestry'||k==='c2c'||k==='latch'||k==='diamond') x.rect(a,b,z+.3,zh+.3);
        else if (k==='cross') { x.rect(a+z*.06,b+zh*.06,z*.88,zh*.88); }
        else if (k==='knit') { x.moveTo(a+z*.03,b); x.lineTo(a+z*.5,b+zh*.62); x.lineTo(a+z*.97,b); x.lineTo(a+z*.97,b+zh*.62); x.lineTo(a+z*.5,b+zh*1.25); x.lineTo(a+z*.03,b+zh*.62); x.closePath(); }
        else if (k==='fuse') { x.moveTo(a+z*.97,b+zh/2); x.arc(a+z/2,b+zh/2,z*.47,0,7); }
        else x.roundRect(a+z*.05,b+zh*.05,z*.9,zh*.9,z*.22); } x.fill(); });
    if (fine&&k==='fuse') { x.fillStyle='#f4ecec'; x.beginPath(); for (let y=0;y<h;y++) for (let i=0;i<w;i++) { x.moveTo(i*z+z*.62,y*zh+zh/2); x.arc(i*z+z/2,y*zh+zh/2,z*.12,0,7); } x.fill(); }
    if (fine&&k!=='knit') grid('rgba(40,20,28,.28)',.7,1);
    if (letters&&Math.min(z,zh)>=13) { x.font=`700 ${Math.min(z,zh)*.5}px sans-serif`; x.textAlign='center'; x.textBaseline='middle'; const ink=p.map(q=>dark(q)?'rgba(255,255,255,.85)':'rgba(0,0,0,.65)'); for (let y=0;y<h;y++) for (let i=0;i<w;i++) { const v=g[y*w+i]; x.fillStyle=ink[v]; x.fillText(LET(v),(i+.5)*z,(y+.53)*zh); } }
    grid('rgba(40,20,28,.65)',Math.max(1,z*.08),10);
  }
  if (guide) { const q=squares(S.row); x.strokeStyle='#ffc857'; x.lineWidth=Math.max(2.5,z*.16); if (C().read==='c2c') { x.beginPath(); for (const [i,y] of q) x.rect(i*z,y*zh,z,zh); x.stroke(); } else { const y=q[0][1]; if (two()) { x.fillStyle='rgba(255,200,87,.3)'; x.fillRect(0,y*zh,w*z,zh); } x.strokeRect(0,y*zh,w*z,zh); } }
  x.restore();
  if (legend) { const n=counts(), per=Math.max(1,Math.floor(W/170)); x.font='700 20px sans-serif'; x.textBaseline='middle'; x.textAlign='left'; p.forEach((q,v)=>{ const a=pad+(v%per)*170,b=H-legend+8+Math.floor(v/per)*40; x.fillStyle=q; x.fillRect(a,b,30,30); x.strokeStyle='#fff'; x.lineWidth=1; x.strokeRect(a,b,30,30); x.fillStyle='#fff'; x.fillText(`${LET(v)}: ${n[v]}`,a+40,b+16); }); }
}
let queued=false; const redraw=()=>{ if (!queued) { queued=true; requestAnimationFrame(()=>{ queued=false; paint(cv,zoom,true); }); } };
function fit() { fitted=true; if (!view.clientWidth) return; zoom=Math.max(1.5,Math.min(40,(view.clientWidth-8)/(S.g.w+1.6),(view.clientHeight-8)/(S.g.h*ratio()+1.6))); paint(cv,zoom,true); }
function setZoom(z,px=view.clientWidth/2,py=view.clientHeight/2) { // keeps the point under px,py still
  z=Math.max(1.5,Math.min(48,z)); const r0=cv.getBoundingClientRect(), v=view.getBoundingClientRect(), fx=(v.left+px-r0.left)/r0.width, fy=(v.top+py-r0.top)/r0.height; fitted=false; zoom=z; paint(cv,z,true);
  const r1=cv.getBoundingClientRect(); view.scrollLeft+=r1.left+fx*r1.width-v.left-px; view.scrollTop+=r1.top+fy*r1.height-v.top-py;
}
function showRow() { const q=squares(S.row), [i,yy]=q[q.length>>1], y=(yy+1.3)*zoom*ratio(), X=(i+1.3)*zoom, H=view.clientHeight, W=view.clientWidth; if (cv.offsetHeight>H&&(y<view.scrollTop+zoom||y>view.scrollTop+H-zoom)) view.scrollTop=y-H/2; if (C().read==='c2c'&&cv.offsetWidth>W&&(X<view.scrollLeft||X>view.scrollLeft+W)) view.scrollLeft=X-W/2; }

/* ---------- saving ---------- */
let dead=false; const put=(k,v)=>{ if (dead) return true; try { localStorage.setItem(k,JSON.stringify(v)); return true; } catch { return false; } }, get=k=>{ try { return JSON.parse(localStorage.getItem(k)||'null'); } catch { return null; } };
let saveT; const flush=()=>{ clearTimeout(saveT); saveT=0; if (!A.ids.includes(S.id)) A.ids.unshift(S.id); A.cur=S.id; if (!(put(PK+S.id,S)&&put(KEY,A))) $('msg').textContent=t().full; }, save=()=>{ clearTimeout(saveT); saveT=setTimeout(flush,250); };
addEventListener('pagehide',()=>saveT&&flush());
const snap=()=>({craft:S.craft,panel:S.panel||null,g:{...S.g,c:S.g.c.slice(),p:S.g.p.slice()}}), remember=g=>{ past.push(g); if (past.length>60) past.shift(); future=[]; };
const chip=v=>{ const c=el('span',{className:'chip',textContent:LET(v)}); c.style.background=S.g.p[v]; c.style.color=dark(S.g.p[v])?'#fff':'#000'; return c; };
function list() { if (!$('rows').open) return; $('list').replaceChildren(...Array.from({length:rowCount()},(_,r)=>{ const b=el('button',{},el('b',{textContent:`${r+1} ${arrow(r)}`}),rowText(r)); b.dataset.r=r; if (r===S.row) b.setAttribute('aria-current','true'); return el('li',{},b); })); }
function texts() {
  S.row=Math.min(S.row,rowCount()-1); S.sel=Math.min(S.sel,S.g.p.length-1);
  $('rowno').textContent=`${t().row(S.row+1,rowCount())} ${arrow(S.row)}`;
  $('rowtx').replaceChildren(...runs(S.row).map(q=>two()?el('span',{className:'r',textContent:word(q)}):el('span',{className:'r'},q[1]+' ',chip(q[0]))));
  $('prev').disabled=!S.row; $('next').disabled=S.row===rowCount()-1; $('undo').disabled=!past.length; $('redo').disabled=!future.length;
  $('wo').textContent=S.w; $('co').textContent=S.n; $('sum').textContent=sizeText(); { const m=S.panel&&MODELS.find(q=>q.k===S.panel.m), l=A.lang==='tr'?'tr':'en'; $('pnote').textContent=m?t().note(m[l],S.panel):''; $('how').textContent=m?t().note(m[l],S.panel):howText(); } focusDraw();
  if (!two()) { const n=counts(); $('pal').replaceChildren(...S.g.p.map((_,v)=>{ const b=el('button',{},chip(v),num(n[v])); b.dataset.v=v; b.setAttribute('aria-pressed',v===S.sel); return b; })); $('pc').value=S.g.p[S.sel]; }
  const G=GUIDE[S.craft], L=A.lang==='tr'?0:1; $('kit').textContent=G.kit[L]; $('work').replaceChildren(...G.steps.map(q=>el('li',{textContent:q[L]})));
  const good=proof(); $('proof').textContent=good?t().proof(num(rowCount()),num(S.g.c.length)):t().proofBad; $('proof').style.color=good?'':'#d1264f'; grams();
  list(); save();
}
function proof() { // reads the written rows back, square by square, and compares them with the chart
  const seen=new Uint8Array(S.g.c.length); let n=0;
  for (let r=0;r<rowCount();r++) { const said=[]; for (const q of rowText(r).split(', ')) { const m=q.match(/^(\d+) (.+)$/), v=two()?(m[2]===t().x(1).slice(2)?1:0):m[2].charCodeAt(0)-65; for (let i=0;i<+m[1];i++) said.push(v); }
    const q=squares(r); if (q.length!==said.length) return false; for (let i=0;i<q.length;i++) { const at=q[i][1]*S.g.w+q[i][0]; if (seen[at]||S.g.c[at]!==said[i]) return false; seen[at]=1; n++; } }
  return n===S.g.c.length;
}
function grams() { const yarn=['filet','tapestry','c2c','knit','latch'].includes(S.craft); $('gramsbox').hidden=!yarn; if (!yarn) return; const g=S.gr||0, f=n=>num(n*g/100,0); $('grout').textContent=g?t().gramsOut(f(S.g.c.length),two()?'':' ('+counts().map((n,v)=>`${LET(v)} ${f(n)}`).join(', ')+')'):t().gramsHelp; }
/* ---------- pattern gallery and models ---------- */
const money=n=>new Intl.NumberFormat(A.lang,{style:'currency',currency:'USD',maximumFractionDigits:n%1?2:0,minimumFractionDigits:n%1?2:0}).format(n);
const PRICE_ALL=300, opened=k=>A.all||FREE.includes(k)||A.own.includes(k), PAT=new Map(PATTERNS.map(e=>[e[0],e])), li=()=>A.lang==='tr'?0:1;
const inks=new Map(), level=k=>{ let v=inks.get(k); if (!v) { const [,x]=canvas(4,4); const n=new Set(drawPattern(x,k).map(u=>u.slice(0,7))).size; inks.set(k,v=n<2?1:n<4?2:3); } return v; }; // more colours, more work
const thumbs=new Map(), thumb=k=>{ if (!thumbs.has(k)) thumbs.set(k,motif(k,41,41)); return thumbs.get(k); };
function drawThumb(c,k,craft) { const x=c.getContext('2d'), q=thumb(k), z=c.width/41, f=craft==='filet'; q.c.forEach((v,i)=>{ x.fillStyle=f?(q.o[i]?'#7d1a3c':'#fff8f0'):q.p[v]; x.fillRect(i%41*z,(i/41|0)*z,f?z*.9:z,f?z*.9:z); }); }
const seen=new IntersectionObserver(l=>l.forEach(e=>{ if (e.isIntersecting) { seen.unobserve(e.target); drawThumb(e.target,e.target.dataset.k,A.pick||S.craft); } }),{rootMargin:'300px'});
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const star=(id,label)=>{ const b=el('button',{className:'star',textContent:'★'}); b.setAttribute('aria-label',`${t().favAdd}: ${label}`); b.setAttribute('aria-pressed',A.fav.includes(id)); b.dataset.fav=id; return b; };
const starClick=e=>{ const b=e.target.closest('.star'); if (!b) return false; const id=b.dataset.fav, on=!A.fav.includes(id); A.fav=on?[...A.fav,id]:A.fav.filter(v=>v!==id); b.setAttribute('aria-pressed',on); save(); return true; };
const G={group:'',level:'',q:'',fav:false,free:false}, Mf={group:'',level:'',tech:'',q:'',fav:false};
function gallery() {
  const L=li(), craft=A.pick||S.craft, out=[], q=norm(G.q); let n=0; $('gcraft').value=craft; seen.disconnect();
  for (const g in GROUPS) { if (G.group&&G.group!==g) continue; const all=PATTERNS.filter(e=>e[3]===g&&(!G.fav||A.fav.includes('p:'+e[0]))&&(!G.free||opened(e[0]))&&(!q||norm(e[1]+' '+e[2]+' '+GROUPS[g].join(' ')).includes(q))&&(!G.level||level(e[0])===+G.level)).sort((a,b)=>FREE.includes(b[0])-FREE.includes(a[0])); if (!all.length) continue; n+=all.length; out.push(el('h2',{textContent:`${GROUPS[g][L]} (${all.length})`}));
    for (const e of all) { const k=e[0], b=el('button',{className:'tile'}), c=el('canvas',{width:164,height:164}); c.setAttribute('aria-hidden','true'); c.dataset.k=k; seen.observe(c); b.append(c,e[1+L]); b.dataset.k=k; const cell=el('div',{className:'cell'},b,star('p:'+k,e[1+L])); if (!opened(k)) { cell.append(el('span',{className:'tag',textContent:money(PRICE)})); b.setAttribute('aria-label',`${e[1+L]}. ${t().locked(money(PRICE))}`); } out.push(cell); } }
  $('gal').replaceChildren(...out); $('gcount').textContent=n?t().found(num(n)):t().none; $('buyall').hidden=A.all; $('buyall').textContent=t().buyAll(cost('all')); $('gfav').setAttribute('aria-pressed',G.fav); $('gfree').setAttribute('aria-pressed',G.free);
}
let wanted=null, after=null;
function shop(k,then) { wanted=k; after=then; const e=k&&PAT.get(k), c=$('bcv'); c.hidden=$('bone').hidden=!e; if (e) { drawThumb(c,k,A.pick||S.craft); $('bone').textContent=t().buyOne(cost(k)); } $('bname').textContent=e?e[1+li()]:t().gallery; $('btext').textContent=window.CRAFTS.shopText?.()||t().buyText; if (k) window.CRAFTS.wantPrice?.(k); $('ball').textContent=t().buyAll(cost('all')); $('ball').className=e?'':'main'; if (!$('buy').open) $('buy').showModal(); }
// In the store app Google Play takes the payment and grant() runs only after it is confirmed (extra.js). On the test page it opens at once.
const pay=(what,grant)=>window.CRAFTS.pay?window.CRAFTS.pay(what,grant):grant();
const cost=k=>window.CRAFTS?.price?.(k)||money(k==='all'?PRICE_ALL:PRICE);
const granted=()=>{ $('buy').close(); save(); language(); const f=after; after=null; f&&f(); };
$('bone').onclick=()=>pay(wanted,()=>{ if (!A.own.includes(wanted)) A.own.push(wanted); granted(); }); $('ball').onclick=()=>pay('all',()=>{ A.all=true; granted(); }); $('bno').onclick=()=>$('buy').close(); $('buyall').onclick=()=>shop(null);
function openPattern(k) { const p=fresh(A.pick||S.craft); p.motif=k; p.name=PAT.get(k)[1+li()]; p.auto=true;
  if (S.auto&&!S.edited) { A.ids=A.ids.filter(i=>i!==S.id); try { localStorage.removeItem(PK+S.id); } catch {} openProject(p,true); } else openProject(p); scrollTo(0,0); } // a pattern only looked at does not fill the project list
$('gal').onclick=e=>{ if (starClick(e)) return; const b=e.target.closest('.tile'); if (!b) return; const k=b.dataset.k; opened(k)?openPattern(k):shop(k,()=>openPattern(k)); };
$('ggroup').onchange=e=>{ G.group=e.target.value; gallery(); }; $('glevel').onchange=e=>{ G.level=e.target.value; gallery(); }; $('gq').oninput=e=>{ G.q=e.target.value.trim(); gallery(); }; $('gfav').onclick=()=>{ G.fav=!G.fav; gallery(); }; $('gfree').onclick=()=>{ G.free=!G.free; gallery(); };
$('mgroup').onchange=e=>{ Mf.group=e.target.value; models(); }; $('mtech').onchange=e=>{ Mf.tech=e.target.value; models(); }; $('mlevel').onchange=e=>{ Mf.level=e.target.value; models(); }; $('mq').oninput=e=>{ Mf.q=e.target.value.trim(); models(); }; $('mfav').onclick=()=>{ Mf.fav=!Mf.fav; models(); };
const SHAPES={ rect:'<rect x="36" y="8" width="28" height="84" rx="2"/>', tri:'<path d="M6 24h88L50 84z"/>', wave:'<path d="M32 8h36v80q-6 8-12 0-6-8-12 0-6 8-12 0z"/>', tube:'<path d="M26 22q24-12 48 0v56q-24 12-48 0z"/>', hat:'<path d="M18 78V56a32 34 0 0 1 64 0v22z"/><path d="M14 72h72v14H14z"/>', boot:'<path d="M20 20h32v30q26 2 32 20 2 12-8 12H26q-8 0-8-10z"/>', square:'<rect x="16" y="16" width="68" height="68" rx="3"/>', disc:'<circle cx="50" cy="50" r="38"/>', basket:'<path d="M14 34h72l-9 50H23z"/><ellipse cx="50" cy="34" rx="36" ry="9"/>', half:'<path d="M4 28h92a46 46 0 0 1-92 0z"/>', crescent:'<path d="M3 24q47 26 94 0-10 48-47 48T3 24z"/>', asym:'<path d="M6 20h26l62 62z"/>', vest:'<path d="M26 14h12q12 16 24 0h12l4 24-6 6v44H28V44l-6-6z"/>', sweater:'<path d="M28 18h13q9 8 18 0h13l24 40-12 8-14-20v42H30V46L16 66 4 58z"/>', cardi:'<path d="M28 18h12l8 14v56H30V46L16 66 4 58zM72 18H60l-8 14v56h18V46l14 20 12-8z"/>', poncho:'<path d="M40 14h20l34 48-44 28L6 62z"/>', cocoon:'<path d="M22 26q28-20 56 0 14 26 4 50-32 20-64 0-10-24 4-50z"/>', mitten:'<path d="M30 78V34a18 24 0 0 1 36 0v44z"/><path d="M66 56l8-12q8-8 12 0 2 6-4 12L66 74z"/><path d="M28 78h40v16H28z"/>', beret:'<path d="M6 46q4-28 44-28t44 28q-2 18-22 22H28Q8 64 6 46z"/><path d="M28 66h44v12H28z"/><path d="M47 10h6v10h-6z"/>', earflap:'<path d="M18 62V50a32 34 0 0 1 64 0v12z"/><path d="M14 60h72v10H14z"/><path d="M14 70h24l-7 22H21zM86 70H62l7 22h10z"/>', bearhat:'<circle cx="24" cy="28" r="14"/><circle cx="76" cy="28" r="14"/><path d="M18 78V56a32 34 0 0 1 64 0v22z"/><path d="M14 74h72v13H14z"/>', hood:'<path d="M26 92V40a24 32 0 0 1 48 0v52H60V44a10 18 0 0 0-20 0v48z"/>', apron:'<path d="M34 32h32v24h20v38H14V56h20z"/><path d="M36 32V18a14 12 0 0 1 28 0v14" fill="none" stroke="#fff8f0" stroke-width="5"/><path d="M14 58H2M86 58h12" stroke="#fff8f0" stroke-width="5"/>', bib:'<path d="M22 44h56v36q0 12-12 12H34q-12 0-12-12z"/><path d="M25 46V30a25 22 0 0 1 50 0v16" fill="none" stroke="#fff8f0" stroke-width="8"/>', collar:'<path d="M32 18Q50 40 68 18l28 34q-4 14-16 12-2 16-16 10-4 12-14 10-10 2-14-10-14 6-16-10Q8 66 4 52z"/>', bottle:'<path d="M40 8h20l4 16-6 8q22 2 22 16v36q0 10-12 10H32q-12 0-12-10V48q0-14 22-16l-6-8z"/><path d="M36 31h28" stroke="#fff8f0" stroke-width="5"/>', bunting:'<path d="M4 26h28L18 62zM36 32h28L50 70zM68 26h28L82 62z"/><path d="M0 22q50 16 100 0" fill="none" stroke="#fff8f0" stroke-width="4"/>', pouch:'<path d="M28 34q-18 26-10 46 4 12 14 12h36q10 0 14-12 8-20-10-46z"/><path d="M26 14h48l-6 18H32z"/><path d="M28 33h44M66 34l14 16M66 34l4 18" fill="none" stroke="#fff8f0" stroke-width="5"/>', bag:'<path d="M16 42h68l-6 48H22z"/><path d="M34 44V26a16 16 0 0 1 32 0v18" fill="none" stroke="#fff8f0" stroke-width="6"/>' };
// [colour, line colour, stitch texture] so every model shows its own fabric
const TEX={ v:'M0 1l3 3 3-3', garter:'M0 2q1.5-2 3 0t3 0M0 5q1.5 2 3 0t3 0', rib:'M1 0v6M3 0v6', seed:'M1 1.5h1.4M4 4.5h1.4', hook:'M1 0v5M4 0v5M0 5.5h6', mesh:'M0 0h6M0 0v6', basket:'M0 1h3M0 2.5h3M3 4h3M3 5.5h3M4 0v3M5.4 0v3M1 3v3M2.4 3v3', eyelet:'M2 3a1 1 0 1 0 2 0 1 1 0 1 0-2 0', granny:'M1 5l1-4M3 5V1M5 5L4 1' };
const LOOK={ scarfg:['#c94f6d','garter'],scarfr:['#3f7f8c','rib'],scarfm:['#d9a441','seed'],scarfc:['#7a5aa6','hook'],stole:['#e8d9c5','mesh'],tri:['#4f8a5b','garter'],granny3:['#d66a3b','granny'],fan:['#9cc3dd','v'],cowl:['#8a5a44','rib'],beanie:['#2f6fc1','v'],beaniec:['#d1264f','hook'],band:['#e59ab5','rib'],mitts:['#6b7480','rib'],legs:['#b56a9a','rib'],bootie:['#f0b7c8','hook'],slipper:['#4b7fae','garter'],blanket:['#f3dfa8','garter'],granny4:['#c8553d','granny'],cloth:['#9ccfae','garter'],coaster:['#d9a871','hook'],mat:['#6f9f8f','hook'],cushion:['#e0b04c','hook'],basket:['#c49a6c','hook'],bag:['#5b6fae','hook'] };
const E2='<g fill="#2b1420"><circle cx="38" cy="46" r="4.5"/><circle cx="62" cy="46" r="4.5"/><ellipse cx="50" cy="56" rx="5" ry="3.5"/></g>', head=(ears,more='')=>c=>`<g fill="${c}">${ears}<circle cx="50" cy="50" r="32"/></g>${more}${E2}`, two2=s=>s+`<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const FACE=(y=46)=>`<g fill="#2b1420"><circle cx="38" cy="${y}" r="4"/><circle cx="62" cy="${y}" r="4"/></g>`;
const TOY={ unicorn:c=>`<g fill="#b48be0">${two2('<ellipse cx="20" cy="46" rx="11" ry="26"/>')}</g><g fill="${c}">${two2('<path d="M26 30L26 6l18 14z"/>')}<circle cx="50" cy="52" r="30"/></g><path d="M42 26L50 0l8 26z" fill="#f2c230"/><ellipse cx="50" cy="66" rx="18" ry="12" fill="#f0a0b8"/>${FACE()}`, giraffe:c=>`<g fill="#8a5a3c">${two2('<path d="M36 24V10h6v14z"/><circle cx="39" cy="9" r="6"/>')}</g><g fill="${c}">${two2('<path d="M22 40L4 26l24 2z"/>')}<circle cx="50" cy="48" r="30"/></g><g fill="#8a5a3c"><circle cx="30" cy="34" r="5"/><circle cx="70" cy="34" r="5"/><circle cx="50" cy="26" r="5"/></g><ellipse cx="50" cy="68" rx="20" ry="13" fill="#fff" fill-opacity=".55"/>${FACE()}`, dino:c=>`<path d="M34 14l10-12 8 12 10-8 4 14 14-2-2 16 14 4-8 12z" fill="#f2c230"/><g fill="${c}"><circle cx="44" cy="40" r="28"/><path d="M34 60h40q22 8 24 30H34z"/></g><circle cx="34" cy="36" r="4.5" fill="#2b1420"/><path d="M22 50q10 8 22 3" fill="none" stroke="#2b1420" stroke-width="3"/>`, owl:c=>`<g fill="${c}">${two2('<path d="M22 34L20 6l22 14z"/><ellipse cx="18" cy="60" rx="8" ry="20" stroke="#5f3d1c"/>')}<ellipse cx="50" cy="54" rx="32" ry="40"/></g><g fill="#fff">${two2('<circle cx="37" cy="40" r="13"/>')}</g>${FACE(40)}<path d="M44 50h12l-6 11z" fill="#ef7d22"/>`, duck:c=>`<g fill="${c}" stroke="#b8891a"><ellipse cx="50" cy="70" rx="32" ry="24"/><circle cx="50" cy="32" r="24"/>${two2('<ellipse cx="20" cy="68" rx="8" ry="14"/>')}</g><ellipse cx="50" cy="40" rx="13" ry="6" fill="#ef7d22"/><g fill="#ef7d22">${two2('<ellipse cx="36" cy="94" rx="12" ry="5"/>')}</g><g fill="#2b1420"><circle cx="42" cy="26" r="3.5"/><circle cx="58" cy="26" r="3.5"/></g>`, fish:c=>`<g fill="${c}"><path d="M66 50l28-24v48z"/><path d="M34 26l16-16 10 18z"/></g><ellipse cx="42" cy="50" rx="36" ry="27" fill="${c}"/><path d="M44 48l16-8v18z" fill="#fff" fill-opacity=".5"/><circle cx="22" cy="44" r="4.5" fill="#2b1420"/>`, jelly:c=>`<path d="M22 52q-6 12 2 22t-2 20M36 52q-6 12 2 22t-2 22M50 52q-6 12 2 22t-2 22M64 52q-6 12 2 22t-2 22M78 52q-6 12 2 22t-2 20" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 6"/><path d="M10 56a40 48 0 0 1 80 0z" fill="${c}"/>${FACE(40)}<path d="M43 47q7 6 14 0" fill="none" stroke="#2b1420" stroke-width="3"/>`, snail:c=>`<path d="M14 84h76q0-12-14-12H34V44q0-12-12-12T10 44v28q0 12 4 12z" fill="#f0dcb8"/><path d="M16 34l-6-16M26 34l4-16" stroke="#f0dcb8" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="48" r="28" fill="${c}"/><path d="M60 48q8-8 10 2t-12 12-18-14 18-18 26 18" fill="none" stroke="#fff8f0" stroke-width="5"/><circle cx="18" cy="46" r="3.5" fill="#2b1420"/>`, ghost:c=>`<path d="M16 90V46a34 38 0 0 1 68 0v44q-34 8-68 0z" fill="${c}"/><g fill="${c}">${two2('<ellipse cx="12" cy="62" rx="8" ry="12"/>')}</g>${FACE(44)}<path d="M42 56q8 9 16 0" fill="none" stroke="#2b1420" stroke-width="3"/><g fill="#f0a0b8"><circle cx="30" cy="54" r="4"/><circle cx="70" cy="54" r="4"/></g>`, doll:c=>`<g fill="#8a4f24"><circle cx="50" cy="36" r="33"/>${two2('<ellipse cx="18" cy="56" rx="9" ry="20"/>')}</g><path d="M36 64h28l12 34H24z" fill="#d1264f"/><circle cx="50" cy="42" r="25" fill="${c}"/><path d="M25 38q12-22 50 0-4-26-25-26T25 38z" fill="#8a4f24"/>${`<g fill="#2b1420"><circle cx="41" cy="44" r="3.4"/><circle cx="59" cy="44" r="3.4"/></g>`}<path d="M44 54q6 5 12 0" fill="none" stroke="#d1264f" stroke-width="3"/>`, berry:c=>`<path d="M50 96Q10 70 14 40q4-18 36-14 32-4 36 14 4 30-36 56z" fill="${c}"/><path d="M50 30L22 22l16-4L34 4l16 10L66 4l-4 14 16 4z" fill="#3f8f4a"/><g fill="#f6d55c"><circle cx="32" cy="44" r="3"/><circle cx="50" cy="48" r="3"/><circle cx="68" cy="44" r="3"/><circle cx="40" cy="62" r="3"/><circle cx="60" cy="62" r="3"/><circle cx="50" cy="78" r="3"/></g>`, pumpkin:c=>`<path d="M46 26L42 6h12l2 20z" fill="#3f8f4a"/><g fill="${c}" stroke="#b5560f" stroke-width="2"><ellipse cx="24" cy="58" rx="20" ry="28"/><ellipse cx="76" cy="58" rx="20" ry="28"/><ellipse cx="38" cy="58" rx="20" ry="32"/><ellipse cx="62" cy="58" rx="20" ry="32"/><ellipse cx="50" cy="58" rx="16" ry="34"/></g>`, bear:head(two2('<circle cx="24" cy="24" r="12"/>'),'<ellipse cx="50" cy="60" rx="13" ry="10" fill="#fff" fill-opacity=".45"/>'), bunny:head(two2('<ellipse cx="38" cy="16" rx="8" ry="20"/>')), cat:head(two2('<path d="M20 44L22 10l24 16z"/>')), dog:head('','')&&(c=>`<g fill="${c}"><circle cx="50" cy="50" r="32"/></g><g fill="#6b4425">${two2('<ellipse cx="17" cy="50" rx="9" ry="22"/>')}</g><ellipse cx="50" cy="61" rx="14" ry="11" fill="#fff" fill-opacity=".55"/>${E2}`), frog:head(two2('<circle cx="30" cy="20" r="12"/>'),two2('<circle cx="30" cy="20" r="6" fill="#fff"/>')+'<path d="M34 66q16 12 32 0" fill="none" stroke="#2b1420" stroke-width="3"/>'), lion:c=>`<circle cx="50" cy="50" r="42" fill="#8a4f24"/><circle cx="50" cy="50" r="29" fill="${c}"/>${E2}`, elephant:c=>`<g fill="${c}">${two2('<circle cx="18" cy="44" r="18"/>')}<circle cx="50" cy="46" r="28"/><path d="M43 56h14v30q0 6-7 6t-7-6z"/></g><g fill="#2b1420"><circle cx="38" cy="42" r="4"/><circle cx="62" cy="42" r="4"/></g>`, cow:c=>`<g fill="#d8b27a">${two2('<path d="M28 26L22 6l18 12z"/>')}</g><g fill="${c}"><circle cx="50" cy="50" r="32"/></g><path d="M58 20q22 6 22 26-18 2-22-26z" fill="#2b1420"/><ellipse cx="50" cy="66" rx="20" ry="13" fill="#f0a0b8"/><g fill="#2b1420"><circle cx="38" cy="44" r="4.5"/><circle cx="62" cy="48" r="4.5" fill="#fff"/><circle cx="43" cy="66" r="2.5"/><circle cx="57" cy="66" r="2.5"/></g>`,
 ball:c=>`<circle cx="50" cy="50" r="38" fill="${c}"/><path d="M14 40h72M12 56h76M20 72h60M22 26h56" stroke="#fff8f0" stroke-width="6"/>`, octopus:c=>`<g fill="${c}"><circle cx="50" cy="38" r="28"/></g><path d="M28 56q-8 14 2 30M42 62q-6 14 2 28M58 62q6 14-2 28M72 56q8 14-2 30" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="3 7"/><g transform="translate(0 -8)">${E2}</g>`, chick:c=>`<circle cx="50" cy="52" r="34" fill="${c}"/>${two2(`<ellipse cx="16" cy="56" rx="7" ry="13" fill="${c}" stroke="#a87d10"/>`)}<path d="M43 54h14l-7 11z" fill="#ef7d22"/><g fill="#2b1420"><circle cx="38" cy="44" r="4"/><circle cx="62" cy="44" r="4"/></g>`, penguin:c=>`<ellipse cx="50" cy="50" rx="32" ry="42" fill="${c}"/><ellipse cx="50" cy="62" rx="21" ry="27" fill="#fff"/><path d="M43 40h14l-7 10z" fill="#ef7d22"/><g fill="#fff"><circle cx="40" cy="30" r="5"/><circle cx="60" cy="30" r="5"/></g><g fill="#2b1420"><circle cx="40" cy="30" r="2.5"/><circle cx="60" cy="30" r="2.5"/></g>`,
 snowman:c=>`<g fill="${c}"><circle cx="50" cy="68" r="27"/><circle cx="50" cy="28" r="18"/></g><path d="M50 28l18 5-18 4z" fill="#ef7d22"/><path d="M34 43h32" stroke="#d1264f" stroke-width="7"/><g fill="#2b1420"><circle cx="43" cy="24" r="2.6"/><circle cx="57" cy="24" r="2.6"/><circle cx="50" cy="60" r="2.6"/><circle cx="50" cy="72" r="2.6"/></g>`, whale:c=>`<g fill="${c}"><ellipse cx="42" cy="58" rx="34" ry="25"/><path d="M68 56l14-28 8 12 10-8-10 34z"/></g><circle cx="24" cy="52" r="4" fill="#2b1420"/>`, turtle:c=>`<g fill="#d9a871"><circle cx="86" cy="54" r="11"/><ellipse cx="28" cy="74" rx="9" ry="12"/><ellipse cx="62" cy="74" rx="9" ry="12"/></g><path d="M8 66a38 36 0 0 1 74 0z" fill="${c}"/><circle cx="89" cy="51" r="2.6" fill="#2b1420"/>`, bee:c=>`<g fill="#dcefff"><ellipse cx="42" cy="24" rx="12" ry="17"/><ellipse cx="62" cy="24" rx="12" ry="17"/></g><ellipse cx="50" cy="56" rx="38" ry="26" fill="${c}"/><path d="M44 31v50M60 32v48M75 38v36" stroke="#2b1420" stroke-width="8"/><circle cx="24" cy="50" r="4" fill="#2b1420"/>`, caterpillar:c=>`<g fill="${c}" stroke="#4d7a2b"><circle cx="84" cy="62" r="13"/><circle cx="66" cy="56" r="14"/><circle cx="46" cy="62" r="14"/><circle cx="24" cy="50" r="18"/></g><g fill="#2b1420"><circle cx="18" cy="47" r="3"/><circle cx="30" cy="47" r="3"/></g><path d="M18 33l-6-14M28 33l4-14" stroke="${c}" stroke-width="4"/>`,
 mushroom:c=>`<path d="M38 50h24l4 42H34z" fill="#fff4e6"/><path d="M8 54a42 42 0 0 1 84 0z" fill="${c}"/><g fill="#fff"><circle cx="34" cy="34" r="6"/><circle cx="56" cy="26" r="6"/><circle cx="70" cy="42" r="6"/></g>`, cactus:c=>`<g stroke="${c}" stroke-linecap="round" fill="none"><path d="M50 60V22" stroke-width="22"/><path d="M50 52H26V34M50 46h24V28" stroke-width="10"/></g><path d="M28 64h44l-6 30H34z" fill="#b5713f"/>`, carrot:c=>`<path d="M50 34L36 6M50 34V4M50 34l14-28" stroke="#5aa55a" stroke-width="7" stroke-linecap="round"/><path d="M28 34q22-12 44 0L50 98z" fill="${c}"/>`, heart:c=>`<path d="M50 92C-14 48 14-4 50 26 86-4 114 48 50 92z" fill="${c}"/>`,
 'e-shell':1 };
const EDGES={ 'e-shell':'<path d="M4 50q15 40 31 0 15 40 31 0 15 40 30 0z"/>', 'e-picot':'<path d="M4 50h92v14H4z"/><g><circle cx="16" cy="70" r="7"/><circle cx="39" cy="70" r="7"/><circle cx="62" cy="70" r="7"/><circle cx="85" cy="70" r="7"/></g>', 'e-arch':'<path d="M4 54q15 44 31 0 15 44 31 0 15 44 30 0" fill="none" stroke="#fff8f0" stroke-width="7"/>', 'e-point':'<path d="M4 50h92L81 84 66 50 50 84 35 50 19 84z"/>', 'e-fan':'<path d="M4 50q23 60 46 0 23 60 46 0z"/>' };
let artId=0;
const art=m=>{ const svg=b=>`<svg viewBox="0 0 100 100" aria-hidden="true">${b}</svg>`; if (m.ami) return svg(TOY[m.sh](m.col)); if (EDGES[m.sh]) return svg(`<path d="M0 0h100v50H0z" fill="${m.col}"/><g fill="#fff8f0">${EDGES[m.sh]}</g>`);
  const id='s'+artId++, [c,x]=LOOK[m.k]||[m.col,({rib1:'rib',rib2:'rib',rib3:'rib',mistake:'rib',broken:'rib',blo:'rib',seed:'seed',moss:'seed',basket:'basket',ridge:'garter',eyelet:'eyelet',sc:'hook',hdc:'hook',dc:'granny',linen:'seed'})[m.tex]||m.tex], fringe=['scarfg','scarfm','scarfc','stole'].includes(m.k)?[0,1,2,3,4,5].map(i=>`<path d="M${38+i*4.8} 91v7M${38+i*4.8} 9V2" stroke="${c}" stroke-width="1.8"/>`).join(''):'', two=m.two||['mitts','legs','bootie','slipper'].includes(m.k), one=`<g fill="url(#${id})" stroke="#2b1420" stroke-opacity=".35">${/^slipper(c|-)/.test(m.k)||m.k==='bootie-strap'?'<path d="M14 48q10-8 22 2 14 10 30 8 20 0 18 16 0 8-10 8H26q-12 0-13-14z"/>':SHAPES[m.sh]}</g>`,
  extra={ hat:'<path d="M14 78h72M14 72h72" stroke="#2b1420" stroke-opacity=".3" fill="none"/>', disc:'<g fill="none" stroke="#2b1420" stroke-opacity=".3"><circle cx="50" cy="50" r="8"/><circle cx="50" cy="50" r="18"/><circle cx="50" cy="50" r="28"/></g>' }[m.sh]||(m.k==='granny4'?'<g fill="none" stroke="#fff8f0" stroke-width="3"><path d="M26 26h48v48H26zM38 38h24v24H38z"/></g>':m.frill?'<path d="M17 20q4-8 8 0t8 0 8 0 8 0" fill="none" stroke="#fff" stroke-width="5"/>':m.flower?'<g fill="#fff" transform="translate(66 58)"><circle r="5" cx="6"/><circle r="5" cx="2" cy="6"/><circle r="5" cx="-5" cy="4"/><circle r="5" cx="-5" cy="-4"/><circle r="5" cx="2" cy="-6"/><circle r="4" fill="#ffc857"/></g>':/^bootie/.test(m.k)?'<path d="M20 26h32" stroke="#fff" stroke-width="4"/>':['picblanket','wall','coasterp','picushion'].includes(m.k)?'<path d="M50 72C18 50 32 24 50 40c18-16 32 10 0 32z" fill="#fff8f0"/>':m.pom?'<circle cx="50" cy="16" r="12" fill="#fff8f0"/>':m.lace?'<circle cx="50" cy="50" r="41" fill="none" stroke="#fff8f0" stroke-width="8" stroke-dasharray="10 4"/>':'');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h6v6H0z" fill="${c}"/><path d="${TEX[x]}" fill="none" stroke="${x==='mesh'?'#7d1a3c':'#2b1420'}" stroke-opacity="${x==='mesh'?.8:.32}" stroke-width="1.1"/></pattern></defs>${fringe}${two?`<g transform="translate(-4 2) scale(.72)">${one}${extra}</g><g transform="translate(30 24) scale(.72)">${one}${extra}</g>`:one+extra}</svg>`; };
let shown=null;
function models() {
  const L=A.lang==='tr'?'tr':'en', i=L==='tr'?0:1; $('mgal').hidden=$('mfil').hidden=!!shown; $('model').hidden=!shown; if (shown) return model();
  const q=norm(Mf.q); let n=0; const out=[]; for (const g in MGROUPS) { if (Mf.group&&Mf.group!==g) continue; const all=MODELS.filter(m=>m.g===g&&(!Mf.fav||A.fav.includes('m:'+m.k))&&(!Mf.tech||m.t===Mf.tech)&&(!Mf.level||m.lv===+Mf.level)&&(!q||norm(m.tr+' '+m.en+' '+MGROUPS[g].join(' ')).includes(q))); if (!all.length) continue; n+=all.length; out.push(el('h2',{textContent:`${MGROUPS[g][i]} (${all.length})`}),...all.map(m=>{ const b=el('button',{className:'tile',innerHTML:art(m)}); b.append(m[L],el('small',{textContent:`${t().techs[m.t]} · ${t().level[m.lv]}`})); b.onclick=()=>{ shown=m; models(); scrollTo(0,0); }; return el('div',{className:'cell'},b,star('m:'+m.k,m[L])); })); }
  $('mgal').replaceChildren(...out); $('mcount').textContent=n?t().found(num(n)):t().none; $('mfav').setAttribute('aria-pressed',Mf.fav);
}
function model() {
  const m=shown, L=A.lang==='tr'?'tr':'en', i=L==='tr'?0:1, v=A.models[m.k]||={z:Math.min(1,m.sizes.length-1),S:m.S,R:m.R,done:[]};
  const field=(id,label,input)=>el('label',{className:'f'},el('span',{textContent:label}),Object.assign(input,{id})), change=()=>{ v.done=[]; draw(); placer(); save(); };
  const size=el('select'); size.append(...m.sizes.map((z,n)=>el('option',{value:n,textContent:z[L]}))); size.value=v.z; size.onchange=()=>{ v.z=+size.value; change(); };
  const kit=el('span'), yarn=el('p',{style:'margin:0'}), nb=k=>el('input',{type:'number',inputMode:'numeric',min:4,max:60,value:v[k],oninput:e=>{ const n=Math.round(+e.target.value); if (n>=5&&n<=60) { v[k]=n; change(); } }}), body=el('div'), put=el('div',{className:'card'});
  const draw=()=>{ const o=m.make(m.sizes[v.z],v.S,v.R); kit.textContent=KIT[m.t][i].replace('{S}',num(v.S)); yarn.textContent=v.g?t().gramsOut(num((o.cm2||area(m,m.sizes[v.z],o.size))*v.g/100,0),''):t().gramsHelp; const q=v.R/v.S/(m.R/m.S); body.replaceChildren(...(q<.65||q>1.5?[el('p',{className:'ok',textContent:t().odd})]:[]),el('p',{style:'margin:0'},el('b',{textContent:t().done+': '}),o.size.map(n=>num(n,n<20?1:0)).join(' × ')+' cm'),el('h2',{textContent:t().steps}),
    el('ol',{className:'steps'},...o.steps.map((s,n)=>{ if (!s.op&&s[L].endsWith(':')) return el('li',{style:'display:block;font-weight:700',textContent:s[L]}); const c=el('input',{type:'checkbox',id:'st'+n,checked:v.done.includes(n)}); c.onchange=()=>{ v.done=c.checked?[...v.done,n]:v.done.filter(q=>q!==n); save(); }; return el('li',{},c,el('label',{htmlFor:'st'+n,textContent:s[L]})); }))); };
  const placer=()=>{ const o=m.make(m.sizes[v.z],v.S,v.R), p=o.panel; put.hidden=!p; if (!p) return; if (p.w>200||p.h>250) return put.replaceChildren(el('b',{textContent:t().place}),el('small',{textContent:t().placeBig}));
    const L2=li(), sel=el('select',{id:'pm'}), keep=put.dataset.k; for (const g in GROUPS) { const all=PATTERNS.filter(e=>e[3]===g&&opened(e[0])); if (all.length) { const og=el('optgroup',{label:GROUPS[g][L2]}); og.append(...all.map(e=>el('option',{value:e[0],textContent:e[1+L2]}))); sel.append(og); } } if (keep&&opened(keep)) sel.value=keep; sel.onchange=()=>put.dataset.k=sel.value;
    const max=Math.min(p.w,Math.floor(p.h*v.S/v.R)), r=el('input',{type:'range',min:Math.min(12,max),max,value:Math.round(max*.7)}), out=el('output',{textContent:r.value}); r.oninput=()=>out.textContent=r.value; r.setAttribute('aria-label',t().placeW);
    put.replaceChildren(el('b',{textContent:t().place}),el('small',{textContent:t().placeHelp(p.w,p.h)}),field('pm',t().motif,sel),el('label',{className:'f'},el('span',{},el('span',{textContent:t().placeW}),out),r),el('button',{className:'main',textContent:t().placeGo,onclick:()=>{ const k=m.t==='hook'?'tapestry':'knit', q=fresh(k); q.motif=sel.value; q.name=`${m[L]}: ${PAT.get(sel.value)[1+L2]}`; q.w=+r.value; q.border=false; q.mm={[k]:[100/v.S,100/v.R]}; q.panel={...p,m:m.k,k:k==='knit'?1:0}; q.edited=true; openProject(q); scrollTo(0,0); }})); };
  draw(); placer(); const head=el('div',{className:'head',innerHTML:art(m)}); head.append(el('div',{},el('h2',{textContent:m[L]}),t().level[m.lv]));
  $('model').replaceChildren(el('button',{textContent:'← '+t().back,onclick:()=>{ shown=null; models(); }}),head,field('msize',t().msz,size),el('div',{className:'pair'},field('mS',t().gS,nb('S')),field('mR',t().gR,nb('R'))),el('small',{textContent:t().gHelp}),el('div',{className:'pair'},field('mg',t().gramsCm,el('input',{type:'number',inputMode:'decimal',min:0,max:500,step:.1,value:v.g||'',oninput:e=>{ v.g=+e.target.value||0; draw(); save(); }})),yarn),el('p',{style:'margin:0'},el('b',{textContent:t().kit+': '}),kit),put,body,el('small',{textContent:t().terms}),el('small',{textContent:t().tested}));
}
function goRow(r) { if (r<0||r>=rowCount()) return; S.row=r; redraw(); texts(); showRow(); }
let session=null; // sliding a control is one undo step
const canBuild=()=>S.src!=='photo'||photo;
function regen(live) { S.edited=true; if (!canBuild()) return texts(); if (!live||session!==live) remember(snap()); session=live||null; const n=rowCount(); S.g=build(); if (rowCount()!==n) S.row=0; fit(); texts(); }
function step(from,to) { if (!from.length) return; to.push(snap()); Object.assign(S,from.pop()); session=null; controls(); fitted?fit():redraw(); texts(); }

/* ---------- screens ---------- */
function controls() {
  const on=(q,k,v,a)=>document.querySelectorAll(q).forEach(b=>b.setAttribute(a,b.dataset[k]===v));
  on('[data-src]','src',S.src,'aria-selected'); on('[data-c]','c',S.craft,'aria-pressed'); on('[data-tab]','tab',A.tab,'aria-selected');
  for (const k of ['motif','text','photo']) $('p-'+k).hidden=k!==S.src;
  $('f-thr').hidden=$('f-inv').hidden=!two(); $('f-col').hidden=$('palbox').hidden=two();
  for (const k of ['gallery','models','chart','tools','projects']) $('t-'+k).hidden=k!==A.tab; $('crafts').hidden=A.tab!=='chart';
  const v={name:S.name,txt:S.text,w:S.w,thr:S.thr,col:S.n,gr:S.gr||'',mw:mm()[0],mh:mm()[1]}; for (const k in v) if (document.activeElement!==$(k)) $(k).value=v[k]; $('motif').value=S.motif; $('gcraft').value=A.pick||S.craft; $('inv').checked=S.inv; $('brd').checked=S.border;
}
function language() {
  document.documentElement.lang=A.lang; document.title=t().title; $('lang').value=A.lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t()[e.dataset.t]); document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t()[e.dataset.a]));
  const made=(k,a,f)=>a.map(m=>{ const b=el('button',{textContent:f(m)}); b.dataset[k]=m; return b; });
  const L=A.lang==='tr'?0:1, name=e=>e[1+L];
  $('motif').replaceChildren(...Object.keys(GROUPS).map(g=>{ const o=el('optgroup',{label:GROUPS[g][L]}); o.append(...PATTERNS.filter(e=>e[3]===g&&opened(e[0])).map(e=>el('option',{value:e[0],textContent:name(e)}))); return o; }));
  const fillSel=(id,list,val)=>{ $(id).replaceChildren(el('option',{value:'',textContent:t().all}),...list.map(([v,x])=>el('option',{value:v,textContent:x}))); $(id).value=val; }, lv=[1,2,3].map(n=>[n,t().level[n]]);
  fillSel('ggroup',Object.keys(GROUPS).map(k=>[k,GROUPS[k][L]]),G.group); fillSel('glevel',lv,G.level); fillSel('mgroup',Object.keys(MGROUPS).map(k=>[k,MGROUPS[k][L]]),Mf.group); fillSel('mlevel',lv,Mf.level); fillSel('mtech',Object.entries(t().techs),Mf.tech); tools();
  $('gcraft').replaceChildren(...Object.keys(CRAFTS).map(k=>el('option',{value:k,textContent:t().crafts[k]}))); $('crafts').replaceChildren(...made('c',Object.keys(CRAFTS),m=>t().crafts[m])); controls(); counters(); projects(); gallery(); models();
}
function twice(b,f) { b.onclick=()=>{ if (b.dataset.sure) return f(); const s=b.textContent; b.dataset.sure=1; b.textContent=t().sure; setTimeout(()=>{ delete b.dataset.sure; b.textContent=s; },3000); }; return b; }
function counters() {
  $('counters').replaceChildren(...A.counters.map((c,i)=>{ const n=el('div',{className:'n',textContent:c.v}); n.setAttribute('aria-live','polite'); const set=v=>{ c.v=Math.max(0,v); n.textContent=c.v; save(); };
    const nm=el('input',{type:'text',id:'c'+i,value:c.n,placeholder:`${t().cname} ${i+1}`,maxLength:40,oninput:e=>{ c.n=e.target.value; save(); }}); nm.setAttribute('aria-label',t().name);
    const minus=el('button',{textContent:'−1',onclick:()=>set(c.v-1)}), plus=el('button',{className:'plus',textContent:'+1',onclick:()=>set(c.v+1)});
    return el('div',{className:'card'},nm,n,plus,el('div',{className:'line'},minus,twice(el('button',{textContent:t().reset}),()=>{ c.v=0; counters(); save(); }),twice(el('button',{textContent:t().del}),()=>{ A.counters.splice(i,1); counters(); save(); }))); }));
}
function projects() {
  $('plist').replaceChildren(...A.ids.map(id=>{ const p=id===S.id?S:get(PK+id); if (!p||!T.en.crafts[p.craft]) return ''; const here=id===S.id;
    const line=el('div',{className:'line'},el('div',{className:'grow'},el('b',{textContent:p.name||t().untitled}),el('br'),t().crafts[p.craft]));
    line.append(here?el('span',{textContent:t().current}):el('button',{textContent:t().open,onclick:()=>openProject(p)})); if (!here) line.append(twice(el('button',{textContent:t().del}),()=>{ A.ids=A.ids.filter(v=>v!==id); try { localStorage.removeItem(PK+id); } catch {} flush(); projects(); }));
    return el('div',{className:'card'},line); }));
}
const valid=p=>p&&CRAFTS[p.craft]&&p.g&&Array.isArray(p.g.p)&&p.g.c.length===p.g.w*p.g.h;
async function loadPhoto(url) { const im=new Image(); im.src=url; await im.decode(); const k=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight)), [c,x]=canvas(Math.max(1,im.naturalWidth*k|0),Math.max(1,im.naturalHeight*k|0)); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); return c; }
function openProject(p,drop) { if (!drop) flush(); S={...fresh(),...p}; past=[]; future=[]; photo=null; session=null; const id=S.id; if (S.photo) loadPhoto(S.photo).then(c=>{ if (S.id===id) photo=c; }).catch(()=>{}); if (!valid(S)) S.g=build(); showTab('chart'); fit(); texts(); flush(); projects(); }
function showTab(k) { A.tab=k; controls(); if (k==='projects') { flush(); projects(); } window.CRAFTS?.shown?.(k); if (k==='chart') fitted?fit():redraw(); save(); }

/* ---------- tools: stitches, sizes, yarn ---------- */
function tools() {
  const L=li(); if (!['count','dict','conv','stash','set'].includes(A.tool)) A.tool='count'; for (const k of ['count','dict','conv','stash','set']) $('o-'+k).hidden=k!==A.tool; document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tool===A.tool));
  $('o-dict').replaceChildren(...Object.keys(DICTG).flatMap(g=>[el('h2',{textContent:DICTG[g][L]}),...DICT.filter(d=>d[0]===g).map(d=>el('div',{className:'dict',innerHTML:`<svg viewBox="0 0 40 40" aria-hidden="true">${SYM[d[1]]}</svg>`},el('div',{},el('h3',{textContent:d[2+L]}),el('button',{className:'show',textContent:t().show,onclick:e=>window.CRAFTS.animate(d,e.target)}),el('ol',{},...d[4+L].map(x=>el('li',{textContent:x}))))))]));
  const table=(head,rows)=>el('table',{},el('thead',{},el('tr',{},...head.map(x=>el('th',{textContent:x})))),el('tbody',{},...rows.map(r=>el('tr',{},...r.map(x=>el('td',{textContent:x===''?'–':typeof x==='number'?num(x,2):x}))))));
  $('o-conv').replaceChildren(el('h2',{textContent:t().needles}),table(['mm','US','UK'],NEEDLES),el('h2',{textContent:t().hooks}),table(['mm','US','UK'],HOOKS),el('small',{textContent:t().convHelp}),table(t().terms3,TERMS)); yarns(); settings();
}
function settings() {
  const box=(k,id,run,help)=>{ const i=el('input',{type:'checkbox',id,checked:A[k]}); i.onchange=()=>{ A[k]=i.checked; run&&run(); save(); }; return el('div',{},el('label',{className:'check'},i,el('span',{textContent:t()[id==='left'?'lefty':k]})),...(help?[el('small',{textContent:help})]:[])); };
  const th=el('select',{id:'theme'}); th.append(...Object.entries(t().themes).map(([v,x])=>el('option',{value:v,textContent:x}))); th.value=A.theme; th.onchange=()=>{ A.theme=th.value; look(); save(); };
  $('o-set').replaceChildren(box('awake','setawake',wake,t().awakeHelp),box('left','left',()=>{ redraw(); texts(); }),box('big','big',look),...(navigator.vibrate?[box('vib','vib')]:[]),el('label',{className:'f'},el('span',{textContent:t().theme}),th),el('div',{id:'backup',className:'stack'})); look(); window.CRAFTS?.backup?.();
}
const look=()=>{ const r=document.documentElement; A.theme?r.dataset.theme=A.theme:delete r.dataset.theme; A.big?r.dataset.big=1:delete r.dataset.big; $('fwake').setAttribute('aria-pressed',A.awake); };
function yarns() {
  const L=A.lang==='tr'?'tr':'en', out=A.stash.map((y,i)=>{ const f=(k,label,type)=>{ const n=el('input',{type,id:`y${i}${k}`,value:y[k]||''}); if (type==='number') { n.inputMode='decimal'; n.min=0; n.step='any'; } n.oninput=()=>{ y[k]=type==='number'?Math.max(0,+n.value||0):n.value; save(); list(); }; return el('label',{className:'f'},el('span',{textContent:label}),n); }, res=el('div',{className:'stack'});
    const list=()=>{ if (!(y.g>0&&y.s>0)) return res.replaceChildren(el('small',{textContent:t().stHelp})); const fits=MODELS.flatMap(m=>{ for (let z=m.sizes.length-1;z>=0;z--) { const o=m.make(m.sizes[z],m.S,m.R), need=(o.cm2||area(m,m.sizes[z],o.size))*y.s/100*1.1; if (need<=y.g) return [[m,z,need]]; } return []; }).sort((a,b)=>b[2]-a[2]);
      const shown0=res.dataset.all?fits:fits.slice(0,12); res.replaceChildren(el('b',{textContent:fits.length?`${t().stCan} ${t().found(num(fits.length))}`:t().stNone}),...shown0.map(([m,z,need])=>el('button',{style:'text-align:start',textContent:`${m[L]}, ${m.sizes[z][L]}: ${num(need,0)} g${y.p?', '+t().stCost(num(y.p*need/y.g,2)):''}`,onclick:()=>{ (A.models[m.k]||={z,S:m.S,R:m.R,done:[]}).z=z; shown=m; models(); showTab('models'); scrollTo(0,0); }})),...(fits.length>shown0.length?[el('button',{textContent:t().all,onclick:()=>{ res.dataset.all=1; list(); }})]:[]),el('small',{textContent:t().stHelp})); };
    list(); return el('div',{className:'card'},f('n',t().stName,'text'),el('div',{className:'pair'},f('g',t().stG,'number'),f('p',t().stP,'number')),f('s',t().stSw,'number'),res,twice(el('button',{textContent:t().del}),()=>{ A.stash.splice(i,1); yarns(); save(); })); });
  $('o-stash').replaceChildren(...out,el('button',{className:'main',textContent:t().stAdd,onclick:()=>{ A.stash.push({n:'',g:0,s:0,p:0}); yarns(); save(); }}));
}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{ A.tool=b.dataset.tool; tools(); save(); });
/* ---------- working view: one row at a time, screen stays on ---------- */
// only when the user has switched it on; the system drops the lock whenever the app is hidden, so it is asked for again
let lock=null; async function wake() { $('awake').textContent=''; $('fwake').setAttribute('aria-pressed',A.awake); const old=lock; lock=null; old?.release().catch(()=>{}); if (window.CraftsNative) return window.CraftsNative.keepOn(A.awake); if (!A.awake||document.hidden) return; try { const l=await navigator.wakeLock.request('screen'); if (!A.awake||lock) l.release(); else lock=l; } catch { $('awake').textContent=t().noawake; } }
$('fwake').onclick=()=>{ A.awake=!A.awake; wake(); settings(); save(); };
function focusDraw() { if ($('focusv').hidden) return; $('fno').textContent=`${t().row(S.row+1,rowCount())} ${arrow(S.row)}`; $('ftx').replaceChildren(...runs(S.row).map(q=>two()?el('span',{textContent:word(q)}):el('span',{},q[1]+' ',chip(q[0])))); $('fprev').disabled=!S.row; $('fnext').disabled=S.row===rowCount()-1; }
$('focus').onclick=()=>{ $('focusv').hidden=false; focusDraw(); $('fnext').focus(); }; const unfocus=()=>{ $('focusv').hidden=true; };
$('fclose').onclick=unfocus; $('fnext').onclick=()=>{ if (A.vib) navigator.vibrate?.(40); goRow(S.row+1); }; $('fprev').onclick=()=>goRow(S.row-1); addEventListener('keydown',e=>{ if (e.key==='Escape'&&!$('focusv').hidden) unfocus(); });
document.addEventListener('visibilitychange',()=>{ if (!document.hidden) wake(); });

/* ---------- controls ---------- */
$('lang').onchange=e=>{ A.lang=e.target.value; language(); texts(); };
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
$('crafts').onclick=e=>{ const c=e.target.dataset.c; if (!c||c===S.craft) return; remember(snap()); S.panel=null; S.craft=c; S.row=0; if (canBuild()) S.g=build(); else if (two()) S.g={...S.g,c:S.g.c.map(v=>+!!v),p:['#7d1a3c','#fff8f0']}; S.sel=1; session=null; controls(); fit(); texts(); };
document.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{ S.src=b.dataset.src; controls(); regen(); });
$('motif').onchange=e=>{ S.motif=e.target.value; regen(); }; $('more').onclick=()=>showTab('gallery');
$('gcraft').onchange=e=>{ A.pick=e.target.value; save(); gallery(); };
$('gr').oninput=e=>{ S.gr=+e.target.value||0; grams(); save(); };
$('name').oninput=e=>{ S.name=e.target.value; S.edited=true; save(); };
$('txt').oninput=e=>{ S.text=e.target.value; regen('txt'); };
$('w').oninput=e=>{ S.w=+e.target.value; regen('w'); }; $('thr').oninput=e=>{ S.thr=+e.target.value; regen('thr'); }; $('col').oninput=e=>{ S.n=+e.target.value; regen('col'); };
$('inv').onchange=e=>{ S.inv=e.target.checked; regen(); }; $('brd').onchange=e=>{ S.border=e.target.checked; regen(); };
for (const [id,i] of [['mw',0],['mh',1]]) $(id).oninput=e=>{ const v=+e.target.value; if (v>=.5&&v<=100) { const m=mm().slice(); m[i]=v; S.mm[S.craft]=m; fit(); texts(); } };
$('pal').onclick=e=>{ const b=e.target.closest('button'); if (b) { S.sel=+b.dataset.v; texts(); } };
$('pc').oninput=e=>{ S.edited=true; if (session!=='pc') remember(snap()); session='pc'; S.g.p=S.g.p.slice(); S.g.p[S.sel]=e.target.value; redraw(); texts(); }; $('pc').onchange=()=>session=null;
$('file').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if (!f) return; const url=URL.createObjectURL(f), id=S.id; try { const c=await loadPhoto(url); if (S.id!==id) return; photo=c; S.photo=c.toDataURL('image/jpeg',.8); $('msg').textContent=''; regen(); } catch { $('msg').textContent=t().badPhoto; } finally { URL.revokeObjectURL(url); } };
$('undo').onclick=()=>step(past,future); $('redo').onclick=()=>step(future,past);
$('in').onclick=()=>setZoom(zoom*1.4); $('out').onclick=()=>setZoom(zoom/1.4); $('fit').onclick=fit;
$('draw').onclick=e=>e.target.setAttribute('aria-pressed',view.classList.toggle('draw'));
$('prev').onclick=()=>goRow(S.row-1); $('next').onclick=()=>goRow(S.row+1); $('rows').ontoggle=list;
$('list').onclick=e=>{ const b=e.target.closest('button'); if (b) goRow(+b.dataset.r); };
$('addc').onclick=()=>{ A.counters.push({n:'',v:0}); counters(); save(); };
$('newp').onclick=()=>openProject(fresh(S.craft));

const fingers = new Map(); let brush=null, before=null, pinch=null;
const cellAt = e => { const r=cv.getBoundingClientRect(), pad=Math.max(4,zoom*.8), i=Math.floor((e.clientX-r.left-pad)/zoom), y=Math.floor((e.clientY-r.top-pad)/(zoom*ratio())); return i<0||y<0||i>=S.g.w||y>=S.g.h ? null : [i,y]; };
function dot(i,y) { if (i>=0&&y>=0&&i<S.g.w&&y<S.g.h) S.g.c[y*S.g.w+i]=brush; }
let last=null;
function stroke(e) { const p=cellAt(e); if (!p) { last=null; return; } if (last) { const n=Math.max(Math.abs(p[0]-last[0]),Math.abs(p[1]-last[1]),1); for (let k=0;k<=n;k++) dot(Math.round(last[0]+(p[0]-last[0])*k/n),Math.round(last[1]+(p[1]-last[1])*k/n)); } else dot(...p); last=p; redraw(); }
view.addEventListener('pointerdown', e => {
  if (!view.classList.contains('draw')) return; fingers.set(e.pointerId,e);
  if (fingers.size===2) { if (before) { Object.assign(S,before); before=null; brush=null; redraw(); } const [a,b]=[...fingers.values()]; pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:zoom,x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}; return; }
  const p=cellAt(e); if (!p||fingers.size>1) return; e.preventDefault(); try { view.setPointerCapture(e.pointerId); } catch {} before=snap(); brush=two()?1-S.g.c[p[1]*S.g.w+p[0]]:S.sel; last=null; stroke(e);
});
view.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId,e);
  if (pinch&&fingers.size===2) { const [a,b]=[...fingers.values()], v=view.getBoundingClientRect(), x=(a.clientX+b.clientX)/2, y=(a.clientY+b.clientY)/2; setZoom(pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.d,x-v.left,y-v.top); view.scrollLeft-=x-pinch.x; view.scrollTop-=y-pinch.y; pinch.x=x; pinch.y=y; }
  else if (brush!==null) stroke(e); });
const lift = e => { if (!fingers.delete(e.pointerId)) return; if (fingers.size<2) pinch=null; if (brush!==null) { brush=null; S.edited=true; remember(before); before=null; session=null; texts(); } };
view.addEventListener('pointerup',lift); view.addEventListener('pointercancel',lift);
// pinch while not drawing
let tp=null; const span = e => Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
view.addEventListener('touchstart',e=>{ if (e.touches.length===2&&!view.classList.contains('draw')) tp={d:span(e),z:zoom}; },{passive:true});
view.addEventListener('touchmove',e=>{ if (tp&&e.touches.length===2) { e.preventDefault(); const v=view.getBoundingClientRect(); setZoom(tp.z*span(e)/tp.d,(e.touches[0].clientX+e.touches[1].clientX)/2-v.left,(e.touches[0].clientY+e.touches[1].clientY)/2-v.top); } },{passive:false});
view.addEventListener('touchend',()=>tp=null);
view.addEventListener('wheel',e=>{ if (e.ctrlKey||e.metaKey) { e.preventDefault(); const v=view.getBoundingClientRect(); setZoom(zoom*Math.exp(-e.deltaY/300),e.clientX-v.left,e.clientY-v.top); } },{passive:false});


// one way to save a file: the store app, the claude.ai test page, or a normal browser
async function saveFile(name,blob) { if (window.CraftsNative) return window.CRAFTS.nativeSave(name,blob); const dl=window.claude?.use?await window.claude.use('downloads'):null; if (dl) return dl.save({filename:name,data:blob}); const a=el('a',{href:URL.createObjectURL(blob),download:name}); a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
$('copy').onclick=async()=>{ const n=counts(), s=[S.name||t().title,t().crafts[S.craft],sizeText(),howText(),'',...(two()?[]:[...S.g.p.map((q,v)=>`${LET(v)} ${q}: ${n[v]}`),'']),...Array.from({length:rowCount()},(_,r)=>`${r+1} ${arrow(r)} ${rowText(r)}`)].join('\n'); try { await navigator.clipboard.writeText(s); $('msg').textContent=t().copied; } catch { $('msg').textContent=t().fail; } };
$('png').onclick=async()=>{ try { const c=el('canvas'), z=Math.max(24,24/ratio()), per=Math.max(1,Math.floor((S.g.w*z+1.6*z)/170)); paint(c,z,false,true,two()?0:Math.ceil(S.g.p.length/per)*40+16);
    const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png')); await saveFile('chart.png',blob);
    $('msg').textContent=t().saved; } catch { $('msg').textContent=t().fail; } };

/* ---------- start ---------- */
{ const a=get(KEY); if (a&&T[a.lang]&&Array.isArray(a.ids)&&Array.isArray(a.counters)) { for (const k in A) if (k!=='cur'&&k in a&&(typeof a[k]!==typeof A[k]||Array.isArray(a[k])!==Array.isArray(A[k])||a[k]===null)) delete a[k]; A={...A,...a}; if (A.tab==='count') A.tab='tools'; for (const k of ['fav','own','stash']) if (!Array.isArray(A[k])) A[k]=[]; } const p=A.cur&&get(PK+A.cur); if (valid(p)) S={...S,...p}; }
if (S.photo) loadPhoto(S.photo).then(c=>photo=c).catch(()=>{});
if (!S.g) S.g=build(); language(); fit(); texts();
const ro=new ResizeObserver(()=>{ if (fitted) fit(); }); ro.observe(view);
const mo=new MutationObserver(redraw); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
if ('serviceWorker' in navigator&&location.hostname==='sefalek.github.io') navigator.serviceWorker.register('sw.js').catch(()=>{});
wake();
// what extra.js (recipes, album, backup, store app) needs from here
window.CRAFTS={A:()=>A,el,twice,save,saveFile,num,get:k=>get(k),KEY,PK,flush,stop:()=>{ clearTimeout(saveT); saveT=0; dead=true; },refresh:()=>{ language(); texts(); look(); },open:showTab,repaint:()=>{ if ($('buy').open) shop(wanted,after); gallery(); }, setOwned:(own,all)=>{ A.own=own; A.all=all; save(); language(); texts(); }};
}
