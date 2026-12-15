// Spike 33: idea 16, "the mistake your opponents make here". Reads shards + ECO names.
// For each named position, the side to move is the opponent. A "common mistake" at a
// band: a move with >=15% of the band's games and >=100 games, after which the mover
// scores <=40%, at least 10 points below the position's mover average.
const fs=require('fs'),path=require('path');
const D='api/data';const key=f=>f.split(' ').slice(0,4).join(' ');
const names={};
for(const f of fs.readdirSync(D+'/eco')){const j=JSON.parse(fs.readFileSync(path.join(D,'eco',f)));for(const[k,v] of Object.entries(j))names[key(k)]=v.name;}
const pos={};
for(const f of fs.readdirSync(D+'/position-stats')){const j=JSON.parse(fs.readFileSync(path.join(D,'position-stats',f)));Object.assign(pos,j.positions);}
const BANDS=(process.env.BANDS||'u1400,1400,1800,2200').split(',');
const sc=(m,white)=>((white?m.w:m.b)+m.d/2)/m.g;
const res={};const ex=[];
for(const band of BANDS){let eligible=0,hit=0,named=0,namedHit=0;
 for(const[fen,v] of Object.entries(pos)){const b=v.bands&&v.bands[band];if(!b||b.g<300||!b.moves?.length)continue;
  const isNamed=!!names[key(fen)];eligible++;if(isNamed)named++;
  const white=fen.split(' ')[1]==='w';const tot=b.moves.reduce((s,m)=>s+m.g,0);
  const avg=((white?b.w:b.b)+b.d/2)/b.g;
  const bad=b.moves.filter(m=>m.g>=100&&m.g/tot>=0.15&&sc(m,white)<=0.40&&avg-sc(m,white)>=0.10);
  if(bad.length){hit++;if(isNamed){namedHit++;if(band==='u1400'||band==='1400')for(const m of bad)ex.push({band,name:names[key(fen)],fen,move:m.san,share:+(m.g/tot).toFixed(2),moverScore:+sc(m,white).toFixed(2),avg:+avg.toFixed(2),g:m.g});}}
 }
 res[band]={positions_300plus:eligible,with_mistake:hit,named,named_with_mistake:namedHit};
}
fs.writeFileSync(process.env.OUT||'/dev/stdout',JSON.stringify({res,examples:ex.sort((a,b)=>b.g-a.g)},null,1));
