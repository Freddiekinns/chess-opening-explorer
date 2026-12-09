const fs=require('fs'),path=require('path');const {Chess}=require('/home/user/rel/node_modules/chess.js');
const D='api/data';const key=f=>f.split(' ').slice(0,4).join(' ');
const names={},ply={};
for(const f of fs.readdirSync(D+'/eco')){const j=JSON.parse(fs.readFileSync(path.join(D,'eco',f)));for(const[k,v] of Object.entries(j)){names[key(k)]=v.name;ply[key(k)]=(v.moves.match(/[A-Za-z][^\s.]*/g)||[]).length;}}
const pos={};for(const f of fs.readdirSync(D+'/position-stats')){Object.assign(pos,JSON.parse(fs.readFileSync(path.join(D,'position-stats',f))).positions);}
const stats={};for(const[k,v] of Object.entries(pos))stats[key(k)]=v;
// coverage: named positions at ply 4-15 (where Google lands) with >=300 games at u1400 or 1400
let mid=0,midOk=0,midOkLo=0;
for(const k of Object.keys(names)){const p=ply[k];if(p<4||p>15)continue;mid++;const b=stats[k]?.bands;if(!b)continue;
 const lo=b['u1400']||b['1400'];if(lo&&lo.g>=300)midOk++;if(b['u1400']&&b['u1400'].g>=300)midOkLo++;}
// idea 2: for named positions with >=300 low-band games, do the top-3 replies land on a named page / a page with stats?
let n=0,named3=0,stats3=0,anyNamed=0;
for(const[fen,v] of Object.entries(pos)){const lo=v.bands&&(v.bands['u1400']||v.bands['1400']);if(!lo||lo.g<300||!lo.moves?.length)continue;n++;
 let nn=0,ss=0;for(const m of lo.moves.slice(0,3)){const c=new Chess(fen);try{c.move(m.san)}catch(e){continue}const k=key(c.fen());if(names[k])nn++;if(stats[k])ss++;}
 if(nn===3)named3++;if(nn>0)anyNamed++;if(ss===3)stats3++;}
console.log(JSON.stringify({named_total:Object.keys(names).length,mid_depth_named:mid,mid_with_300_low_games:midOk,mid_with_300_u1400:midOkLo,
 idea2:{positions:n,all_top3_replies_named:named3,some_named:anyNamed,all_top3_have_stats:stats3}},null,1));
