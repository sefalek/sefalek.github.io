{
'use strict';
I18N.apply();
const $ = id => document.getElementById(id), el = (n,p={},...k) => { const e=Object.assign(document.createElement(n),p); e.append(...k); return e; };
/* Each craft: way it is read, size of one square in mm (w,h), look.
   read: flat = bottom up, rows alternate · c2c = diagonal from the bottom right · top = top down, left to right */
const CRAFTS = {
  filet:{read:'flat',mm:[8,8]}, tapestry:{read:'flat',mm:[5,5]}, c2c:{read:'c2c',mm:[18,18]}, knit:{read:'flat',mm:[4.5,3.3]}, cross:{read:'top',mm:[1.8,1.8]},
  loom:{read:'top',mm:[1.3,1.6]}, fuse:{read:'top',mm:[5,5]}, latch:{read:'top',mm:[5,5]}, diamond:{read:'top',mm:[2.5,2.5]} };
// Turkish and English are here, all other languages in lang/ (see i18n.js).
const T = {
en: { projectsS:'Projects', tools:'Tools', kind:'Type', levelT:'Level', search:'Search', favs:'Favourites', mine:'My patterns', tech:'Technique', all:'All', dict:'Stitches', show:'▶ Watch how', conv:'Sizes', stash:'My yarn', focus:'Start working (large view)', lefty:'I am left-handed', close:'Close', settings:'Settings', awake:'Keep the screen on', noawake:'This device does not allow it.', awakeHelp:'Off by default. When on, the screen does not turn off while the app is open. It uses more battery.', big:'Larger text', vib:'Vibrate when I move to the next row', theme:'Colours', themes:{'':'Light',dark:'Dark'}, techs:{hook:'Crochet',knit:'Knitting, flat',round:'Knitting, in the round',tunis:'Tunisian crochet',punch:'Punch needle',macrame:'Macramé',oya:'Needle lace'},
  found:n=>`${n} found`, none:'Nothing matches. Change the filters.', favAdd:'Add to favourites', buyOne:p=>`Unlock this pattern · ${p}`, noAds:p=>`Remove ads · ${p}`, noAdsT:'Use the app without ads', noAdsB:'Pay once; the banners at the top and bottom go away. Test version: nothing is charged.', noAdsOk:'Ads are removed', remindT:'Reminders', buyText:'Test version: nothing is charged and the pattern opens at once. Real payment starts in the store app.', patLevel:'Pattern', locked:p=>`Costs ${p}`,
  place:'Put a pattern on it', placeHelp:(w,h)=>`The picture goes on an area of ${w} × ${h} stitches.`, placeW:'Pattern width (stitches)', placeGo:'Open the chart', placeBig:'This area is too large for a chart. Choose a smaller size or thicker yarn.',
  note:(m,p)=>`This chart is for ${m}, ${p.en}. ${p.r0?`Work ${p.r0} rows as written, then follow the chart from row 1.`:'Follow the chart from the first row.'} Work it in ${p.k?'stockinette':'single crochet'}.${p.e&&p.k?` Knit ${p.e} extra stitches at each side in garter stitch; they are not on the chart.`:''} Colourwork tightens the fabric, so swatch in pattern.`, odd:'These numbers are unusual for this fabric. Did you mix up stitches and rows?', needles:'Knitting needles', hooks:'Crochet hooks', convHelp:'Old UK sizes can differ by maker. When in doubt, use the mm size.', terms3:['Turkish','US name','UK name'],
  stName:'Yarn name', stG:'I have (g)', stSw:'Weight of a 10 × 10 cm swatch (g)', stP:'Price paid', stAdd:'Add yarn', stCan:'What can I make with it?', stNone:'Not enough for any model yet.', stHelp:'The list compares your yarn with the estimated need plus 10%. It shows the largest size your yarn is enough for.', stCost:c=>`cost about ${c}`,
  gallery:'Patterns', models:'Models', ad:'Advertising space (320 × 50)', seeAll:'See all patterns', craft:'Craft', galHelp:'Tap a pattern to open its chart and instructions for this craft.', kit:'Materials', work:'How to work it', grams:'Weight of a 10 × 10 swatch (g)', gramsOut:(a,l)=>`About ${a} g of yarn in all${l}. Buy 10% more.`, gramsCm:'Weight of a 10 × 10 cm swatch (g)', gramsHelp:'Weigh your swatch to see how much yarn you need.',
  proof:(r,n)=>`Checked by the app: the ${r} written rows give all ${n} squares of the chart.`, proofBad:'The written rows do not match the chart. Please do not use them.',
  back:'All models', msz:'Size', gS:'Stitches in 10 cm', gR:'Rows in 10 cm', gHelp:'Make a swatch, count, and enter your own numbers. The pattern recalculates.', done:'Finished size', steps:'Instructions', terms:'US crochet terms: ch = chain, sl st = slip stitch, sc = single crochet, hdc = half double, dc = double crochet, tr = treble, inc = 2 in the same stitch, dec or sc2tog = 2 together. Knitting: k = knit, p = purl, yo = yarn over, k2tog = knit 2 together, ssk = the same leaning left, c6f = cable over 6 stitches.', level:['','Beginner','Intermediate','Advanced'], tested:'Stitch counts are checked by a program. The model has not yet been made up by a test maker.',
  home:'Home', learn:'Learn', profile:'Profile', find:'Search models', findP:'Search patterns', title:'Mekiko', chart:'Chart', counter:'Counter', projects:'Projects', draw:'Draw', fit:'Fit', undo:'Undo', redo:'Redo', zoomIn:'Zoom in', zoomOut:'Zoom out', prevRow:'Previous row', nextRow:'Next row',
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
tr: { projectsS:'Projeler', tools:'Araçlar', kind:'Tür', levelT:'Zorluk', search:'Ara', favs:'Favoriler', mine:'Açık desenlerim', tech:'Teknik', all:'Hepsi', dict:'Teknikler', show:'▶ Nasıl yapıldığını izle', conv:'Numara', stash:'İplerim', focus:'Örmeye başla (büyük ekran)', lefty:'Solağım', close:'Kapat', settings:'Ayarlar', awake:'Ekran açık kalsın', noawake:'Bu cihaz buna izin vermiyor.', awakeHelp:'Normalde kapalıdır. Açarsanız uygulama açıkken ekran kararmaz. Pil daha çabuk biter.', big:'Yazılar büyük olsun', vib:'Sonraki sıraya geçince titresin', theme:'Renkler', themes:{'':'Açık',dark:'Koyu'}, techs:{hook:'Tığ',knit:'Düz şiş',round:'Daire şiş',tunis:'Tunus işi',punch:'Punch',macrame:'Makrome',oya:'İğne oyası'},
  found:n=>`${n} sonuç`, none:'Uyan bir şey yok. Süzgeçleri değiştirin.', favAdd:'Favorilere ekle', buyOne:p=>`Bu deseni aç · ${p}`, noAds:p=>`Reklamları kaldır · ${p}`, noAdsT:'Reklamsız kullan', noAdsB:'Bir kez ödersiniz, üstteki ve alttaki reklamlar kalkar. Deneme sürümü: ücret alınmaz.', noAdsOk:'Reklamlar kaldırıldı', remindT:'Bildirimler', buyText:'Deneme sürümü: ücret alınmaz, desen hemen açılır. Gerçek ödeme mağaza uygulamasında başlayacak.', patLevel:'Desen', locked:p=>`Ücreti ${p}`,
  place:'Üzerine desen koy', placeHelp:(w,h)=>`Resim ${w} × ${h} ilmeklik alana yerleşir.`, placeW:'Desen genişliği (ilmek)', placeGo:'Şemayı aç', placeBig:'Bu alan şema için çok büyük. Daha küçük beden veya daha kalın ip seçin.',
  note:(m,p)=>`Bu şema şunun için: ${m}, ${p.tr}. ${p.r0?`Tarifteki gibi ${p.r0} sıra örün, sonra şemayı 1. sıradan izleyin.`:'Şemayı ilk sıradan izleyin.'} ${p.k?'Düz örgüyle':'Sık iğneyle'} örülür.${p.e&&p.k?` İki yanda ${p.e} ilmeklik haroşo kenar şemada yoktur, ayrıca örülür.`:''} Renkli örgü kumaşı daraltır; denemenizi desenli örün.`, odd:'Bu sayılar bu örgü için alışılmadık. İlmek ile sırayı karıştırmış olabilir misiniz?', needles:'Şişler', hooks:'Tığlar', convHelp:'Eski İngiliz numaraları üreticiye göre değişebilir. Emin değilseniz mm ölçüsünü kullanın.', terms3:['Türkçe','ABD adı','İngiltere adı'],
  stName:'İpin adı', stG:'Elimde (g)', stSw:'10 × 10 cm denemenin ağırlığı (g)', stP:'Ödediğim', stAdd:'İp ekle', stCan:'Bununla ne yapabilirim?', stNone:'Henüz hiçbir modele yetmiyor.', stHelp:'Liste, ipinizi tahmini ihtiyaç artı %10 ile karşılaştırır. Her modelin ipinize yeten en büyük bedeni gösterilir.', stCost:c=>`maliyeti yaklaşık ${c}`,
  gallery:'Desenler', models:'Modeller', ad:'Reklam alanı (320 × 50)', seeAll:'Tüm desenler', craft:'El işi', galHelp:'Bir desene dokunun; seçtiğiniz el işine göre şeması ve tarifi açılır.', kit:'Malzemeler', work:'Nasıl yapılır', grams:'10 × 10 karelik denemenin ağırlığı (g)', gramsOut:(a,l)=>`Toplam yaklaşık ${a} g ip${l}. %10 fazla alın.`, gramsCm:'10 × 10 cm denemenin ağırlığı (g)', gramsHelp:'Ne kadar ip gerektiğini görmek için denemenizi tartın.',
  proof:(r,n)=>`Uygulama kontrol etti: yazılı ${r} sıra, şemadaki ${n} karenin tamamını veriyor.`, proofBad:'Yazılı sıralar şemayla uyuşmuyor. Lütfen kullanmayın.',
  back:'Tüm modeller', msz:'Beden', gS:'10 cm\'de ilmek', gR:'10 cm\'de sıra', gHelp:'Bir deneme örüp sayın ve kendi sayılarınızı yazın. Tarif yeniden hesaplanır.', done:'Bitmiş ölçü', steps:'Tarif', terms:'Kayan ilmek: tığı batırıp ipi tek seferde çekmek. Dolama: ipi şişe bir kez dolamak. c6f: 6 ilmeklik saç örgüsü çaprazı.', level:['','Başlangıç','Orta','İleri'], tested:'İlmek sayıları programla kontrol edildi. Model henüz bir deneme örücüsü tarafından örülmedi.',
  home:'Ana Sayfa', learn:'Öğren', profile:'Profil', find:'Model ara', findP:'Desen ara', title:'Mekiko', chart:'Şema', counter:'Sayaç', projects:'Projelerim', draw:'Çiz', fit:'Sığdır', undo:'Geri al', redo:'Yinele', zoomIn:'Yakınlaştır', zoomOut:'Uzaklaştır', prevRow:'Önceki sıra', nextRow:'Sonraki sıra',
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
let A={fav:[],own:[],noads:false,notify:{on:false,asked:false,times:['10:00','15:00','20:00']},left:false,awake:false,big:false,vib:false,theme:'',name:'',avatar:'',recent:[],mp:{},learned:[],speed:{hook:15,knit:20,punch:40,macrame:2,oya:4},tool:'count',time:{},run:{},kit:[],calc:{},temp:{from:0,step:5,n:8,rows:[]},wide:false,backupAt:0,reminded:0,stash:[],models:{},lang:I18N.lang,tab:'home',cur:null,ids:[],counters:[{n:'',v:0}]}, S={...fresh(),auto:true};
let photo=null, zoom=10, fitted=true, past=[], future=[];
I18N.table(T.en); if (I18N.on) T.en.terms3[0]=LANGS[I18N.lang]||'';
const t=()=>T[A.lang]||T.en, C=()=>CRAFTS[S.craft], mm=()=>S.mm[S.craft]||C().mm, ratio=()=>mm()[1]/mm()[0], two=()=>S.craft==='filet';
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
  const m=S.border?3:1, W=S.w, iw=W-2*m, rows=r=>Math.max(1,Math.min(250,Math.round(iw*r/ratio()))); let ih, inner, p=two()?['#C58F79','#fff8f0']:['#fff4e6','#b3224d'];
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
const pct=n=>new Intl.NumberFormat(I18N.tag(A.lang),{style:'percent',maximumFractionDigits:0}).format(n), num=(n,d=1)=>new Intl.NumberFormat(I18N.tag(A.lang),{maximumFractionDigits:d}).format(n);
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
    if (z>=7) { x.strokeStyle='rgba(120,80,60,.35)'; x.lineWidth=Math.max(.6,z*.05); x.beginPath(); for (let y=0;y<h;y++) for (let i=0;i<w;i++) if (g[y*w+i]) for (const k of [0,.33,.67]) { x.moveTo((i+k)*z,y*zh+zh*.12); x.lineTo((i+k)*z,(y+1)*zh-zh*.12); } x.stroke(); }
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
  if (guide) { const q=squares(S.row); x.strokeStyle='#443C36'; x.lineWidth=Math.max(2.5,z*.16); if (C().read==='c2c') { x.beginPath(); for (const [i,y] of q) x.rect(i*z,y*zh,z,zh); x.stroke(); } else { const y=q[0][1]; if (two()) { x.fillStyle='rgba(255,200,87,.3)'; x.fillRect(0,y*zh,w*z,zh); } x.strokeRect(0,y*zh,w*z,zh); } }
  x.restore();
  if (legend) { const n=counts(), per=Math.max(1,Math.floor(W/170)); x.font='700 20px sans-serif'; x.textBaseline='middle'; x.textAlign='left'; p.forEach((q,v)=>{ const a=pad+(v%per)*170,b=H-legend+8+Math.floor(v/per)*40; x.fillStyle=q; x.fillRect(a,b,30,30); x.strokeStyle='#fff'; x.lineWidth=1; x.strokeRect(a,b,30,30); x.fillStyle='#fff'; x.fillText(`${LET(v)}: ${n[v]}`,a+40,b+16); }); }
}
/* the printed chart: plain squares with row numbers, in parts that fit on a page */
function chartPage() {
  const {w,h,c:g}=S.g, slant=C().read==='c2c', R=ratio(), full=two(), p=full?['#ffffff','#8a5a48']:S.g.p, n=counts(), at=new Int32Array(w*h), first=[]; for (let r=0;r<rowCount();r++) { const q=squares(r); first[r]=q[0][0]; for (const [x,y] of q) at[y*w+x]=r; }
  const cut=(len,max)=>{ const k=Math.ceil(len/max), o=[]; for (let i=0;i<k;i++) o.push([Math.round(i*len/k),Math.round((i+1)*len/k)]); return o; }, px=26, M=78, xs=cut(w,60), ys=cut(h,Math.min(100,Math.floor(84/R)));
  const draw=(x0,x1,y0,y1,z,edge,maxH)=>{ const W=(x1-x0)*z, zh=z*R, H=(y1-y0)*zh, m=edge?M:4, mv=edge&&!slant?6:edge?30:4, [c,x]=canvas(Math.round(W+2*m),Math.round(H+2*mv)); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.translate(m,mv); x.textBaseline='middle';
    for (let y=y0;y<y1;y++) for (let i=x0;i<x1;i++) { x.fillStyle=p[g[y*w+i]]; x.fillRect((i-x0)*z,(y-y0)*zh,z+.5,zh+.5); }
    if (edge) { x.lineWidth=1; x.strokeStyle='rgba(60,50,45,.45)'; x.beginPath(); for (let i=x0;i<=x1;i++) { x.moveTo((i-x0)*z,0); x.lineTo((i-x0)*z,H); } for (let y=y0;y<=y1;y++) { x.moveTo(0,(y-y0)*zh); x.lineTo(W,(y-y0)*zh); } x.stroke();
      if (!full) { x.textAlign='center'; x.font=`600 ${Math.min(z,zh)*.62}px sans-serif`; for (let y=y0;y<y1;y++) for (let i=x0;i<x1;i++) { const v=g[y*w+i]; x.fillStyle=dark(p[v])?'rgba(255,255,255,.9)':'rgba(0,0,0,.7)'; x.fillText(LET(v),(i-x0+.5)*z,(y-y0+.54)*zh); } }
      x.lineWidth=3; x.strokeStyle='#2b2420'; x.beginPath(); const top=C().read==='top'; for (let i=x0;i<=x1;i++) if ((top||slant&&A.left?i:w-i)%10===0) { x.moveTo((i-x0)*z,0); x.lineTo((i-x0)*z,H); } for (let y=y0;y<=y1;y++) if ((top?y:h-y)%10===0) { x.moveTo(0,(y-y0)*zh); x.lineTo(W,(y-y0)*zh); } x.stroke(); x.strokeRect(0,0,W,H);
      x.fillStyle='#000'; const f=Math.min(20,zh*.95); for (let y=y0;y<y1;y++) for (const right of [false,true]) { const r=at[y*w+(right?x1-1:x0)], start=!slant&&(first[r]===w-1)===right; x.font=`${start?700:400} ${f}px sans-serif`; x.textAlign=right?'left':'right'; const s=start?(right?`← ${r+1}`:`${r+1} →`):`${r+1}`; x.fillText(s,right?W+8:-8,(y-y0+.54)*zh); }
      if (slant) { x.textAlign='center'; x.font='400 13px sans-serif'; for (let i=x0;i<x1;i++) { x.fillText(at[y0*w+i]+1,(i-x0+.5)*z,-14); x.fillText(at[(y1-1)*w+i]+1,(i-x0+.5)*z,H+16); } } }
    else { const big=Math.min((xs[0][1]-xs[0][0])*z,(ys[0][1]-ys[0][0])*zh)*.4; x.lineWidth=3; x.strokeStyle='#2b2420'; x.textAlign='center'; x.font=`700 ${big}px sans-serif`; let k=0; for (const [a,b] of parts) { const X=a[0]*z,Y=b[0]*zh,Q=(a[1]-a[0])*z,T=(b[1]-b[0])*zh; x.strokeRect(X,Y,Q,T); x.lineWidth=8; x.strokeStyle='#fff'; x.strokeText(++k,X+Q/2,Y+T/2); x.fillStyle='#2b2420'; x.fillText(k,X+Q/2,Y+T/2); x.lineWidth=3; x.strokeStyle='#2b2420'; } }
    const u=Math.min(edge?6/z:1,178/c.width,maxH/c.height); return {img:c.toDataURL('image/png'),w:c.width*u,h:c.height*u}; };
  const order=C().read==='top'?ys:[...ys].reverse(), across=C().read==='top'||A.left?xs:[...xs].reverse(), parts=order.flatMap(b=>across.map(a=>[a,b])), many=parts.length>1;
  const rows=[]; for (let r=0;r<rowCount();r++) { const s=rowText(r), l=rows.at(-1); l&&l.s===s?l.b=r:rows.push({a:r,b:r,s}); }
  return {title:S.name||t().title,sub:`${t().crafts[S.craft]} · ${sizeText()}`,slant,letters:!full,how:$('how').textContent,all:many?draw(0,w,0,h,Math.min(1100/w,1300/(h*R)),false,130):null,parts:parts.map(([a,b])=>draw(...a,...b,px,true,many?245:150)),
    colors:full?[['',p[1],t().x(num(n[1]||0,0))],['',p[0],t().o(num(n[0]||0,0))]]:p.map((q,v)=>[LET(v),q,num(n[v],0)]),
    rows:rows.map(q=>[rowHead(q.a,q.b),full?q.s:runs(q.a).map(([v,k])=>[LET(v),p[v],k])])};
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
const rowHead=(a,b)=>window.CRAFTS?.rowHead?.(a,b,arrow(a),S.craft==='knit',squares(a).length)||[`${a+1} ${arrow(a)}`];
function list() { if (!$('rows').open) return; $('list').replaceChildren(...Array.from({length:rowCount()},(_,r)=>{ const [h,...more]=rowHead(r,r), b=el('button',{},el('b',{textContent:h}),el('small',{textContent:more.join(' · ')}),el('span',{className:'rowrun',dir:'ltr'},...(two()?[rowText(r)]:runs(r).flatMap((q,i)=>[...(i?[', ']:[]),el('span',{className:'r'},q[1]+' ',chip(q[0]))])))); b.dataset.r=r; if (r===S.row) b.setAttribute('aria-current','true'); return el('li',{},b); })); }
function texts() {
  S.row=Math.min(S.row,rowCount()-1); S.sel=Math.min(S.sel,S.g.p.length-1);
  $('rowno').textContent=`${t().row(S.row+1,rowCount())} ${arrow(S.row)}`;
  $('rowtx').replaceChildren(...runs(S.row).map(q=>two()?el('span',{className:'r',textContent:word(q)}):el('span',{className:'r'},q[1]+' ',chip(q[0]))));
  $('prev').disabled=!S.row; $('next').disabled=S.row===rowCount()-1; $('undo').disabled=!past.length; $('redo').disabled=!future.length;
  $('wo').textContent=S.w; $('co').textContent=S.n; $('sum').textContent=sizeText(); { const m=S.panel&&MODELS.find(q=>q.k===S.panel.m), l=A.lang==='tr'?'tr':'en'; $('pnote').textContent=m?t().note(m[l],{...S.panel,en:I18N.say(S.panel.en)}):''; $('how').textContent=m?t().note(m[l],{...S.panel,en:I18N.say(S.panel.en)}):howText(); } focusDraw();
  if (!two()) { const n=counts(); $('pal').replaceChildren(...S.g.p.map((_,v)=>{ const b=el('button',{},chip(v),num(n[v])); b.dataset.v=v; b.setAttribute('aria-pressed',v===S.sel); return b; })); $('pc').value=S.g.p[S.sel]; }
  const G=GUIDE[S.craft], L=A.lang==='tr'?0:1; $('kit').textContent=G.kit[L]; $('work').replaceChildren(...G.steps.map(q=>el('li',{textContent:q[L]})));
  const good=proof(); $('proof').textContent=good?t().proof(num(rowCount()),num(S.g.c.length)):t().proofBad; $('proof').style.color=good?'':'#d1264f'; grams();
  list(); save();
}
function proof() { // reads the written rows back, square by square, and compares them with the chart
  const seen=new Uint8Array(S.g.c.length); let n=0;
  for (let r=0;r<rowCount();r++) { const said=[]; for (const q of rowText(r).split(', ')) { const m=q.match(/^(\d+) (.+)$/); if (!m) return false; const v=two()?(m[2]===t().x(1).slice(2)?1:0):m[2].charCodeAt(0)-65; for (let i=0;i<+m[1];i++) said.push(v); }
    const q=squares(r); if (q.length!==said.length) return false; for (let i=0;i<q.length;i++) { const at=q[i][1]*S.g.w+q[i][0]; if (seen[at]||S.g.c[at]!==said[i]) return false; seen[at]=1; n++; } }
  return n===S.g.c.length;
}
function grams() { const yarn=['filet','tapestry','c2c','knit','latch'].includes(S.craft); $('gramsbox').hidden=!yarn; if (!yarn) return; const g=S.gr||0, f=n=>num(n*g/100,0); $('grout').textContent=g?t().gramsOut(f(S.g.c.length),two()?'':' ('+counts().map((n,v)=>`${LET(v)} ${f(n)}`).join(', ')+')'):t().gramsHelp; }
/* ---------- pattern gallery and models ---------- */
// what the page shows until Google Play sends the real price of the user's country
const cur=()=>{ const l=A.lang==='tr'?'TR':(navigator.languages||[]).map(v=>v.split('-')).find(v=>v[1]&&PRICES[v[1].toUpperCase()])?.[1].toUpperCase(); return PRICES[l]||PRICES[PRICE_OF[A.lang]]||PRICES.US; }, money=k=>{ const [c,one,ads]=cur(), n=k==='ads'?ads:one; return A.lang==='tr'?`${n} TL`:new Intl.NumberFormat(I18N.tag(A.lang),{style:'currency',currency:c,minimumFractionDigits:n%1?2:0,maximumFractionDigits:n%1?2:0}).format(n); };
const opened=k=>FREE.includes(k)||A.own.includes(k), PAT=new Map(PATTERNS.map(e=>[e[0],e])), li=()=>A.lang==='tr'?0:1;
const inks=new Map(), level=k=>{ let v=inks.get(k); if (!v) { const [,x]=canvas(4,4); const n=new Set(drawPattern(x,k).map(u=>u.slice(0,7))).size; inks.set(k,v=n<2?1:n<4?2:3); } return v; }; // more colours, more work
const thumbs=new Map(), thumb=k=>{ if (!thumbs.has(k)) thumbs.set(k,motif(k,41,41)); return thumbs.get(k); };
function drawThumb(c,k,craft) { const x=c.getContext('2d'), q=thumb(k), z=c.width/41, f=craft==='filet'; q.c.forEach((v,i)=>{ x.fillStyle=f?(q.o[i]?'#C58F79':'#fff8f0'):q.p[v]; x.fillRect(i%41*z,(i/41|0)*z,f?z*.9:z,f?z*.9:z); });
  if (!opened(k)) { const [b,y]=canvas(27,27); y.drawImage(c,0,0,27,27); x.imageSmoothingEnabled=true; x.clearRect(0,0,c.width,c.height); x.drawImage(b,0,0,c.width,c.height); } } // a locked pattern can be seen, but its squares cannot be counted
const seen=new IntersectionObserver(l=>l.forEach(e=>{ if (e.isIntersecting) { seen.unobserve(e.target); drawThumb(e.target,e.target.dataset.k,A.pick||S.craft); } }),{rootMargin:'300px'});
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const star=(id,label)=>{ const b=el('button',{className:'star',innerHTML:`<i class="glass">${ic('heart')}</i>`}); b.setAttribute('aria-label',`${t().favAdd}: ${label}`); b.setAttribute('aria-pressed',A.fav.includes(id)); b.dataset.fav=id; return b; };
const starClick=e=>{ const b=e.target.closest('.star'); if (!b) return false; const id=b.dataset.fav, on=!A.fav.includes(id); A.fav=on?[...A.fav,id]:A.fav.filter(v=>v!==id); document.querySelectorAll('.star').forEach(q=>{ if (q.dataset.fav===id) q.setAttribute('aria-pressed',on); }); b.classList.remove('pop'); void b.offsetWidth; if (on) b.classList.add('pop'); save(); return true; };
const G={group:'',level:'',q:'',fav:false,free:false,only:null}, Mf={cat:'',level:'',tech:'',q:'',fav:false,pack:''};
function gallery() {
  const L=li(), craft=A.pick||S.craft, out=[], q=norm(G.q); let n=0; $('gcraft').value=craft; seen.disconnect();
  for (const g in GROUPS) { if (G.group&&G.group!==g) continue; const all=PATTERNS.filter(e=>e[3]===g&&(!G.only||G.only.list.includes(e[0]))&&(!G.fav||A.fav.includes('p:'+e[0]))&&(!G.free||opened(e[0]))&&(!q||norm(e[1]+' '+e[2]+' '+GROUPS[g].join(' ')).includes(q))&&(!G.level||level(e[0])===+G.level)).sort((a,b)=>FREE.includes(b[0])-FREE.includes(a[0])); if (!all.length) continue; n+=all.length; out.push(el('h2',{textContent:`${GROUPS[g][L]} (${all.length})`}));
    for (const e of all) { const k=e[0], b=el('button',{className:'tile'}), c=el('canvas',{width:164,height:164}); c.setAttribute('aria-hidden','true'); c.dataset.k=k; seen.observe(c); b.append(c,e[1+L]); b.dataset.k=k; const cell=el('div',{className:'cell'},b,star('p:'+k,e[1+L])); if (!opened(k)) { const c=cost(k); cell.append(c?el('span',{className:'tag glass',textContent:c}):el('span',{className:'tag glass',innerHTML:ic('lock')})); b.setAttribute('aria-label',`${e[1+L]}. ${t().locked(c||'–')}`); } out.push(cell); } }
  $('gal').replaceChildren(...out); $('gcount').textContent=n?t().found(num(n)):t().none; $('gfav').setAttribute('aria-pressed',G.fav); $('gfree').setAttribute('aria-pressed',G.free); $('gonly').hidden=!G.only; $('gonly').textContent=G.only?G.only.name+'  ×':'';
}
let wanted=null, after=null;
function shop(k,then) { wanted=k; after=then; const e=k&&PAT.get(k), c=$('bcv'); c.hidden=$('bone').hidden=!e; if (e) { drawThumb(c,k,A.pick||S.craft); $('bone').textContent=t().buyOne(cost(k)); } $('bname').textContent=e?e[1+li()]:t().noAdsT; $('btext').textContent=window.CRAFTS.shopText?.(!e)||(e?t().buyText:t().noAdsB); window.CRAFTS.wantPrice?.(k||'ads'); $('ball').hidden=!!e; $('ball').textContent=t().noAds(cost('ads')); if (!$('buy').open) $('buy').showModal(); }
// In the store app Google Play takes the payment and grant() runs only after it is confirmed (extra.js). On the test page it opens at once.
const pay=(what,grant)=>window.CRAFTS.pay?window.CRAFTS.pay(what,grant):grant();
// in the phone app only Google Play's own price is shown; all patterns cost the same, so one known price is enough
const PAID=PATTERNS.find(e=>!FREE.includes(e[0]))[0], cost=k=>window.CraftsNative?(window.CRAFTS?.price?.(k)||(k==='ads'?'':window.CRAFTS?.price?.(PAID))||''):money(k);
const granted=()=>{ $('buy').close(); save(); language(); const f=after; after=null; f&&f(); };
$('bone').onclick=()=>pay(wanted,()=>{ if (!A.own.includes(wanted)) A.own.push(wanted); granted(); }); $('ball').onclick=()=>pay('ads',()=>{ A.noads=true; look(); granted(); window.CRAFTS.screen?.(A.tab); }); $('bno').onclick=()=>$('buy').close();
function openPattern(k) { const p=fresh(A.pick||S.craft); p.motif=k; p.name=PAT.get(k)[1+li()]; p.auto=true;
  if (S.auto&&!S.edited) { A.ids=A.ids.filter(i=>i!==S.id); try { localStorage.removeItem(PK+S.id); } catch {} openProject(p,true); } else openProject(p); scrollTo(0,0); } // a pattern only looked at does not fill the project list
$('gal').onclick=e=>{ if (starClick(e)) return; const b=e.target.closest('.tile'); if (!b) return; const k=b.dataset.k; opened(k)?openPattern(k):shop(k,()=>openPattern(k)); };
$('ggroup').onchange=e=>{ G.group=e.target.value; gallery(); }; $('glevel').onchange=e=>{ G.level=e.target.value; gallery(); }; $('gq').oninput=e=>{ G.q=e.target.value.trim(); gallery(); }; $('gfav').onclick=()=>{ G.fav=!G.fav; gallery(); }; $('gfree').onclick=()=>{ G.free=!G.free; gallery(); }; $('gonly').onclick=()=>{ G.only=null; gallery(); };
$('mq').oninput=e=>{ Mf.q=e.target.value.trim(); shown=null; models(); };
let shown=null; const models=()=>window.CRAFTS?.models?.(), openModel=m=>{ shown=m; showTab('models'); models(); scrollTo(0,0); };
function goRow(r) { if (r<0||r>=rowCount()) return; S.row=r; redraw(); texts(); showRow(); }
let session=null; // sliding a control is one undo step
const canBuild=()=>S.src!=='photo'||photo;
function regen(live) { S.edited=true; if (!canBuild()) return texts(); if (!live||session!==live) remember(snap()); session=live||null; const n=rowCount(); S.g=build(); if (rowCount()!==n) S.row=0; fit(); texts(); }
function step(from,to) { if (!from.length) return; to.push(snap()); Object.assign(S,from.pop()); session=null; controls(); fitted?fit():redraw(); texts(); }

/* ---------- screens ---------- */
const SCREENS=['home','models','gallery','learn','projects','profile','chart','tools'];
function controls() {
  const on=(q,k,v,a)=>document.querySelectorAll(q).forEach(b=>b.setAttribute(a,b.dataset[k]===v));
  on('[data-src]','src',S.src,'aria-selected'); on('[data-c]','c',S.craft,'aria-pressed'); on('.seg [data-tab]','tab',A.tab,'aria-selected'); on('#nav [data-tab]','tab',({gallery:'models',chart:'projects',tools:'profile'})[A.tab]||A.tab,'aria-selected');
  for (const k of ['motif','text','photo']) $('p-'+k).hidden=k!==S.src;
  $('f-thr').hidden=$('f-inv').hidden=!two(); $('f-col').hidden=$('palbox').hidden=two();
  for (const k of SCREENS) $('t-'+k).hidden=k!==A.tab;
  const v={name:S.name,txt:S.text,w:S.w,thr:S.thr,col:S.n,gr:S.gr||'',mw:mm()[0],mh:mm()[1]}; for (const k in v) if (document.activeElement!==$(k)) $(k).value=v[k]; $('motif').value=S.motif; $('gcraft').value=A.pick||S.craft; $('inv').checked=S.inv; $('brd').checked=S.border;
}
function language() {
  document.documentElement.lang=A.lang; document.documentElement.dir=I18N.rtl?'rtl':'ltr'; document.title=t().title; 
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t()[e.dataset.t]); document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic))); document.querySelectorAll('[data-back]').forEach(e=>e.setAttribute('aria-label',t().close)); document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t()[e.dataset.a]));
  const made=(k,a,f)=>a.map(m=>{ const b=el('button',{textContent:f(m)}); b.dataset[k]=m; return b; });
  const L=A.lang==='tr'?0:1, name=e=>e[1+L];
  $('motif').replaceChildren(...Object.keys(GROUPS).map(g=>{ const o=el('optgroup',{label:GROUPS[g][L]}); o.append(...PATTERNS.filter(e=>e[3]===g&&opened(e[0])).map(e=>el('option',{value:e[0],textContent:name(e)}))); return o; }));
  const fillSel=(id,list,val)=>{ $(id).replaceChildren(el('option',{value:'',textContent:t().all}),...list.map(([v,x])=>el('option',{value:v,textContent:x}))); $(id).value=val; }, lv=[1,2,3].map(n=>[n,t().level[n]]);
  fillSel('ggroup',Object.keys(GROUPS).map(k=>[k,GROUPS[k][L]]),G.group); fillSel('glevel',lv,G.level); $('mq').placeholder=t().find; $('gq').placeholder=t().findP; tools();
  $('gcraft').replaceChildren(...Object.keys(CRAFTS).map(k=>el('option',{value:k,textContent:t().crafts[k]}))); $('crafts').replaceChildren(...made('c',Object.keys(CRAFTS),m=>t().crafts[m])); controls(); counters(); projects(); gallery(); models(); window.CRAFTS?.moreTexts?.();
}
function twice(b,f) { b.onclick=()=>{ if (b.dataset.sure) return f(); const s=b.textContent; b.dataset.sure=1; b.textContent=t().sure; setTimeout(()=>{ delete b.dataset.sure; b.textContent=s; },3000); }; return b; }
function counters() { if (window.CRAFTS?.counters) return window.CRAFTS.counters();
  $('counters').replaceChildren(...A.counters.map((c,i)=>{ const n=el('div',{className:'n',textContent:c.v}); n.setAttribute('aria-live','polite'); const set=v=>{ c.v=Math.max(0,v); n.textContent=c.v; save(); };
    const nm=el('input',{type:'text',id:'c'+i,value:c.n,placeholder:`${t().cname} ${i+1}`,maxLength:40,oninput:e=>{ c.n=e.target.value; save(); }}); nm.setAttribute('aria-label',t().name);
    const minus=el('button',{textContent:'−1',onclick:()=>set(c.v-1)}), plus=el('button',{className:'plus',textContent:'+1',onclick:()=>set(c.v+1)});
    return el('div',{className:'card'},nm,n,plus,el('div',{className:'line'},minus,twice(el('button',{textContent:t().reset}),()=>{ c.v=0; counters(); save(); }),twice(el('button',{textContent:t().del}),()=>{ A.counters.splice(i,1); counters(); save(); }))); }));
}
const projects=()=>window.CRAFTS?.projects?.();
const valid=p=>p&&CRAFTS[p.craft]&&p.g&&Array.isArray(p.g.p)&&p.g.c.length===p.g.w*p.g.h;
async function loadPhoto(url) { const im=new Image(); im.src=url; await im.decode(); const k=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight)), [c,x]=canvas(Math.max(1,im.naturalWidth*k|0),Math.max(1,im.naturalHeight*k|0)); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); return c; }
function openProject(p,drop) { if (!drop) flush(); S={...fresh(),...p}; past=[]; future=[]; photo=null; session=null; const id=S.id; if (S.photo) loadPhoto(S.photo).then(c=>{ if (S.id===id) photo=c; }).catch(()=>{}); if (!valid(S)) S.g=build(); showTab('chart'); fit(); texts(); flush(); projects(); }
const calm=matchMedia('(prefers-reduced-motion: reduce)'), smooth=f=>{ if (document.startViewTransition&&!calm.matches&&!document.hidden) document.startViewTransition(f).finished.catch(()=>{}); else f(); };
function showTab(k) { const go=()=>{ A.tab=k; controls(); if (k==='projects') { flush(); projects(); } window.CRAFTS?.shown?.(k); if (k==='chart') fitted?fit():redraw(); save(); }; go(); }

