const {Chess}=require('/home/user/rel/node_modules/chess.js');
const {spawn}=require('child_process');const fs=require('fs');
const S=process.argv[2];const rows=JSON.parse(fs.readFileSync(S+'/bands.json')).examples;
const sf=spawn('/usr/games/stockfish');let buf='',waiter=null;
sf.stdout.on('data',d=>{buf+=d;if(waiter&&buf.includes(waiter.tok)){const b=buf;buf='';const w=waiter;waiter=null;w.res(b);}});
const send=(c,tok)=>new Promise(res=>{if(tok)waiter={tok,res};sf.stdin.write(c+'\n');if(!tok)res();});
(async()=>{await send('uci','uciok');await send('setoption name Threads value 4');await send('setoption name Hash value 256');await send('isready','readyok');
const out=[];
for(const r of rows){const ev={};
 for(const san of [r.lo,r.hi]){const c=new Chess(r.fen);const m=c.move(san);const uci=m.from+m.to+(m.promotion||'');
  await send('ucinewgame');await send(`position fen ${r.fen}`);
  const b=await send(`go depth 18 searchmoves ${uci}`,'bestmove');
  const ls=b.split('\n').filter(l=>l.startsWith('info')&&l.includes(' score '));const l=ls[ls.length-1];
  const mm=l.match(/score (cp|mate) (-?\d+)/);ev[san]=mm[1]==='cp'?+mm[2]:(+mm[2]>0?10000:-10000);}
 // cp is from side-to-move's view
 out.push({...r,cpLo:ev[r.lo],cpHi:ev[r.hi],engineGap:ev[r.hi]-ev[r.lo]});}
fs.writeFileSync(S+'/engine.json',JSON.stringify(out));sf.kill();console.log('done',out.length);})();
