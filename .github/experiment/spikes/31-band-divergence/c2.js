const fs=require('fs'),path=require('path');const D='api/data';
const pos={};for(const f of fs.readdirSync(D+'/position-stats'))Object.assign(pos,JSON.parse(fs.readFileSync(path.join(D,'position-stats',f))).positions);
const key=f=>f.split(' ').slice(0,4).join(' ');
const S='/tmp/claude-0/-home-user-chess-opening-explorer/c045212d-5012-590d-8634-cdbb5a8ae359/scratchpad';
const B=JSON.parse(fs.readFileSync(S+'/bands.json'));const E=JSON.parse(fs.readFileSync(S+'/engine.json'));
// dedup 4538 & 1622
const u=new Set(),ud=new Set();for(const[fen,v] of Object.entries(pos)){const lo=v.bands&&(v.bands['u1400']||v.bands['1400']);if(!lo||lo.g<300||!lo.moves?.length)continue;u.add(key(fen));}
console.log('4538 dedup',u.size);
// do duplicates have identical stats?
const grp={};for(const[fen,v] of Object.entries(pos))(grp[key(fen)]=grp[key(fen)]||[]).push(v);
let same=0,diff=0;for(const g of Object.values(grp))if(g.length>1){JSON.stringify(g[0])===JSON.stringify(g[1])?same++:diff++}
console.log('dup groups identical',same,'differ',diff);
// moves sorted?
let unsorted=0;for(const v of Object.values(pos))for(const b of Object.values(v.bands||{}))if(b&&b.moves)for(let i=1;i<b.moves.length;i++)if(b.moves[i].g>b.moves[i-1].g){unsorted++;break}
console.log('unsorted move lists',unsorted);
// noise: hi move games at low band among 486
const gs=E.map(r=>{const v=pos[r.fen];const lo=v.bands.u1400||v.bands['1400'];return lo.moves.find(m=>m.san===r.hi).g}).sort((a,b)=>a-b);
console.log('hi-move games at low band: p10',gs[Math.floor(.1*gs.length)],'p25',gs[Math.floor(.25*gs.length)],'median',gs[gs.length>>1],'<200',gs.filter(x=>x<200).length);
// placebo: how many positions where the 2nd-most-played low move (not 2200 move) beats top by >=4 with >=50 games
let plc=0,tot=0;for(const[fen,v] of Object.entries(pos)){const lo=v.bands&&(v.bands['u1400']||v.bands['1400']);if(!lo||lo.g<300||!lo.moves?.length)continue;const w=fen.split(' ')[1]==='w';const sc=m=>(w?m.w+m.d/2:m.b+m.d/2)/m.g;
 tot++;if(lo.moves.slice(1).some(m=>m.g>=50&&sc(m)-sc(lo.moves[0])>=0.04))plc++;}
console.log('positions where ANY non-top low-band move (>=50g) scores >=4pts above top:',plc,'of',tot);
// Of 1622 differ: fraction with hi>=lo+4
console.log('486/1622',(486/1622).toFixed(2));
// mate rows
console.log('mate-ish rows',E.filter(r=>Math.abs(r.cpLo)>=5000||Math.abs(r.cpHi)>=5000).length);
// avg rating of players choosing hi vs lo can't be known; check 1800 band: does lo move score worse at 1800 too?
let agree=0,n=0;for(const r of E){const v=pos[r.fen];const m=v.bands['1800']?.moves;if(!m)continue;const w=r.fen.split(' ')[1]==='w';const sc=x=>(w?x.w+x.d/2:x.b+x.d/2)/x.g;const a=m.find(x=>x.san===r.lo),b=m.find(x=>x.san===r.hi);if(!a||!b||a.g<50||b.g<50)continue;n++;if(sc(b)>sc(a))agree++;}
console.log('at 1800 band, hi move scores better too:',agree,'of',n);
// Vienna Falkbeer and examples check in README
for(const nm of ['Scotch Game','Petrov','Two Knights Defense: Knight Attack','Damiano','Vienna Game: Falkbeer','London']){const r=E.filter(x=>x.name&&x.name.startsWith(nm)).slice(0,2);for(const x of r)console.log(x.name,'|',x.lo,x.loShare,x.hi,x.loScore,x.hiScoreAtLo,x.engineGap,x.fen.split(' ')[1]);}
