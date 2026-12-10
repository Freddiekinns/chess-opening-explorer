// Spike 32: how often does a low-rated opponent let you reach a named line?
// Replays each named line; at every opponent ply multiplies the u1400 share of
// the line's move. Reports the better of the two sides (conservative against
// idea 12). Also the first branch point: the earliest opponent ply where the
// line's move has under half the games, and whether that position is named.
const fs=require('fs'),path=require('path');const {Chess}=require('chess.js');
const D='api/data';const key=f=>f.split(' ').slice(0,4).join(' ');
const names={},lines=[];
for(const f of fs.readdirSync(D+'/eco')){const j=JSON.parse(fs.readFileSync(path.join(D,'eco',f)));
 for(const[k,v] of Object.entries(j)){if(!names[key(k)]){names[key(k)]=v.name;lines.push({fen:k,name:v.name,moves:v.moves});}}}
const pos={};for(const f of fs.readdirSync(D+'/position-stats')){Object.assign(pos,JSON.parse(fs.readFileSync(path.join(D,'position-stats',f))).positions);}
const band=fen=>{const v=pos[key(fen)]||pos[fen];if(!v)return null;const b=v.bands&&(v.bands[process.env.BAND||'u1400']);return b&&b.g>=100&&b.moves?.length?b:null;};
// index stats by key
for(const k of Object.keys(pos)){if(key(k)!==k)pos[key(k)]=pos[k];}
const rows=[];
for(const L of lines){
 const sans=L.moves.replace(/\d+\.(\.\.)?/g,' ').trim().split(/\s+/).filter(Boolean);
 if(sans.length<4||sans.length>15)continue;
 const c=new Chess();let ok=true;const reach={w:1,b:1},cond={w:1,b:1},firstC={w:null,b:null},first={w:null,b:null},known={w:{k:0,t:0},b:{k:0,t:0}};
 for(let i=0;i<sans.length;i++){
  const fen=c.fen(),b=band(fen),mover=c.turn();
  const learnerX=mover==='w'?'b':'w';
  known[learnerX].t++;
  if(!b){try{c.move(sans[i]);}catch(e){ok=false;break;}continue;} // unknown ply: counted as followed (upper bound)
  known[learnerX].k++;
  const tot=b.moves.reduce((s,m)=>s+m.g,0),m=b.moves.find(m=>m.san===sans[i]),share=m?m.g/tot:0;
  const learner=mover==='w'?'b':'w'; // mover is the opponent of this learner
  reach[learner]*=share;
  if(i>=4){cond[learner]*=share;if(firstC[learner]==null&&share<0.5){const top=b.moves[0];const c2=new Chess(fen);c2.move(top.san);firstC[learner]={ply:i+1,line:sans[i],share:+share.toFixed(2),top:top.san,topShare:+(top.g/tot).toFixed(2),altNamed:!!names[key(c2.fen())]};}}
  if(first[learner]==null&&share<0.5){const top=b.moves[0];const c2=new Chess(fen);c2.move(top.san);
   first[learner]={ply:i+1,line:sans[i],share:+share.toFixed(2),top:top.san,topShare:+(top.g/tot).toFixed(2),branchNamed:!!names[key(fen)],altNamed:!!names[key(c2.fen())],altG:pos[key(c2.fen())]?.bands?.u1400?.g||0};}
  try{c.move(sans[i]);}catch(e){ok=false;break;}
 }
 if(!ok)continue;
 const side=process.env.SIDE||(reach.w>=reach.b?'w':'b');
 rows.push({name:L.name,ply:sans.length,side,reach:reach[side],known:known[side].k+'/'+known[side].t,first:first[side],cond:cond[side],firstC:firstC[side]});
}
const pct=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]};
const byPly={};for(const r of rows){(byPly[r.ply]??=[]).push(r.reach);}
const out={named_lines_4_to_15_ply:rows.length,
 median_reach_by_ply:Object.fromEntries(Object.entries(byPly).map(([k,v])=>[k,{n:v.length,p25:+pct(v,.25).toFixed(4),median:+pct(v,.5).toFixed(4),p75:+pct(v,.75).toFixed(4)}])),
 deep9plus:(()=>{const d=rows.filter(r=>r.ply>=9);return{n:d.length,under1pct:d.filter(r=>r.reach<0.01).length,under5pct:d.filter(r=>r.reach<0.05).length,over20pct:d.filter(r=>r.reach>=0.2).length,
  withBranch:d.filter(r=>r.first).length,branchNamed:d.filter(r=>r.first&&r.first.branchNamed).length,altNamed:d.filter(r=>r.first&&r.first.altNamed).length,
  branchPly:{median:pct(d.filter(r=>r.first).map(r=>r.first.ply),.5)}}})(),
 conditional_from_ply5:(()=>{const d=rows.filter(r=>r.ply>=9);const by={};for(const r of d)(by[r.ply]??=[]).push(r.cond);return{n:d.length,under10pct:d.filter(r=>r.cond<0.1).length,under25pct:d.filter(r=>r.cond<0.25).length,over50pct:d.filter(r=>r.cond>=0.5).length,branchAfter5:d.filter(r=>r.firstC).length,altNamed:d.filter(r=>r.firstC&&r.firstC.altNamed).length,medianByPly:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,+pct(v,.5).toFixed(3)]))}})(),
 known_plies_share:(()=>{let k=0,t=0;for(const r of rows){const[a,b]=r.known.split('/').map(Number);k+=a;t+=b;}return +(k/t).toFixed(2)})(),
 examples:rows.filter(r=>r.ply>=9).sort((a,b)=>a.reach-b.reach).filter((_,i)=>i%300===0).slice(0,12)};
if(process.env.GREP){for(const r of rows.filter(r=>new RegExp(process.env.GREP).test(r.name)&&r.ply>=9))console.log(r.ply,r.name,"|cond",r.cond.toFixed(3),"|leave at",r.firstC?r.firstC.ply+":"+r.firstC.line+" "+r.firstC.share+" vs "+r.firstC.top+" "+r.firstC.topShare:"-");process.exit();}
console.log(JSON.stringify(out,null,1));
