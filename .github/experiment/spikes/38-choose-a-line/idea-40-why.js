const {E,gamesAt}=require('./s3');const fs=require('fs');
const plies=m=>m.replace(/\d+\.+/g,' ').trim().split(/\s+/).filter(Boolean);
const plansOf=o=>{let a=o.analysis_json;try{a=typeof a==='string'?JSON.parse(a):a}catch{}return a?.common_plans||[]};
const byLine=new Map(Object.entries(E).map(([f,o])=>[plies(o.moves).join(' '),o]));
const top=Object.entries(E).map(([f,o])=>({o,name:o.name,s:plies(o.moves),g:gamesAt(f,'all')})).filter(p=>p.s.length>=6).sort((a,b)=>b.g-a.g).slice(0,300);
const mentions=(t,san)=>{const c=san.replace(/[+#]/g,'');if(/^O-O/.test(c))return /castl|O-O/i.test(t);return new RegExp('(^|[^A-Za-z0-9])'+c.replace(/[-]/g,'\\-')+'(?![0-9a-z])').test(t)};
let n=0,hit=0,near=0,pagesAny=0;const ex=[];
for(const p of top){const plans=plansOf(p.o);let any=0;p.s.forEach((san,i)=>{n++;const own=plans.find(t=>mentions(t,san));const at=byLine.get(p.s.slice(0,i+1).join(' '));const here=at&&plansOf(at).find(t=>mentions(t,san));if(own){hit++;any=1}if(own||here){near++;ex.push(p.name+' | '+(Math.floor(i/2)+1)+(i%2?'...':'.')+san+' | '+(own||here))}});pagesAny+=any}
console.log({pages:top.length,moves:n,ownPlan:hit,ownOrAlong:near,pagesAny});for(let i=0;i<24;i++)console.log(ex[Math.floor(i*ex.length/24)]);
