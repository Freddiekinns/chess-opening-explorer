const fs=require('fs'),path=require('path');const D='api/data';
const pos={};let dupKeys=0;const win=new Set();
for(const f of fs.readdirSync(D+'/position-stats')){const j=JSON.parse(fs.readFileSync(path.join(D,'position-stats',f)));win.add(JSON.stringify(j.window));Object.assign(pos,j.positions);}
console.log('windows',[...win]);
const bandKeys={};const avg={};
for(const v of Object.values(pos))for(const[k,b] of Object.entries(v.bands||{})){bandKeys[k]=(bandKeys[k]||0)+1;if(b)(avg[k]=avg[k]||[]).push(b.avg_rating);else bandKeys[k+"_null"]=(bandKeys[k+"_null"]||0)+1;}
for(const k in avg){const a=avg[k].filter(x=>x!=null).sort((x,y)=>x-y);console.log(k,bandKeys[k],'avg_rating median',a[a.length>>1]);}
const key=f=>f.split(' ').slice(0,4).join(' ');
const S='/tmp/claude-0/-home-user-chess-opening-explorer/c045212d-5012-590d-8634-cdbb5a8ae359/scratchpad';
const B=JSON.parse(fs.readFileSync(S+'/bands.json'));const E=JSON.parse(fs.readFileSync(S+'/engine.json'));
// which band used
let u=0,f=0,uAll=0,fAll=0,dupE=new Map(),sumMismatch=0,n=0;
for(const[fen,v] of Object.entries(pos)){const lo=v.bands&&(v.bands['u1400']||v.bands['1400']);if(!lo||lo.g<300||!lo.moves?.length)continue;n++;
 if(v.bands['u1400']&&v.bands['u1400'].g>=300)uAll++;else fAll++;
 if(v.bands['u1400']&&v.bands['u1400'].g<300) sumMismatch++;
}
console.log('n',n,'lo=u1400',uAll,'lo=1400 or u1400<300',fAll,'u1400 exists but <300 (script then ignores... no)',sumMismatch);
// duplicates in engine rows
const m=new Map();for(const r of E){const k=key(r.fen)+'|'+r.lo+'|'+r.hi;m.set(k,(m.get(k)||0)+1);}
console.log('engine rows',E.length,'unique by fen4+moves',m.size);
const m2=new Map();for(const[fen] of Object.entries(pos)){const k=key(fen);m2.set(k,(m2.get(k)||0)+1);}
console.log('pos total',Object.keys(pos).length,'unique fen4',m2.size);
// engine buckets, deduped
const seen=new Set();let a=0,b=0,c=0,big=0,gaps=[];let ua=0,ub=0,uc=0;
for(const r of E){const g=r.engineGap;if(g>=30)a++;else if(g<=-30)c++;else b++;if(g>=100)big++;gaps.push(g);
 const k=key(r.fen)+'|'+r.lo+'|'+r.hi;if(seen.has(k))continue;seen.add(k);if(g>=30)ua++;else if(g<=-30)uc++;else ub++;}
gaps.sort((x,y)=>x-y);console.log('buckets',a,b,c,'>=100',big,'median',gaps[gaps.length>>1],'dedup',ua,ub,uc);
// which band were the 486 drawn from
let e486u=0,e486f=0,avgs=[];for(const r of E){const v=pos[r.fen];if(v.bands['u1400'])e486u++;else{e486f++;avgs.push(v.bands['1400'].avg_rating)}}
avgs.sort((x,y)=>x-y);console.log('486 from u1400',e486u,'from 1400',e486f,'1400-band avg median',avgs[avgs.length>>1]);
// Scotch
const sc=Object.keys(pos).find(k=>k.startsWith('r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b'));const v=pos[sc];
for(const bk of Object.keys(v.bands)){const L=v.bands[bk];console.log(bk,L.avg_rating,L.g,L.moves.slice(0,4).map(m=>`${m.san} ${(m.g/L.g*100).toFixed(1)}% sc ${((m.b+m.d/2)/m.g*100).toFixed(1)} g${m.g}`).join(' | '));}
