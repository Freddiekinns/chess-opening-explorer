// After a pick, how many of their own moves does the learner get to practise? Mirrors practiceLine.ts at level All.
const {E,src,gamesAt,lineChoices}=require('./s3');const R='/home/user/ob/packages/api/src/services/';
const {Chess}=require('/home/user/ob/node_modules/chess.js');const ps=require(R+'position-stats-service');
const tags=require(R+'style-tags-service');src.dubious=f=>tags.profileFor(f)?.words.some(w=>w.value==='dubious');
const key=f=>f.split(' ').slice(0,4).join(' ');const K=new Map(Object.keys(E).map(f=>[key(f),f]));
const plies=m=>m.replace(/\d+\.+/g,' ').trim().split(/\s+/).filter(Boolean);const mv=i=>i%2?'black':'white';
function carry(line,side){line=[...line];const g=new Chess();line.forEach(m=>g.move(m));const n0=line.length;const own=()=>line.filter((_,i)=>mv(i)===side).length;
 while(!(mv(line.length-1)===side&&own()>=4)){const f=K.get(key(g.fen()));const b=f&&ps.bandsFor(f);const v=b&&((mv(line.length)===side&&b['2200'])||b.all);const m=v?.moves?.[0];if(!m)break;g.move(m.san);line.push(m.san)}
 if(line.length>n0&&mv(line.length-1)!==side)line.pop();return own()}
const top=Object.entries(E).map(([f,o])=>({f,name:o.name,s:plies(o.moves),g:gamesAt(f,'all')})).sort((a,b)=>b.g-a.g).slice(0,300);
const h={yours:{},theirs:{}},auto={};const weak=[];
for(const p of top)for(const side of['white','black']){if(p.s.length<2||p.s.filter((_,i)=>mv(i)===side).length>=4)continue;const r=lineChoices(src,p.f,side,'all');auto[carry(p.s,side)]=(auto[carry(p.s,side)]||0)+1;if(!r||r.yours.length+r.theirs.length<2)continue;
 for(const g of['yours','theirs'])for(const l of r[g]){const n=carry(l.moves,side);h[g][n]=(h[g][n]||0)+1;if(n<3)weak.push(p.name+' '+side+' > '+l.name+' '+n)}}
console.log('own moves after a pick',h,'\ntoday, unpicked',auto,weak.length);console.log(weak.slice(0,25).join('\n'));
