// Replays the first 24 plies of each game; writes compact per-player files.
import fs from 'fs'; import {createRequire} from 'module';
const ROOT=process.env.ROOT, [,, inDir,outDir]=process.argv;
const require=createRequire(ROOT+'/package.json'); const {Chess}=require('chess.js');
const names=new Map();
for(const f of fs.readdirSync(ROOT+'/api/data/eco').filter(f=>/^eco[A-E]\.json$/.test(f))){
  const d=JSON.parse(fs.readFileSync(`${ROOT}/api/data/eco/${f}`));
  for(const [fen,o] of Object.entries(d)) names.set(fen.split(' ').slice(0,4).join(' '),{n:o.name,f:o.family_id||null});
}
console.log('names',names.size,[...names.values()].filter(x=>x.f).length);
const root={fen:new Chess().fen(),kids:{}};
function step(node,san){
  if(san in node.kids) return node.kids[san];
  const c=new Chess(node.fen); let m; try{m=c.move(san)}catch{m=null}
  const k=m?{fen:c.fen(),uci:m.from+m.to+(m.promotion||''),kids:{}}:null;
  return node.kids[san]=k;
}
const key=f=>f.split(' ').slice(0,4).join(' ');
for(const f of fs.readdirSync(inDir)){
  if(fs.existsSync(`${outDir}/${f}`)) continue;
  let d; try{d=JSON.parse(fs.readFileSync(`${inDir}/${f}`))}catch{continue}
  const games=[];
  for(const g of d.games){
    const [base,inc]=g.tc.split('+').map(Number); if(!base) continue;
    const clk=[...g.pgn.matchAll(/(\d+)\.(\.\.)?\s*(\S+)\s*\{\[%clk (\d+):(\d+):([\d.]+)\]\}/g)].slice(0,24);
    const prev=[base,base]; let node=root; const pl=[]; let nm=null;
    clk.forEach((m,i)=>{ if(!node) return; const s=i%2; const t=+m[4]*3600+ +m[5]*60+ +m[6];
      const think=Math.round((prev[s]+(inc||0)-t)*10)/10; prev[s]=t;
      const k=step(node,m[3]); if(!k){node=null;return}
      pl.push([key(node.fen),m[3],k.uci,think]); node=k; const nn=names.get(key(k.fen)); if(nn) nm=nn; });
    if(pl.length<6) continue;
    const s=g.res==='win'?1:g.ores==='win'?0:.5;
    games.push({end:pl.length===24&&node?key(node.fen):null,w:g.w,s,r:g.r,o:g.o,t:g.t,base,p:pl,n:nm?.n,f:nm?.f});
  }
  fs.writeFileSync(`${outDir}/${f}`,JSON.stringify({cls:d.cls,rating:d.rating,games}));
}
