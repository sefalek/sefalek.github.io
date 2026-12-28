// Ready patterns, drawn in a 100 × 100 box and turned into squares by app.js.
// c('R') picks a colour from INKS; c('K-') marks a detail that stays an open square in filet crochet.
// o = oval, p = polygon, r = rectangle, l = line, M = draw and mirror left/right, Q = repeat around the centre.
const INKS={W:'#ffffff',K:'#2b2430',R:'#d1264f',P:'#f08bb0',O:'#ef7d22',Y:'#f5c022',G:'#2f8f4e',L:'#8fc658',B:'#2f6fc1',S:'#8cc7ec',V:'#7a4bb8',N:'#8a5530',T:'#d9a871',C:'#f3dcb8',A:'#9aa0a8',D:'#1d4b35',E:'#fff4e6'};
const GROUPS={nature:['Doğa ve çiçek','Nature and flowers'],animal:['Hayvanlar','Animals'],food:['Yiyecek','Food'],love:['Sevgi ve bebek','Love and baby'],season:['Kış ve özel gün','Winter and holidays'],sky:['Gökyüzü ve deniz','Sky and sea'],home:['Ev ve eşya','Home and objects'],geo:['Geleneksel ve geometrik','Traditional and geometric']};
const petals=(g,n,d,a,b)=>g.Q(n,()=>g.o(50,50-d,a,b));
const starPts=(n,R,q,x=50,y=50)=>Array.from({length:n*2},(_,i)=>{const s=i%2?q:R,a=i*Math.PI/n-Math.PI/2;return [x+s*Math.cos(a),y+s*Math.sin(a)];}).flat();
const heart=(g,x,y,s)=>{ g.o(x-s*.26,y-s*.17,s*.29,s*.29); g.o(x+s*.26,y-s*.17,s*.29,s*.29); g.p(x-s*.51,y-s*.02,x+s*.51,y-s*.02,x,y+s*.52); g.r(x-s*.3,y-s*.15,s*.6,s*.2); };
const eyes=(g,x,y,s)=>{ g.c('K-'); g.M(()=>g.o(x,y,s,s*1.15)); };
const PATTERNS=[
/* nature */
['daisy','Papatya','Daisy','nature',g=>{ g.c('G'); g.l(5,50,48,50,98); g.o(36,82,13,6,.5); g.o(64,74,13,6,-.5); g.c('P'); for(let i=0;i<8;i++){const a=i*Math.PI/4;g.o(50+21*Math.cos(a),32+21*Math.sin(a),11,7,a);} g.c('Y-'); g.o(50,32,9,9); }],
['tulip','Lale','Tulip','nature',g=>{ g.c('G'); g.l(5,50,50,50,98); g.p(48,96,20,54,24,84); g.p(52,96,80,54,76,84); g.c('R'); g.p(26,8,40,24,50,4,60,24,74,8,76,38,64,56,36,56,24,38); g.c('P-'); g.p(50,20,56,40,50,52,44,40); }],
['rose','Gül','Rose','nature',g=>{ g.c('G'); g.l(5,50,56,50,99); g.o(32,80,17,8,.5); g.o(68,72,17,8,-.5); g.c('R'); g.o(50,34,31,30); g.c('P-'); g.l(4,33,36,36,24,50,17,64,24,66,36,58,47,46,46,41,37,48,30,55,34); }],
['sunflower','Ayçiçeği','Sunflower','nature',g=>{ g.c('G'); g.l(6,50,60,50,99); g.o(31,85,18,8,.4); g.o(69,85,18,8,-.4); g.c('Y'); g.p(...starPts(12,42,27,50,42)); g.c('N-'); g.o(50,42,17,17); g.c('T'); g.o(50,42,7,7); }],
['flower','Altı yapraklı çiçek','Six-petal flower','nature',g=>{ g.c('P'); g.Q(6,()=>g.o(50,20,12.5,19)); g.c('E-'); g.o(50,50,14,14); g.c('Y'); g.o(50,50,8,8); }],
['blossom','Kiraz çiçeği','Cherry blossom','nature',g=>{ g.c('P'); g.Q(5,()=>g.o(50,24,18,22)); g.c('E-'); g.Q(5,()=>g.p(50,0,45,11,55,11)); g.c('R-'); g.Q(5,()=>g.l(3,50,50,50,30)); g.c('Y'); g.o(50,50,8,8); }],
['lavender','Lavanta','Lavender','nature',g=>{ g.c('G'); g.l(3.5,50,98,50,40); g.l(3.5,50,98,24,50); g.l(3.5,50,98,76,50); g.c('V'); for(const [x,y] of [[50,6],[24,20],[76,20]]) for(let k=0;k<4;k++) g.o(x,y+k*9,9-Math.abs(k-1.5)*1.5,4.6); }],
['clover','Dört yapraklı yonca','Four-leaf clover','nature',g=>{ g.c('G'); g.l(5,50,50,58,78,72,96); g.Q(4,()=>heartUp(g,50,27,40)); g.c('L-'); g.Q(4,()=>g.l(2.6,50,44,50,22)); }],
['leaf','Yaprak','Leaf','nature',g=>{ g.c('G'); g.p(50,2,74,24,82,50,72,72,50,88,28,72,18,50,26,24); g.c('L-'); g.l(4,50,16,50,99); g.M(()=>{g.l(3,50,42,68,28);g.l(3,50,58,74,42);g.l(3,50,74,70,60);}); }],
['maple','Akçaağaç yaprağı','Maple leaf','nature',g=>{ g.c('O'); g.l(5,50,70,50,99); g.p(50,2,60,22,74,16,70,40,96,36,86,52,92,58,66,74,68,82,50,78,32,82,34,74,8,58,14,52,4,36,30,40,26,16,40,22); }],
['mushroom','Mantar','Mushroom','nature',g=>{ g.c('C'); g.p(38,50,62,50,68,94,32,94); g.c('R'); g.o(50,40,44,34); g.c('E-'); g.r(0,54,100,24); g.c('C'); g.p(38,54,62,54,68,94,32,94); g.c('W-'); g.o(32,32,8,7); g.o(56,20,7,6); g.o(70,40,8,7); g.o(48,43,5,5); }],
['cactus','Kaktüs','Cactus','nature',g=>{ g.c('G'); g.l(20,50,14,50,70); g.l(10,50,50,24,50,24,30); g.l(10,50,42,76,42,76,20); g.c('L-'); g.l(2.6,46,14,46,66); g.l(2.6,54,14,54,66); g.c('O'); g.p(28,70,72,70,66,98,34,98); g.r(25,68,50,8); g.c('P'); g.o(50,5,7,5); }],
['pine','Çam ağacı','Pine tree','nature',g=>{ g.c('G'); g.p(50,0,76,32,24,32); g.p(50,18,86,58,14,58); g.p(50,38,98,84,2,84); g.c('N'); g.r(43,84,14,15); }],
['tree','Ağaç','Tree','nature',g=>{ g.c('N'); g.p(44,50,56,50,62,98,38,98); g.c('G'); g.o(50,30,30,28); g.o(26,42,22,18); g.o(74,42,22,18); g.c('R-'); for(const [x,y] of [[34,26],[56,16],[66,36],[44,42],[22,44],[80,46]]) g.o(x,y,4,4); }],
['palm','Palmiye','Palm tree','nature',g=>{ g.c('N'); g.l(8,44,98,48,66,54,36); g.c('G'); g.l(9,54,34,36,22,14,30,8,42); g.l(9,54,34,72,22,92,30,96,44); g.l(9,54,34,46,12,28,6); g.l(9,54,34,64,12,80,8); g.l(8,54,34,34,46,28,60); g.l(8,54,34,74,46,80,60); g.c('Y'); g.r(14,93,72,6); }],
/* animals */
['cat','Kedi','Cat','animal',g=>{ g.c('O'); g.o(50,60,40,36); g.M(()=>g.p(12,50,14,4,44,28)); g.c('P-'); g.M(()=>g.p(19,34,20,16,32,27)); eyes(g,34,54,6); g.c('K-'); g.p(43,68,57,68,50,76); }],
['catsit','Oturan kedi','Sitting cat','animal',g=>{ g.c('K'); g.o(44,72,25,27); g.o(44,30,20,18); g.p(25,28,26,4,42,16); g.p(63,28,62,4,46,16); g.l(8,62,92,82,88,88,66,80,54); g.c('Y-'); g.o(37,29,3.8,4.2); g.o(52,29,3.8,4.2); g.c('R-'); g.r(30,46,28,4.5); }],
['dog','Köpek','Dog','animal',g=>{ g.c('T'); g.o(50,50,33,38); g.c('N'); g.M(()=>g.o(15,46,13,28,.15)); g.c('W-'); g.o(50,70,19,16); eyes(g,36,42,5.5); g.c('K'); g.o(50,62,8,5.5); g.c('R'); g.r(45,76,10,13); }],
['rabbit','Tavşan','Rabbit','animal',g=>{ g.c('A'); g.o(50,66,34,31); g.M(()=>g.o(35,24,11,25,-.08)); g.c('P-'); g.M(()=>g.o(35,25,5,17,-.08)); eyes(g,36,60,5); g.c('P-'); g.o(50,71,6,4.5); g.c('W'); g.r(45,79,10,9); }],
['bear','Ayı','Bear','animal',g=>{ g.c('N'); g.M(()=>g.o(19,22,15,15)); g.o(50,54,42,41); g.c('T-'); g.M(()=>g.o(19,22,7,7)); g.o(50,70,20,16); eyes(g,32,46,5.5); g.c('K'); g.o(50,63,8,5.5); }],
['panda','Panda','Panda','animal',g=>{ g.c('K'); g.M(()=>g.o(18,20,15,15)); g.c('A'); g.o(50,54,43,42); g.c('W'); g.o(50,54,39,38); g.c('K-'); g.M(()=>g.o(32,48,11,13,.4)); g.c('W'); g.M(()=>g.o(33,48,4,4)); g.c('K-'); g.o(50,68,8,5.5); }],
['fox','Tilki','Fox','animal',g=>{ g.c('O'); g.p(6,4,36,24,64,24,94,4,92,54,50,97,8,54); g.c('W-'); g.M(()=>g.p(10,52,34,60,48,90)); g.c('K-'); g.M(()=>{g.p(13,14,27,24,15,34);g.o(31,48,5,5);}); g.c('K'); g.o(50,88,8,7); }],
['owl','Baykuş','Owl','animal',g=>{ g.c('N'); g.o(50,56,35,42); g.M(()=>g.p(18,38,17,4,46,20)); g.c('T-'); g.o(50,74,20,20); g.c('W-'); g.M(()=>g.o(34,40,14.5,14.5)); g.c('K'); g.M(()=>g.o(35,40,6,6)); g.c('O'); g.p(43,51,57,51,50,63); }],
['bird','Kuş','Bird','animal',g=>{ g.c('B'); g.o(46,48,30,26); g.o(70,28,17,16); g.p(26,42,0,26,6,58); g.c('S-'); g.p(28,42,60,46,38,66); g.c('K-'); g.o(74,25,3.6,3.6); g.c('O'); g.p(85,24,99,30,85,35); g.l(4,42,72,42,94); g.l(4,54,72,54,94); }],
['duck','Ördek','Duck','animal',g=>{ g.c('Y'); g.o(44,68,40,24); g.o(64,28,20,20); g.r(54,38,22,20); g.p(8,62,2,40,26,54); g.c('O'); g.p(82,24,100,32,82,38); g.c('K-'); g.o(68,24,4,4); g.c('O-'); g.l(4,28,66,44,76,58,66); }],
['chick','Civciv','Chick','animal',g=>{ g.c('O'); g.l(5,38,84,38,99); g.l(5,62,84,62,99); g.c('Y'); g.o(50,50,38,38); g.p(44,16,50,0,56,16); eyes(g,36,42,5); g.c('O-'); g.p(41,52,59,52,50,64); }],
['fish','Balık','Fish','animal',g=>{ g.c('O'); g.o(42,50,38,27); g.p(70,50,99,22,99,78); g.p(34,28,56,8,60,30); g.p(38,72,56,92,60,70); g.c('W-'); g.r(36,26,6,48); g.r(56,29,6,42); g.o(20,44,6.5,6.5); g.c('K'); g.o(20,44,3,3); }],
['whale','Balina','Whale','animal',g=>{ g.c('B'); g.o(42,64,40,29); g.p(68,66,82,34,92,36,90,72,64,88); g.p(84,40,66,20,82,20,88,28,94,18,100,28); g.c('S-'); g.o(38,84,26,8); g.c('W-'); g.o(20,60,4.2,4.2); g.c('S'); g.l(5,40,32,40,18,28,8); g.l(5,40,18,52,8); }],
['turtle','Kaplumbağa','Turtle','animal',g=>{ g.c('L'); g.o(88,50,12,11); g.o(22,76,10,14); g.o(64,76,10,14); g.p(10,60,0,72,18,70); g.c('G'); g.o(44,54,38,30); g.r(6,54,76,14); g.c('L-'); g.l(4,30,32,30,66); g.l(4,56,30,56,66); g.l(4,8,50,80,50); g.c('K-'); g.o(91,47,3.2,3.2); }],
['butterfly','Kelebek','Butterfly','animal',g=>{ g.c('V'); g.M(()=>{g.o(26,32,25,22,.5);g.o(31,71,18,20,-.4);}); g.c('Y-'); g.M(()=>{g.o(25,32,9,8);g.o(32,71,6,7);}); g.c('E-'); g.r(44,10,12,80); g.c('K'); g.o(50,52,4,36); g.M(()=>g.l(3,50,20,38,4)); }],
['bee','Arı','Bee','animal',g=>{ g.c('S'); g.o(38,24,15,21,-.35); g.o(62,22,15,21,.35); g.c('Y'); g.o(48,60,37,25); g.c('K-'); g.r(34,36,8,48); g.r(52,36,8,48); g.r(69,42,7,34); g.c('K'); g.p(84,54,99,60,84,66); g.c('K-'); g.o(20,54,3.6,3.6); }],
['ladybug','Uğur böceği','Ladybug','animal',g=>{ g.c('K'); g.o(50,20,20,16); g.M(()=>g.l(4,42,10,30,0)); g.c('R'); g.o(50,58,40,39); g.c('K-'); g.r(47,20,6,78); g.M(()=>{g.o(30,44,7,7);g.o(26,66,7,7);g.o(38,82,6,6);}); }],
['snail','Salyangoz','Snail','animal',g=>{ g.c('T'); g.r(8,80,80,14); g.o(86,72,11,22); g.l(4,84,54,78,38); g.l(4,90,54,98,38); g.c('N'); g.o(42,50,34,33); g.c('C-'); g.l(5,42,24,62,34,62,58,44,70,26,58,28,42,42,36,50,46,43,55); }],
['elephant','Fil','Elephant','animal',g=>{ g.c('A'); g.o(56,48,35,28); g.r(30,58,14,38); g.r(70,58,14,38); g.o(24,38,20,20); g.l(12,12,44,10,68,10,88); g.l(4,90,46,97,66); g.c('P-'); g.o(38,38,10,15); g.c('K-'); g.o(18,32,3.4,3.4); }],
['penguin','Penguen','Penguin','animal',g=>{ g.c('K'); g.o(50,52,31,43); g.M(()=>g.o(18,56,7,22,.35)); g.c('W-'); g.o(50,64,20,28); g.M(()=>g.o(40,32,9.5,10)); g.c('K'); g.M(()=>g.o(41,32,3.6,3.6)); g.c('O'); g.p(42,40,58,40,50,50); g.M(()=>g.o(37,95,11,4.5)); }],
['frog','Kurbağa','Frog','animal',g=>{ g.c('G'); g.o(50,60,45,34); g.M(()=>g.o(24,24,18,18)); g.c('W-'); g.M(()=>g.o(24,24,10.5,10.5)); g.c('K'); g.M(()=>g.o(24,24,4.5,4.5)); g.c('D-'); g.l(4.5,22,64,34,74,50,78,66,74,78,64); }],
/* food */
['strawberry','Çilek','Strawberry','food',g=>{ g.c('R'); g.p(12,30,30,20,70,20,88,30,80,60,50,98,20,60); g.c('G'); g.p(50,4,58,16,82,12,70,26,74,38,50,28,26,38,30,26,18,12,42,16); g.c('Y-'); for(const [x,y] of [[30,48],[50,44],[70,48],[40,62],[60,62],[50,78]]) g.o(x,y,3,4); }],
['cherry','Kiraz','Cherries','food',g=>{ g.c('G'); g.l(4,30,68,42,36,60,8); g.l(4,72,72,66,40,60,8); g.o(78,14,18,8,.3); g.c('R'); g.o(28,76,20,20); g.o(72,78,20,20); g.c('W-'); g.o(21,69,5,5); g.o(65,71,5,5); }],
['apple','Elma','Apple','food',g=>{ g.c('N'); g.l(5,50,30,54,8); g.c('G'); g.o(70,14,15,7,-.4); g.c('R'); g.o(35,58,27,34); g.o(65,58,27,34); g.r(40,34,20,58); g.c('E-'); g.p(42,20,58,20,50,34); g.c('N'); g.l(5,50,32,54,8); g.c('W-'); g.o(24,48,5,10,.3); }],
['pear','Armut','Pear','food',g=>{ g.c('N'); g.l(5,50,22,55,3); g.c('L'); g.o(50,66,33,31); g.o(50,34,19,20); g.p(32,38,68,38,80,58,20,58); g.c('G'); g.o(70,10,14,6,-.3); g.c('E-'); g.o(34,64,5,11,.2); }],
['melon','Karpuz','Watermelon','food',g=>{ g.c('G'); g.p(2,26,98,26,92,56,74,80,50,90,26,80,8,56); g.c('E-'); g.p(8,26,92,26,86,53,70,74,50,83,30,74,14,53); g.c('R'); g.p(14,26,86,26,81,50,67,68,50,76,33,68,19,50); g.c('K-'); for(const [x,y] of [[34,38],[50,38],[66,38],[42,53],[58,53],[50,66]]) g.o(x,y,2.8,4); }],
['pineapple','Ananas','Pineapple','food',g=>{ g.c('Y'); g.o(50,66,27,33); g.c('N-'); for(let i=-3;i<4;i++){g.l(2.6,50+i*17-34,100,50+i*17+34,32);g.l(2.6,50+i*17+34,100,50+i*17-34,32);} g.cut((x,y)=>((x-50)/27)**2+((y-66)/33)**2>1); g.c('G'); g.p(50,0,58,18,76,8,66,30,74,38,26,38,34,30,24,8,42,18); }],
['avocado','Avokado','Avocado','food',g=>{ g.c('D'); g.o(50,64,35,34); g.o(50,34,22,30); g.p(29,34,71,34,84,58,16,58); g.c('L-'); g.o(50,64,27,26); g.o(50,36,14.5,22); g.p(36,38,64,38,75,58,25,58); g.c('N'); g.o(50,66,14.5,14.5); }],
['carrot','Havuç','Carrot','food',g=>{ g.c('G'); g.l(7,50,30,50,2); g.l(7,48,30,32,6); g.l(7,52,30,68,6); g.c('O'); g.p(28,32,38,25,62,25,72,32,66,56,50,99,34,56); g.c('N-'); g.l(3,32,44,48,44); g.l(3,68,56,54,56); g.l(3,40,68,50,68); }],
['icecream','Dondurma','Ice cream','food',g=>{ g.c('T'); g.p(26,52,74,52,50,99); g.c('N-'); g.l(2.6,36,54,56,84); g.l(2.6,64,54,44,84); g.l(2.6,50,54,62,74); g.l(2.6,50,54,38,74); g.c('P'); g.o(34,42,18,16); g.o(66,42,18,16); g.c('C'); g.o(50,24,20,19); g.c('R'); g.o(50,6,6,6); }],
['cupcake','Küçük kek','Cupcake','food',g=>{ g.c('B'); g.p(18,58,82,58,72,97,28,97); g.c('S-'); for(const [a,b] of [[34,38],[50,50],[66,62]]) g.l(4,a,60,b,95); g.c('P'); g.o(50,48,40,14); g.o(50,33,30,13); g.o(50,20,19,11); g.c('R'); g.o(50,8,7.5,7.5); g.c('W-'); for(const [x,y] of [[30,46],[48,34],[66,48],[58,20],[40,52]]) g.o(x,y,3,3); }],
['coffee','Kahve fincanı','Coffee cup','food',g=>{ g.c('A'); g.M2(()=>g.l(4.5,34,30,30,22,38,14,34,4)); g.c('N'); g.p(12,40,76,40,70,78,58,86,30,86,18,78); g.l(7,74,48,92,48,92,66,72,70); g.r(6,90,76,7); g.c('R-'); heart(g,44,62,26); }],
/* love, baby */
['heart','Kalp','Heart','love',g=>{ g.c('R'); g.H(); }],
['heartring','Çerçeve kalp','Heart outline','love',g=>{ g.c('R'); g.H(); g.c('E-'); g.H(.74,-1); g.c('P'); g.H(.46,-2); }],
['hearts','İki kalp','Two hearts','love',g=>{ g.c('R'); heart(g,34,36,62); g.c('E-'); heart(g,68,66,66); g.c('P'); heart(g,68,66,52); }],
['heartarrow','Oklu kalp','Heart and arrow','love',g=>{ g.c('R'); heart(g,50,50,84); g.c('E-'); g.l(11,2,84,98,16); g.c('K'); g.l(5,8,80,90,22); g.p(99,14,80,16,92,32); g.p(2,72,14,76,20,90,6,92); }],
['teddy','Oyuncak ayı','Teddy bear','love',g=>{ g.c('T'); g.M(()=>{g.o(30,12,9,9);g.o(20,58,9,16,.6);g.o(32,88,13,11);}); g.o(50,28,26,24); g.o(50,68,25,26); g.c('C-'); g.o(50,70,14,16); g.o(50,36,10,8); g.c('K-'); g.M(()=>g.o(40,24,3.6,3.6)); g.c('K'); g.o(50,33,4,3); g.c('R'); g.p(50,51,36,45,36,57); g.p(50,51,64,45,64,57); }],
['pram','Bebek arabası','Baby carriage','love',g=>{ g.c('B'); g.p(10,44,80,44,74,66,62,74,28,74,16,66); g.w(46,42,36,Math.PI,Math.PI*1.5); g.c('S'); g.w(46,42,36,Math.PI*1.5,Math.PI*2); g.c('N'); g.l(5,78,46,96,28); g.c('K'); g.o(28,86,12,12); g.o(64,86,12,12); g.c('E-'); g.o(28,86,5,5); g.o(64,86,5,5); }],
['feet','Bebek ayakları','Baby feet','love',g=>{ g.c('P'); g.M(()=>{ g.o(27,64,16,28,.05); g.o(25,42,19,17); g.o(41,18,7.5,8.5); g.o(29,14,5.5,6.5); g.o(19,17,5,6); g.o(10,23,4.5,5.5); }); }],
/* winter and holidays */
['snowflake','Kar tanesi','Snowflake','season',g=>{ g.c('B'); g.Q(6,()=>{g.l(5,50,50,50,3);g.l(4.5,50,20,38,8);g.l(4.5,50,20,62,8);g.l(4.5,50,34,41,25);g.l(4.5,50,34,59,25);}); }],
['snowman','Kardan adam','Snowman','season',g=>{ g.c('S'); g.o(50,74,29,25); g.o(50,38,20,19); g.c('K'); g.r(34,4,32,18); g.r(26,19,48,6); g.c('K-'); g.M(()=>g.o(42,34,3,3)); g.o(50,66,3,3); g.o(50,80,3,3); g.c('O-'); g.p(50,38,68,43,50,46); g.c('R'); g.r(33,51,34,7); g.r(58,52,8,20); }],
['star','Yıldız','Star','season',g=>{ g.c('Y'); g.p(...starPts(5,50,21,50,53)); }],
['xmas','Süslü çam','Decorated tree','season',g=>{ g.c('G'); g.p(50,8,74,36,26,36); g.p(50,24,84,60,16,60); g.p(50,42,95,86,5,86); g.c('N'); g.r(43,86,14,13); g.c('Y'); g.p(...starPts(5,13,6,50,10)); g.c('R-'); for(const [x,y] of [[42,34],[60,46],[34,54],[52,62],[72,74],[28,76],[50,79]]) g.o(x,y,4,4); }],
['gift','Hediye','Gift','season',g=>{ g.c('R'); g.r(10,46,80,52); g.r(4,30,92,18); g.c('Y-'); g.r(42,30,16,68); g.c('Y'); g.M(()=>{g.l(7,50,28,34,8,20,14,26,26,50,28);}); }],
['bell','Çan','Bell','season',g=>{ g.c('Y'); g.o(50,34,25,28); g.p(25,34,75,34,80,66,94,80,6,80,20,66); g.o(50,6,6,6); g.c('N'); g.o(50,89,9,9); g.c('N-'); g.r(18,64,64,5); }],
['cane','Şeker baston','Candy cane','season',g=>{ g.c('R'); g.l(17,36,92,36,34,42,18,56,12,70,20,74,36); g.c('W-'); for(const y of [82,62,42]) g.p(26,y+5,46,y-7,46,y+2,26,y+14); g.p(40,4,52,2,58,20,48,24); g.p(64,26,82,20,84,30,66,34); }],
['stocking','Yılbaşı çorabı','Stocking','season',g=>{ g.c('R'); g.p(28,20,64,20,64,60,90,72,96,86,86,97,54,97,32,82); g.c('A'); g.r(22,4,48,18); g.c('G-'); g.p(78,68,96,80,92,94,76,96); g.c('Y-'); g.r(31,34,33,6); g.r(32,48,32,6); }],
/* sky and sea */
['sun','Güneş','Sun','sky',g=>{ g.c('O'); g.Q(8,()=>g.p(50,0,42,20,58,20)); g.c('Y'); g.o(50,50,27,27); g.c('N-'); g.M(()=>g.o(40,45,3.6,4)); g.l(4,38,57,50,63,62,57); }],
['moon','Ay ve yıldız','Moon and star','sky',g=>{ g.c('Y'); g.o(44,50,42,46); g.c('E-'); g.o(62,44,37,40); g.c('B'); g.p(...starPts(5,17,7,70,42)); }],
['rainbow','Gökkuşağı','Rainbow','sky',g=>{ ['R','O-','Y','G-','B'].forEach((k,i)=>{g.c(k);g.w(50,76,48-i*8,Math.PI,Math.PI*2);}); g.c('E-'); g.w(50,76,8,Math.PI,Math.PI*2); g.c('S'); g.M(()=>{g.o(16,80,15,10);g.o(26,74,11,10);}); }],
['cloud','Yağmur bulutu','Rain cloud','sky',g=>{ g.c('S'); g.o(28,42,24,20); g.o(54,30,26,25); g.o(76,44,20,18); g.r(28,42,48,20); g.c('B'); for(const [x,y] of [[24,74],[42,84],[60,74],[78,84]]) g.l(6,x,y,x-5,y+12); }],
['boat','Yelkenli','Sailboat','sky',g=>{ g.c('N'); g.r(47,4,6,66); g.p(8,68,92,68,78,88,22,88); g.c('R'); g.p(56,8,56,62,90,62); g.c('A'); g.p(44,18,44,62,14,62); g.c('B'); g.r(0,91,100,8); }],
['anchor','Çapa','Anchor','sky',g=>{ g.c('B'); g.o(50,13,13,13); g.c('E-'); g.o(50,13,6,6); g.c('B'); g.r(45,24,10,70); g.r(26,34,48,9); g.M(()=>{g.l(9,50,92,28,86,14,66);g.p(2,68,14,50,26,68);}); }],
/* home */
['house','Ev','House','home',g=>{ g.c('C'); g.r(16,46,68,52); g.c('N'); g.r(68,12,11,28); g.c('R'); g.p(50,4,98,50,2,50); g.c('N-'); g.r(42,66,16,32); g.c('S-'); g.r(22,58,14,14); g.r(64,58,14,14); }],
['balloon','Sıcak hava balonu','Hot air balloon','home',g=>{ g.c('R'); g.o(50,36,36,35); g.p(18,50,82,50,60,76,40,76); g.c('Y-'); g.o(50,36,12,35); g.p(39,50,61,50,54,76,46,76); g.c('N'); g.l(3,40,74,43,86); g.l(3,60,74,57,86); g.r(40,84,20,14); }],
['yarn','Yumak ve şiş','Yarn and needles','home',g=>{ g.c('N'); g.l(5,10,6,62,72); g.l(5,90,6,38,72); g.o(10,6,6,6); g.o(90,6,6,6); g.c('V'); g.o(50,64,35,33); g.c('P-'); g.l(4,24,48,44,62,48,92); g.l(4,38,38,60,56,66,86); g.l(4,56,34,76,50,80,66); }],
/* traditional and geometric */
['star8','Sekiz köşeli yıldız','Eight-point star','geo',g=>{ g.c('R'); g.Q(4,()=>g.M(()=>g.p(50,50,50,28,28,6,28,28))); g.c('Y-'); g.p(50,40,60,50,50,60,40,50); }],
['nordic','İskandinav gülü','Nordic rose','geo',g=>{ g.c('B'); g.Q(8,()=>g.p(50,48,40,26,50,4,60,26)); g.c('E-'); g.Q(4,()=>g.o(50,24,3.5,8)); g.c('R'); g.Q(4,()=>g.p(4,4,20,4,4,20)); }],
['kilim','Kilim göbeği','Kilim diamond','geo',g=>{ const d=(k,s)=>{g.c(k);g.p(50,50-s,50+s,50,50,50+s,50-s,50);}; d('R',50); d('E-',40); d('B',32); d('Y-',20); d('R',12); g.c('G'); g.Q(4,()=>{g.p(0,0,24,0,0,24);}); }],
['zigzag','Zikzak','Zigzag','geo',g=>{ ['R','Y-','B','G-','O','V-'].forEach((k,i)=>{g.c(k);const y=i*20-4;const q=[];for(let x=0;x<=100;x+=12.5)q.push(x,y+((x/12.5)%2?12:0));g.l(8,...q);}); }],
['argyle','Baklava deseni','Argyle','geo',g=>{ const d=(x,y)=>g.p(x,y-25,x+25,y,x,y+25,x-25,y); g.c('G'); d(25,25);d(75,25);d(25,75);d(75,75); g.c('R'); d(50,50);d(0,50);d(100,50);d(50,0);d(50,100);d(0,0);d(100,0);d(0,100);d(100,100); g.c('C-'); for(const k of [-50,0,50]){g.l(2.4,k,0,k+100,100);g.l(2.4,100-k,0,-k,100);} }],
['greek','Yunan anahtarı','Greek key','geo',g=>{ g.c('B'); g.r(0,4,100,8); g.r(0,88,100,8); for(const x of [2,52]) g.l(7,x+3,78,x+3,24,x+39,24,x+39,62,x+17,62,x+17,44,x+27,44); g.r(0,74,100,7); }],
['mandala','Mandala','Mandala','geo',g=>{ g.c('V'); g.Q(12,()=>g.o(50,10,7,10)); g.c('P-'); g.o(50,50,33,33); g.c('R'); g.Q(8,()=>g.o(50,30,7,12)); g.c('Y-'); g.o(50,50,14,14); g.c('V'); g.o(50,50,7,7); }],
['carnation','Çini karanfil','Tile carnation','geo',g=>{ g.c('G'); g.l(5,50,56,50,98); g.M(()=>g.l(6,50,92,30,84,18,62)); g.c('R'); g.p(50,60,8,30,16,12,26,20,32,4,42,14,50,0,58,14,68,4,74,20,84,12,92,30); g.c('E-'); g.l(3,50,52,50,20); g.M(()=>g.l(3,48,52,28,24)); g.c('B'); g.p(38,50,62,50,56,66,44,66); }]
];
function heartUp(g,x,y,s){ g.o(x-s*.24,y-s*.17,s*.27,s*.27); g.o(x+s*.24,y-s*.17,s*.27,s*.27); g.p(x-s*.48,y-s*.04,x+s*.48,y-s*.04,x,y+s*.55); g.r(x-s*.26,y-s*.15,s*.52,s*.2); }
// Draws a pattern on a canvas context scaled to 100 × 100. Returns the inks used, in order, and which stay open in filet.
function drawPattern(x,key,bg='#fff4e6'){
  const e=PATTERNS.find(q=>q[0]===key)||PATTERNS.find(q=>q[0]==='heart'), used=[], open=[]; let k;
  const g={ c(s){ k=INKS[s[0]]; x.fillStyle=x.strokeStyle=k; const o=s.length>1; if(o&&s[0]==='E') k=x.fillStyle=x.strokeStyle=bg; const t=k+(o?'-':''); if(k!==bg&&!used.includes(t)) {used.push(t);} },
    o(a,b,c,d,r=0){ x.beginPath(); x.ellipse(a,b,c,d,r,0,7); x.fill(); }, p(...a){ x.beginPath(); for(let i=0;i<a.length;i+=2) x.lineTo(a[i],a[i+1]); x.closePath(); x.fill(); }, r(a,b,c,d){ x.fillRect(a,b,c,d); },
    l(w,...a){ x.lineWidth=w; x.lineJoin=x.lineCap='round'; x.beginPath(); for(let i=0;i<a.length;i+=2) x.lineTo(a[i],a[i+1]); x.stroke(); }, w(a,b,r,s,t){ x.beginPath(); x.moveTo(a,b); x.arc(a,b,r,s,t); x.fill(); },
    M(f){ f(); x.save(); x.translate(100,0); x.scale(-1,1); f(); x.restore(); }, M2(f){ f(); x.save(); x.translate(20,0); f(); x.restore(); }, Q(n,f){ for(let i=0;i<n;i++){ x.save(); x.translate(50,50); x.rotate(i*2*Math.PI/n); x.translate(-50,-50); f(); x.restore(); } },
    H(s=1,dy=0){ x.save(); x.translate(50,50+dy); x.scale(s,s); x.translate(-50,-50); x.beginPath(); x.moveTo(50,96); x.bezierCurveTo(-22,48,8,-12,50,24); x.bezierCurveTo(92,-12,122,48,50,96); x.fill(); x.restore(); },
    cut(f){ x.fillStyle=bg; for(let a=0;a<100;a+=.5) for(let b=0;b<100;b+=.5) if(f(a,b)) x.fillRect(a,b,.55,.55); } };
  x.fillStyle=bg; x.fillRect(0,0,100,100); x.save(); x.beginPath(); x.rect(0,0,100,100); x.clip(); e[4](g); x.restore();
  return used;
}
if (typeof module!=='undefined') module.exports={PATTERNS,GROUPS,INKS};
