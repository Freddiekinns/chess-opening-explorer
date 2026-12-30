// For each offered line, how much its naming (learner's) move gives up against the engine's best.
const {spawn}=require('child_process'),{Chess}=require('/home/user/ob/node_modules/chess.js'),fs=require('fs'),os=require('os');
const offers=JSON.parse(fs.readFileSync('/tmp/s/offers.json'));const N=Math.max(1,os.cpus().length-1);
const jobs=offers.map(([k,name])=>{const [l]=k.split('|');const s=l.split(' ');const g=new Chess();s.slice(0,-1).forEach(m=>g.move(m));const fen=g.fen();const m=g.move(s.at(-1));return{name,l,fen,u:m.from+m.to+(m.promotion||'')}});
const out=[];let i=0;
function worker(){return new Promise(done=>{const p=spawn('/usr/games/stockfish');let buf='',res=null,score=0;const send=x=>p.stdin.write(x+'\n');
 const search=(fen,mv)=>new Promise(r=>{res=r;send('position fen '+fen);send('go movetime 180'+(mv?' searchmoves '+mv:''))});
 p.stdout.on('data',d=>{buf+=d;const L=buf.split('\n');buf=L.pop();for(const x of L){const m=x.match(/score (cp|mate) (-?\d+)/);if(m)score=m[1]==='cp'?+m[2]:Math.sign(+m[2])*10000;if(x.startsWith('bestmove')&&res){const r=res;res=null;r(score)}}});
 send('setoption name Threads value 1');
 (async()=>{while(i<jobs.length){const j=jobs[i++];const b=await search(j.fen);const s=await search(j.fen,j.u);out.push({...j,loss:Math.max(0,b-s),after:s})}send('quit');done()})()})}
Promise.all(Array.from({length:N},worker)).then(()=>{out.sort((a,b)=>b.loss-a.loss);console.log({n:out.length,l50:out.filter(o=>o.loss>=50).length,l100:out.filter(o=>o.loss>=100).length});
for(const o of out.slice(0,45))console.log(o.loss,o.after,o.name,'|',o.l);fs.writeFileSync('/tmp/s/sf.json',JSON.stringify(out))});
