// Spike 33, part 2: how many landing pages (named, 4-15 ply) have an opponent's common
// mistake (mistakes.js's rule) at most AHEAD plies further down their own line?
// Move strings only; transpositions are missed, so counts are lower bounds.
const fs=require('fs'),path=require('path');const D='api/data';const key=f=>f.split(' ').slice(0,4).join(' ');
const AHEAD=+(process.env.AHEAD||4),BAND=process.env.BAND||'u1400';
const [SH,MX,GAP]=(process.env.RULE||'0.15,0.40,0.10').split(',').map(Number);
const san=s=>s.replace(/\d+\.(\.\.)?/g,' ').trim().split(/\s+/).filter(Boolean);
const eco={};for(const f of fs.readdirSync(D+'/eco')){for(const[k,v] of Object.entries(JSON.parse(fs.readFileSync(path.join(D,'eco',f)))))eco[key(k)]={name:v.name,m:san(v.moves)};}
const pos={};for(const f of fs.readdirSync(D+'/position-stats'))Object.assign(pos,JSON.parse(fs.readFileSync(path.join(D,'position-stats',f))).positions);
const sc=(m,w)=>((w?m.w:m.b)+m.d/2)/m.g;
const traps=[];
for(const[fen,v] of Object.entries(pos)){const b=v.bands&&v.bands[BAND];const e=eco[key(fen)];if(!e||!b||b.g<300||!b.moves?.length)continue;
 const w=fen.split(' ')[1]==='w';const tot=b.moves.reduce((s,m)=>s+m.g,0);const avg=((w?b.w:b.b)+b.d/2)/b.g;
 for(const m of b.moves)if(m.g>=100&&m.g/tot>=SH&&sc(m,w)<=MX&&avg-sc(m,w)>=GAP)traps.push({line:e.m.concat(m.san),name:e.name,move:m.san,share:m.g/tot,score:sc(m,w)});}
const pages=Object.values(eco).filter(e=>e.m.length>=4&&e.m.length<=15);
let hit=0;const ex=[];
for(const p of pages){const t=traps.filter(t=>t.line.length>p.m.length&&t.line.length-p.m.length<=AHEAD+1&&p.m.every((s,i)=>t.line[i]===s));
 if(t.length){hit++;if(ex.length<12&&Math.random()<0.05)ex.push(p.name+' -> '+t[0].name+' '+t[0].move);}}
console.log(`${BAND} rule ${SH}/${MX}/${GAP} ahead<=${AHEAD}: traps ${traps.length}; landing pages ${pages.length}; with a trap ahead ${hit} (${(100*hit/pages.length).toFixed(1)}%)`);
ex.forEach(x=>console.log('  ',x));
