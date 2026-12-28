// node strings.cjs: writes the few Android texts (app name, reminders) for every language in ../crafts/lang
const fs=require('fs'),L=__dirname+'/../crafts/lang/',R=__dirname+'/app/src/main/res/values-',code={no:'nb',id:'in'};
for (const f of fs.readdirSync(L)) { const c=f.slice(0,-3), d=new Function('I18N',fs.readFileSync(L+f,'utf8')+';return I18N.data')({}), q=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/['"\\]/g,'\\$&');
  const dir=R+(code[c]||c); fs.mkdirSync(dir,{recursive:true}); fs.writeFileSync(dir+'/strings.xml',`<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">${q(d['Craft chart studio'])}</string>\n    <string name="reminders">${q(d['Reminders'])}</string>\n</resources>\n`); }