/* ---------- tools: stitches, sizes, yarn ---------- */
function tools() {
  const L=li(), X=window.CRAFTS; if (!['count','calc','conv','stash','set'].includes(A.tool)) A.tool='count'; for (const k of ['count','calc','conv','stash','set']) $('o-'+k).hidden=k!==A.tool; document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tool===A.tool));
  const table=(head,rows)=>el('div',{className:'card wrap'},el('table',{},el('thead',{},el('tr',{},...head.map(x=>el('th',{textContent:x})))),el('tbody',{},...rows.map(r=>el('tr',{},...r.map(x=>el('td',{textContent:x===''?'–':typeof x==='number'?num(x,2):x})))))));
  $('o-conv').replaceChildren(el('h2',{textContent:t().needles}),X?.sizes?X.sizes(NEEDLES,'n'):table(['mm','US','UK'],NEEDLES),el('h2',{textContent:t().hooks}),X?.sizes?X.sizes(HOOKS,'h'):table(['mm','US','UK'],HOOKS),el('small',{textContent:t().convHelp}),table(t().terms3,TERMS)); yarns(); settings(); X?.calc?.();
}
function settings() {
  const box=(k,id,run,help)=>{ const i=el('input',{type:'checkbox',id,checked:A[k]}); i.onchange=()=>{ A[k]=i.checked; run&&run(); save(); }; return el('div',{},el('label',{className:'check'},i,el('span',{textContent:t()[id==='left'?'lefty':k]})),...(help?[el('small',{textContent:help})]:[])); };
  const th=el('select',{id:'theme'}); th.append(...Object.entries(t().themes).map(([v,x])=>el('option',{value:v,textContent:x}))); th.value=A.theme; th.onchange=()=>{ A.theme=th.value; look(); save(); };
  $('o-set').replaceChildren(el('div',{className:'card'},box('awake','setawake',wake,t().awakeHelp),box('left','left',()=>{ redraw(); texts(); }),box('big','big',look),...(window.CRAFTS?.moreSet?.()||[]),...(navigator.vibrate?[box('vib','vib')]:[]),el('label',{className:'f'},el('span',{textContent:t().theme}),th)),el('div',{id:'notify',className:'card'}),el('div',{id:'backup',className:'stack'})); look(); window.CRAFTS?.notify?.(); window.CRAFTS?.backup?.();
}
const look=()=>{ const r=document.documentElement; if (A.theme!=='dark') A.theme=''; A.theme?r.dataset.theme=A.theme:delete r.dataset.theme; A.big?r.dataset.big=1:delete r.dataset.big; A.noads?r.dataset.noads=1:delete r.dataset.noads; $('fwake').setAttribute('aria-pressed',A.awake); };
function yarns() {
  const L=A.lang==='tr'?'tr':'en', out=A.stash.map((y,i)=>{ const f=(k,label,type)=>{ const n=el('input',{type,id:`y${i}${k}`,value:y[k]||''}); if (type==='number') { n.inputMode='decimal'; n.min=0; n.step='any'; } n.oninput=()=>{ y[k]=type==='number'?Math.max(0,+n.value||0):n.value; save(); list(); }; return el('label',{className:'f'},el('span',{textContent:label}),n); }, res=el('div',{className:'stack'});
    const list=()=>{ if (!(y.g>0&&y.s>0)) return res.replaceChildren(el('small',{textContent:t().stHelp})); const fits=MODELS.flatMap(m=>{ for (let z=m.sizes.length-1;z>=0;z--) { const o=m.make(m.sizes[z],m.S,m.R), need=(o.cm2||area(m,m.sizes[z],o.size))*y.s/100*1.1; if (need<=y.g) return [[m,z,need]]; } return []; }).sort((a,b)=>b[2]-a[2]);
      const shown0=res.dataset.all?fits:fits.slice(0,12); res.replaceChildren(el('b',{textContent:fits.length?`${t().stCan} ${t().found(num(fits.length))}`:t().stNone}),...shown0.map(([m,z,need])=>el('button',{style:'text-align:start',textContent:`${m[L]}, ${m.sizes[z][L]}: ${num(need,0)} g${y.p?', '+t().stCost(num(y.p*need/y.g,2)):''}`,onclick:()=>{ (A.models[m.k]||={z,S:m.S,R:m.R,done:[]}).z=z; openModel(m); }})),...(fits.length>shown0.length?[el('button',{textContent:t().all,onclick:()=>{ res.dataset.all=1; list(); }})]:[]),el('small',{textContent:t().stHelp})); };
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
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>smooth(()=>{ if (b.dataset.tab==='models'&&(shown||b.closest('#nav'))) { shown=null; Mf.cat=Mf.pack=''; } showTab(b.dataset.tab); models(); scrollTo(0,0); }));
$('crafts').onclick=e=>{ const c=e.target.dataset.c; if (!c||c===S.craft) return; remember(snap()); S.panel=null; S.craft=c; S.row=0; if (canBuild()) S.g=build(); else if (two()) S.g={...S.g,c:S.g.c.map(v=>+!!v),p:['#C58F79','#fff8f0']}; S.sel=1; session=null; controls(); fit(); texts(); };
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
$('copy').onclick=async()=>{ const n=counts(), s=[S.name||t().title,t().crafts[S.craft],sizeText(),$('how').textContent,'',...(two()?[]:[...S.g.p.map((q,v)=>`${LET(v)} ${q}: ${n[v]}`),'']),...Array.from({length:rowCount()},(_,r)=>`${I18N.rtl?'\u200e':''}${r+1} ${arrow(r)} ${rowText(r)}`)].join('\n'); try { await navigator.clipboard.writeText(s); $('msg').textContent=t().copied; } catch { $('msg').textContent=t().fail; } };
$('png').onclick=async()=>{ try { const c=el('canvas'), z=Math.max(24,24/ratio()), per=Math.max(1,Math.floor((S.g.w*z+1.6*z)/170)); paint(c,z,false,true,two()?0:Math.ceil(S.g.p.length/per)*40+16);
    const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png')); await saveFile('chart.png',blob);
    $('msg').textContent=t().saved; } catch { $('msg').textContent=t().fail; } };

/* ---------- start ---------- */
{ const a=get(KEY); if (a&&(a.lang==='xx'||Object.hasOwn(LANGS,a.lang))&&Array.isArray(a.ids)&&Array.isArray(a.counters)) { for (const k in A) if (k!=='cur'&&k in a&&(typeof a[k]!==typeof A[k]||Array.isArray(a[k])!==Array.isArray(A[k])||a[k]===null)) delete a[k]; A={...A,...a}; if (!SCREENS.includes(A.tab)) A.tab='home'; if (typeof A.name!=='string') A.name=''; if (!/^data:image\/(jpeg|png|webp);/.test(A.avatar)) A.avatar=''; { const n=A.notify; n.on=n.on===true; if (!Array.isArray(n.times)||n.times.length!==3||!n.times.every(v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v))) n.times=['10:00','15:00','20:00']; delete A.all; } A.speed=Object.fromEntries(Object.entries({hook:15,knit:20,punch:40,macrame:2,oya:4}).map(([k,n])=>[k,A.speed[k]>0&&A.speed[k]<=200?+A.speed[k]:n])); for (const k of ['fav','own','stash','recent','learned','kit']) if (!Array.isArray(A[k])) A[k]=[]; } const p=A.cur&&get(PK+A.cur); if (valid(p)) S={...S,...p}; }
if (S.photo) loadPhoto(S.photo).then(c=>photo=c).catch(()=>{});
if (!S.g) S.g=build(); document.querySelectorAll('[data-back]').forEach(b=>{ b.innerHTML=ic('back'); b.onclick=()=>smooth(()=>{ showTab(b.dataset.back); scrollTo(0,0); }); }); document.querySelectorAll('.find').forEach(l=>l.insertAdjacentHTML('beforeend',ic('search')));
queueMicrotask(()=>{ language(); fit(); texts(); window.CRAFTS.shown?.(A.tab); });
const ro=new ResizeObserver(()=>{ if (fitted) fit(); }); ro.observe(view);
const mo=new MutationObserver(redraw); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
if ('serviceWorker' in navigator&&location.hostname==='sefalek.github.io') navigator.serviceWorker.register('sw.js').catch(()=>{});
wake();
// what extra.js (recipes, album, backup, store app) needs from here
window.CRAFTS={rowText:()=>rowText(S.row),chartPage,inkOn:c=>dark(c)?'#fff':'#000',openPattern,A:()=>A,S:()=>S,t:()=>t(),li,Mf,G,star,starClick,smooth,openModel,shown0:v=>v===undefined?shown:(shown=v),openProject,fresh,opened,PAT,gallery,valid,rowsOf:p=>CRAFTS[p.craft].read==='c2c'?p.g.w+p.g.h-1:p.g.h,setTool:k=>{ A.tool=k; tools(); },lang:v=>{ if (v===A.lang) return; const near=v==='tr'||v==='en'; A.lang=v; if (near&&!I18N.on) { language(); texts(); } else { flush(); dead=true; location.reload(); } },pct,loadPhoto,drawThumb,el,twice,save,saveFile,num,get:k=>get(k),KEY,PK,flush,stop:()=>{ clearTimeout(saveT); saveT=0; dead=true; },refresh:()=>{ language(); texts(); look(); },open:showTab,repaint:()=>{ if ($('buy').open) shop(wanted,after); gallery(); }, setOwned:(own,noads)=>{ A.own=own; A.noads=noads; look(); save(); language(); texts(); window.CRAFTS.screen?.(A.tab); },shop,cost};
}
