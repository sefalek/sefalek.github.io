// Languages. Turkish and English are written in the code; every other language is a list in lang/<code>.js that turns
// the English sentences into its own. Numbers and names inside a sentence are {0} {1} … in that list, counted from the left.
// Changing to or from one of these languages loads the page again. Missing sentences: node crafts/check-lang.cjs
const LANGS={ar:'العربية',bg:'Български',cs:'Čeština',da:'Dansk',de:'Deutsch',el:'Ελληνικά',en:'English',es:'Español',fa:'فارسی',fi:'Suomi',fr:'Français',hi:'हिन्दी',hr:'Hrvatski',hu:'Magyar',id:'Bahasa Indonesia',it:'Italiano',ja:'日本語',ko:'한국어',nl:'Nederlands',no:'Norsk',pl:'Polski',pt:'Português',ro:'Română',ru:'Русский',sk:'Slovenčina',sv:'Svenska',tr:'Türkçe',uk:'Українська',vi:'Tiếng Việt',zh:'中文'};
if (!Object.hasOwn) Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k); // older phones
if (!Promise.withResolvers) Promise.withResolvers=()=>{ let resolve, reject; const promise=new Promise((a,b)=>{ resolve=a; reject=b; }); return {promise,resolve,reject}; };
const I18N=(()=>{
  const first=!localStorage.getItem('crafts-v1'); // asked before anything is saved: decides whether the Google copy is taken back
  let lang; try { lang=JSON.parse(localStorage.getItem('crafts-v1')||'null')?.lang; } catch {}
  if (lang!=='xx'&&!Object.hasOwn(LANGS,lang)) lang=(navigator.languages||[navigator.language||'en']).map(v=>v.toLowerCase().split('-')[0].replace(/^n[bn]$/,'no')).find(v=>Object.hasOwn(LANGS,v))||'en';
  let on=lang!=='en'&&lang!=='tr', test=lang==='xx', missed=new Set(), fns=[], NUM=/\d+(?:[.,\u00a0\u202f’]\d+)*(?![\d.,]*tog|C\b)|[\ue000-\ue01f]/g, comma=!['en','ar','fa','hi','ja','ko','zh','xx'].includes(lang);
  if (on&&!test) document.write(`<script src="lang/${lang}.js"><\/script>`);
  const api={first,lang,on,comma,missed,fns,data:null,tag:v=>(v==='xx'?'en':v)+'-u-nu-latn',rtl:lang==='ar'||lang==='fa'};
  const say=api.say=(s,marks=[])=>{ if (typeof s!=='string') return s; const back=v=>v.replace(/[\ue000-\ue01f]/g,c=>marks[c.charCodeAt(0)-0xe000]); if (!on||!/\p{L}/u.test(s)) return back(s); const n=[], k=s.replace(NUM,m=>`{${n.push(m)-1}}`);
    let v=api.data&&Object.hasOwn(api.data,k)?api.data[k]:null; if (v===null) { missed.add(k); if (!test) return back(s); v=`⟪${k}⟫`; }
    return v.replace(/\{(\d+)\}/g,(_,q)=>n[q]>='\ue000'?marks[n[q].charCodeAt(0)-0xe000]:comma?n[q].replace(/^(\d+)\.(\d{1,2})$/,'$1,$2'):n[q]).replace(/([^.])\.\.(?=\s|$)/g,'$1.'); };
  api.key=s=>{ let i=0; return s.replace(NUM,()=>`{${i++}}`); };
  // a table of texts: every string is translated; a function is called with place holders, translated and then filled in
  const table=api.table=o=>{ if (!on) return o; for (const k of Object.keys(o)) { const v=o[k]; if (typeof v==='string') o[k]=say(v); else if (typeof v==='function') { const f=(...a)=>{ const marks=[], mk=q=>String.fromCharCode(0xe000+marks.push(q)-1), b=a.map(q=>typeof q==='string'?mk(q):q&&typeof q==='object'?Object.fromEntries(Object.entries(q).map(([i,z])=>[i,typeof z==='string'?mk(z):z])):q); return say(v(...b),marks); }; fns.push([k,v,f]); o[k]=f; } else if (v&&typeof v==='object') table(v); } return o; };
  // the data files keep [Turkish, English]; the English place gets the chosen language, the original stays in .raw / .k
  api.apply=()=>{ for (const d of DICT) d.k=d[3]; for (const k in KIT) KIT[k].items=KIT[k].map(s=>s.split(/, (?![^(]*\))/)); for (const m of MODELS) m.raw=m.en; if (on&&!test&&!api.data) { on=api.on=api.rtl=false; } if (!on) return; // offline and never loaded: plain English
    for (const g of [GROUPS,MGROUPS,DICTG,CATS]) for (const k in g) g[k][1]=say(g[k][1]); for (const e of PATTERNS) e[2]=say(e[2]); for (const d of DICT) { d[3]=say(d[3]); d[5]=d[5].map(s=>say(s)); }
    for (const k in KIT) KIT[k].items[1]=KIT[k].items[1].map(s=>say(s.replace('{S}','\ue000'),['{S}'])); for (const k in GUIDE) { GUIDE[k].kit[1]=say(GUIDE[k].kit[1]); for (const q of GUIDE[k].steps) q[1]=say(q[1]); } for (const r of TERMS) r[0]=say(r[1]);
    // some models start from another model's steps, so only the finished one is translated
    let deep=0; const seen=new Set(); for (const m of MODELS) { m.en=say(m.en); for (const z of m.sizes) if (!seen.has(z)) { seen.add(z); z.en=say(z.en); } const make=m.make; m.make=(...a)=>{ let o; deep++; try { o=make(...a); } finally { deep--; } if (!deep) { const own=v=>({...v,raw:v.en,en:say(v.en)}); o.steps=o.steps.map(own); if (o.panel) o.panel=own(o.panel); } return o; }; } };
  return api;
})();
