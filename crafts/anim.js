// Moving drawings for the stitch dictionary. A stitch is a list of real hand moves; the number of loops on the hook or
// needle is counted from the moves, and check-anim.cjs compares it with the dictionary text.
// Crochet moves: yo = wrap the yarn, in = into stitch x, up = pull up a loop, thru = wrap and pull through n loops, sl = pull through stitch and loop,
//   ch = wrap and pull through 1, post = finished stitch [x at the foot, x at the top, height, slanted bars]
// Knitting moves: ins = right needle into n stitches, knit = wrap, pull through, drop n (0 = keep), put = new loop on the right needle, over = lift the first over the second
const DC=(x,t=x)=>[['yo'],['in',x],['up'],['thru',2],['thru',2],['post',x,t,44,1]], SC=(x,t=x)=>[['in',x],['up'],['thru',2],['post',x,t,20,0]];
const ANIM={
 'Chain (ch)':{hook:[[['wrap']],[['pull',1],['link'],['ch'],['link'],['ch'],['link']]],air:1},
 'Slip stitch (sl st)':{hook:[[['in',3],['wrap']],[['sl'],['dot',3]]]},
 'Single crochet (sc)':{hook:[[['in',3],['up']],[['thru',2],['post',3,3,20,0]]]},
 'Half double crochet (hdc)':{hook:[[['yo'],['in',3],['up']],[['thru',3],['post',3,3,30,0]]]},
 'Double crochet (dc)':{hook:[[['yo'],['in',3],['up']],[['thru',2]],[['thru',2],['post',3,3,44,1]]]},
 'Treble crochet (tr)':{hook:[[['yo'],['yo'],['in',3],['up']],[['thru',2],['thru',2],['thru',2],['post',3,3,56,2]]]},
 'Increase (inc)':{hook:[[...SC(3,3.4),...SC(3,2.6)],[['mark',3]]]},
 'Decrease (sc2tog, dec)':{hook:[[['in',4],['up'],['in',3],['up']],[['thru',3],['post',4,3.5,20,0],['post',3,3.5,20,0]]]},
 'Back loop only (blo)':{scene:'vee'},
 'Turning chain':{hook:[[['ch'],['link',1],['ch'],['link',1],['ch'],['link',1]],[['flip']]]},
 'Shell':{hook:[[4,3.5,3,2.5,2].flatMap(t=>DC(3,t)),[['mark',1.5],['mark',4.5]]]},
 'Picot':{hook:[[['ch'],['link'],['ch'],['link'],['ch'],['link']],[['in',3],['sl'],['bump',3]]]},
 'Corner to corner block':{hook:[[1,2,3,4,5,6].flatMap(()=>[['ch'],['link']]),[...DC(4),...DC(5),...DC(6)]],air:1},
 'Knit (k)':{knit:[[['ins',1]],[['knit',1]]]},
 'Purl (p)':{knit:[[['ins',1]],[['knit',1]]],purl:1},
 'Yarn over (yo)':{knit:[[['put',1]],[['ins',1],['knit',1]]]},
 'Knit 2 together (k2tog)':{knit:[[['ins',2]],[['knit',2]]]},
 'Knit front and back (kfb)':{knit:[[['ins',1],['knit',0]],[['ins',1],['knit',1]]]},
 'Cast on':{knit:[[['put']],[['hand']],[['put'],['put'],['put']]],bare:1},
 'Bind off':{knit:[[['ins',1],['knit',1],['ins',1],['knit',1]],[['over']],[['ins',1],['knit',1],['over']]],bare:2},
 'Slip knot':{scene:'slip'}, 'Joining squares':{scene:'join'}, 'Magic ring':{scene:'ring'}, 'Garter stitch':{scene:'garter'}, 'Stockinette':{scene:'stocking'}, 'Swatch (gauge)':{scene:'swatch'}, 'Changing colour':{hook:[[['in',3],['up']],[['thru',2,1],['post',3,3,20,0]]]}, 'Weaving in ends':{scene:'weave'}, 'Blocking':{scene:'block'}, 'Cross stitch':{scene:'cross'}
};
const animKey=en=>Object.keys(ANIM).find(k=>en===k||en.startsWith(k+' ·'));
// Every move becomes one or two pictures. The result is a list of {step, ...state}.
function animFrames(a) {
  const out=[], add=(step,s)=>out.push({step,...s});
  if (a.hook) { let n=1, at=null, posts=[], links=[], marks=[], flip=0, colour=0, dot=null, bump=null; const now=(o={})=>({n,at,posts:[...posts],links:[...links],marks:[...marks],flip,colour,dot,bump,wrap:0,...o});
    add(0,now()); a.hook.forEach((moves,step)=>moves.forEach(([m,...v])=>{
      if (m==='yo') { add(step,now({wrap:1})); n++; add(step,now()); } else if (m==='in') { at=v[0]; add(step,now()); } else if (m==='wrap') add(step,now({wrap:1}));
      else if (m==='up') { add(step,now({wrap:1})); n++; at=null; add(step,now()); } else if (m==='pull') { n=n-v[0]+1; add(step,now()); } else if (m==='ch') { add(step,now({wrap:1})); add(step,now()); }
      else if (m==='thru') { if (v[1]) colour=1; add(step,now({wrap:1})); n=n-v[0]+1; add(step,now()); } else if (m==='sl') { add(step,now({wrap:1})); at=null; add(step,now()); }
      else { if (m==='post') posts.push(v); if (m==='link') links.push(v[0]||0); if (m==='mark') marks.push(v[0]); if (m==='flip') flip=1; if (m==='dot') dot=v[0]; if (m==='bump') bump=v[0]; const l=out[out.length-1]; if (m==='flip'||m==='mark') add(step,now()); else Object.assign(l,now()); }
    })); return out; }
  if (a.knit) { let L=a.bare===1?0:4, R=a.bare?0:2, ins=0, hand=0, yo=[]; const now=(o={})=>({L,R,ins,hand,yo:[...yo],wrap:0,lift:0,...o});
    add(0,now()); a.knit.forEach((moves,step)=>moves.forEach(([m,v])=>{
      if (m==='ins') { ins=v; add(step,now()); } else if (m==='knit') { add(step,now({wrap:1})); L-=v; R++; ins=0; add(step,now()); }
      else if (m==='put') { if (v) { add(step,now({wrap:1})); yo.push(R); } R++; add(step,now()); } else if (m==='hand') { hand=1; add(step,now()); } else if (m==='over') { add(step,now({lift:1})); R--; add(step,now()); } }));
    return out; }
  const len={slip:[2,2,2],join:[1,3,2],vee:[2,2],ring:[2,3,3],garter:[5],stocking:[5,2],swatch:[2,3,1],weave:[1,4],block:[2,2],cross:[2,3]}[a.scene]; let f=0; len.forEach((c,step)=>{ for (let i=0;i<c;i++) add(step,{f:f++}); }); return out;
}
function animDraw(a,s) {
  const Y='#C58F79', Y2='#7c8f74', base='#c9b9ad', H='#8C8178', loop=(x,y,c,h=24)=>`<path d="M${x-4} ${y+h/2}C${x-9} ${y-h*.7} ${x+9} ${y-h*.7} ${x+4} ${y+h/2}" fill="none" stroke="${c}" stroke-width="4.5"/>`;
  if (a.hook) { const X=i=>16+i*24, low=s.at!==null&&s.at!==undefined, hx=low?X(s.at)-8:62, hy=low?86:26, c=s.colour?Y2:Y, chain=!!s.links.length&&!s.posts.length;
    const V=i=>`<path d="M${X(i)-10} 88q10 12 10 4 0 8 10-4" fill="none" stroke="${s.marks.includes(i)||s.marks.some(m=>Math.abs(m-i)<.6)?'#443C36':base}" stroke-width="5"/>`;
    const post=([x,t,h,b],i)=>{ const x1=X(x),x2=X(t),y2=88-h, sl=Array.from({length:b},(_,q)=>{ const k=.4+q*.22,px=x1+(x2-x1)*k,py=88-h*k; return `M${px-7} ${py+4}l14-8`; }).join(''); return `<path d="M${x1} 90L${x2} ${y2}M${x2-9} ${y2}h18${sl}" fill="none" stroke="${Y}" stroke-width="5"/>`; };
    const links=s.links.map((up,i)=>up?`<ellipse cx="${X(6)}" cy="${80-i*13}" rx="5" ry="8" fill="none" stroke="${Y}" stroke-width="4"/>`:`<ellipse cx="${a.air?X(6-i):X(6)-i*18-4}" cy="${a.air?90:70}" rx="${a.air?13:10}" ry="5.5" fill="none" stroke="${Y}" stroke-width="4"/>`).join('');
    const fabric=`${a.air?'':`<path d="M4 98h184v24H4z" fill="${base}" fill-opacity=".35"/>${[0,1,2,3,4,5,6,7].map(V).join('')}`}${s.posts.map(post).join('')}${links}${s.dot?`<circle cx="${X(s.dot)}" cy="86" r="6" fill="${Y}"/>`:''}${s.bump?`<circle cx="${X(s.bump)}" cy="72" r="8" fill="${Y}"/>`:''}`;
    const yarn=`<path d="M${hx+4} ${hy}C${hx-30} ${hy-16} 20 4 0 10" fill="none" stroke="${c}" stroke-width="4"/>`;
    return `<g ${s.flip?'transform="translate(200 0) scale(-1 1)"':''}>${fabric}</g>${yarn}<g><path d="M${hx} ${hy}q-2-7 6-7h104v11H${hx+20}l-8 5-4-5q-7 1-8-4z" fill="${H}"/><path d="M${hx+7} ${hy+4}l6 0-3-4z" fill="#fff" fill-opacity=".8"/>${s.wrap?`<path d="M${hx+3} ${hy-11}q8 12 5 20" fill="none" stroke="${c}" stroke-width="5"/>`:''}${Array.from({length:s.n},(_,i)=>loop(hx+30+i*13,hy,i===s.n-1&&s.colour?Y2:Y)).join('')}</g><text x="194" y="16" text-anchor="end" font-size="15" font-weight="800" fill="currentColor">${s.n}</text>`; }
  if (a.knit) { const st=(x,y,on,p)=>`<path d="M${x-6} ${y+30}C${x-10} ${y+8} ${x-8} ${y-9} ${x} ${y-9}S${x+10} ${y+8} ${x+6} ${y+30}" fill="none" stroke="${on?'#443C36':Y}" stroke-width="5"/>${p?`<path d="M${x-8} ${y+14}q8 7 16 0" fill="none" stroke="${Y}" stroke-width="5"/>`:''}`;
    const tip=s.ins?70:108, y=s.ins?44:40, left=Array.from({length:s.L},(_,i)=>st(82-i*17,40,i<s.ins)).join(''), right=Array.from({length:s.R},(_,i)=>{ const k=s.R-1-i, lift=s.lift&&i===s.R-2; return lift?`<path d="M${122+k*17} 62C${118+k*17} 0 ${96+k*17} 4 ${100+k*17} 56" fill="none" stroke="#443C36" stroke-width="5"/>`:s.yo.includes(i)?`<path d="M${118+k*17} 66Q${116+k*17} 24 ${130+k*17} 30 ${136+k*17} 44 ${130+k*17} 66" fill="none" stroke="#443C36" stroke-width="5"/>`:st(124+k*17,40,0,a.purl&&i>1); }).join('');
    const back=`<path d="M${s.wrap?tip+8:120} ${s.wrap?30:52}C130 88 150 108 198 112" fill="none" stroke="${Y}" stroke-width="4"/>`, hand=s.hand?`<path d="M112 46C70 60 60 96 44 104M112 46C90 80 100 100 92 116" fill="none" stroke="${Y}" stroke-width="4"/><circle cx="42" cy="106" r="10" fill="#E8D5CC"/><circle cx="92" cy="114" r="10" fill="#E8D5CC"/>`:'';
    const N1=a.bare===1?'':`<path d="M4 36h92l10 4-10 4H4z" fill="${H}"/>`, N2=`<path d="M196 ${y-4}H${tip+10}l-10 4 10 4H196z" fill="#6f655d"/>`;
    return `${a.purl?'':back}${N1}${left}${N2}${right}${s.wrap?`<path d="M${tip+6} ${y-12}q12 10 6 24" fill="none" stroke="${Y}" stroke-width="5"/>`:''}${a.purl?back:''}${hand}<text x="194" y="16" text-anchor="end" font-size="15" font-weight="800" fill="currentColor">${s.L+s.R}</text>`; }
  const f=s.f, line=(d,on,c=Y,w=5)=>on?`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`:'', cell=(x,y,k)=>k==='v'?`M${x} ${y}q5 9 6 10 1-1 6-10`:`M${x} ${y+5}q6-6 12 0`;
  const fabric=(n,k,x0=28,cols=12)=>Array.from({length:n},(_,r)=>line(Array.from({length:cols},(_,c)=>cell(x0+c*12,104-r*(k(r)==='v'?11:9),k(r))).join(''),1,Y,3.6)).join('');
  if (a.scene==='vee') return `<path d="M10 96h180v26H10z" fill="${base}" fill-opacity=".35"/>${line('M40 84C70 70 130 70 160 84',1,f===0?'#443C36':Y,9)}${line('M40 84C70 52 130 52 160 84',1,f>=1?'#443C36':Y,9)}${f>=2?`<path d="M${f===2?118:92} ${f===2?26:70}q-2-7 6-7h96v11h-92l-8 5-3-5z" fill="${H}"/>`:''}${f===3?line('M96 61Q100 54 108 61',1,'#443C36',9):''}`;
  if (a.scene==='slip') return [line('M20 104C60 104 96 96 104 70',1)+line('M196 30C150 30 112 40 104 70',1),line('M20 104C70 108 130 100 130 66S78 28 76 62 110 92 196 96',1),line('M20 104C70 108 130 100 130 66S78 28 76 62 110 92 196 96',1)+line('M112 92Q100 62 112 40',1,'#443C36',5),line('M20 104C60 108 122 104 128 74S84 40 80 66 100 92 118 90Q136 92 196 96',1)+line('M98 90C84 40 92 8 106 8S122 40 112 90',1),`<path d="M40 30h150v11H46l-8 5-4-6q0-10 6-10z" fill="${H}"/>`+line('M96 92C80 60 88 24 104 24S124 60 110 92',1)+line('M20 108Q80 108 100 94T196 104',1)+`<ellipse cx="103" cy="94" rx="13" ry="8" fill="${Y}"/>`,`<path d="M40 30h150v11H46l-8 5-4-6q0-10 6-10z" fill="${H}"/>`+line('M98 52C90 34 96 24 103 24S116 34 108 52',1)+line('M20 108Q86 100 103 58T196 100',1)+`<ellipse cx="103" cy="56" rx="11" ry="7" fill="${Y}"/>`][f];
  if (a.scene==='join') { const sq=(x,c)=>`<rect x="${x}" y="22" width="78" height="86" rx="4" fill="${c}" fill-opacity=".35"/><rect x="${x+20}" y="44" width="38" height="42" rx="3" fill="none" stroke="${c}" stroke-width="5"/>`, g=f?0:10, n=[0,2,4,6,8,9][f]; return sq(20-g,Y)+sq(102+g,Y2)+[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M${98-g} ${28+i*9.4}v6" stroke="${Y}" stroke-width="5"/><path d="M${102+g} ${28+i*9.4}v6" stroke="${Y2}" stroke-width="5"/>`+(i<n?`<path d="M94 ${35+i*9.4}L106 ${29+i*9.4}" stroke="#443C36" stroke-width="3.500" stroke-linecap="round"/>`:'')).join('')+(f&&f<5?`<path d="M88 ${34+n*9.4}l46-14 1 4z" fill="${H}"/>`:''); }
  if (a.scene==='ring') { const r=f>=6?[0,18,9,4][f-4]||4:22; return `<path d="M${100-r} 62a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0" fill="none" stroke="${Y}" stroke-width="5"/>${line('M118 74Q150 96 170 122',1)}${line('M112 78Q120 100 112 124',f>0,Y,5)}${f>=2&&f<5?`<path d="M${f===2?92:96} ${f===2?60:36}q-2-7 6-7h90v11h-86q-9 1-10-4z" fill="${H}"/>`:''}${f>=3?`<ellipse cx="100" cy="${62-r-7}" rx="6" ry="9" fill="none" stroke="${Y2}" stroke-width="4"/>`:''}${f>=5?[0,1,2,3,4,5].map(i=>{ const q=i*Math.PI/3-Math.PI/2+.5; return `<path d="M${100+(r+3)*Math.cos(q)} ${62+(r+3)*Math.sin(q)}L${100+(r+20)*Math.cos(q)} ${62+(r+20)*Math.sin(q)}" stroke="${Y2}" stroke-width="6"/>`; }).join(''):''}`; }
  if (a.scene==='garter') return fabric(2*(f+1),r=>'b'); if (a.scene==='stocking') return fabric(f<5?f+1+(f>2?1:0):7,r=>'v')+(f>=5?`<path d="M20 116q80 14 156 0" fill="none" stroke="${Y2}" stroke-width="4"/><path d="M176 116l-10-5v11z" fill="${Y2}"/>`:'');
  if (a.scene==='swatch') return fabric(f<1?4:8,()=>'v')+(f>=2?`<path d="M40 20h120v12H40z" fill="#443C36"/><path d="${Array.from({length:11},(_,i)=>`M${40+i*12} 32v-${i%5?4:8}`).join('')}" stroke="#2b1420" stroke-width="1.5"/><text x="100" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">10 cm</text>`:'')+(f>=3?`<path d="M40 38v72M160 38v72" stroke="#443C36" stroke-width="3"/>`:'')+(f>=5?`<circle cx="172" cy="100" r="16" fill="#7c8f74"/><path d="M164 100l6 7 11-13" fill="none" stroke="#fff" stroke-width="4"/>`:'');
  if (a.scene==='weave') { const x=[24,60,100,140,108][f], w='M12 66q12-10 24 0t24 0 24 0 24 0 24 0', d=f===0?'M12 66h12':`M12 66C24 50 ${x-20} 82 ${x} 66`; return fabric(8,()=>'v')+line(d,1,Y2,4)+(f===4?line('M140 66q-16 14-32 6',1,Y2,4):'')+`<path d="M${x} 66l${f===4?-40:40} -4v8z" fill="${H}"/>`; }
  if (a.scene==='block') return `<g>${fabric(6,()=>'v',f<2?40:28,f<2?10:12)}</g>`+(f<2?`<path d="M10 ${84-f*8}q15-10 30 0t30 0 30 0 30 0 30 0 30 0V124H10z" fill="#3f8fd0" fill-opacity=".45"/>`:'')+(f>=3?[[26,48],[100,44],[174,48],[26,114],[100,118],[174,114]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#443C36" stroke="#2b1420"/>`).join(''):'');
  return `<path d="${Array.from({length:6},(_,i)=>`M${40+i*24} 14v96M40 ${14+i*19.2}h120`).join('')}" stroke="${base}" stroke-opacity=".6"/>`+[0,1,2].map(i=>line(`M${42+i*40} 90l36-48`,f>=(i?1:0),Y,8)+line(`M${42+i*40} 42l36 48`,f>=2+i,Y2,8)).join('');
}
if (typeof module!=='undefined') module.exports={ANIM,animKey,animFrames,animDraw};
