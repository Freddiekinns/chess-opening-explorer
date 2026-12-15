// Spike 33, part 3: does Stockfish agree the common "mistakes" are mistakes?
// For each trap (loose rule, u1400 and 1400 bands, deduped): eval of the best move and of
// the mistake, depth 16, mover's view. Usage: node engine.js <chess.js dir> <out.json>
const {Chess}=require(process.argv[2]);const {spawn}=require('child_process');
const fs=require('fs'),path=require('path');const D='api/data';const key=f=>f.split(' ').slice(0,4).join(' ');
const names={};for(const f of fs.readdirSync(D+'/eco'))for(const[k,v] of Object.entries(JSON.parse(fs.readFileSync(path.join(D,'eco',f)))))names[key(k)]=v.name;
const pos={};for(const f of fs.readdirSync(D+'/position-stats'))Object.assign(pos,JSON.parse(fs.readFileSync(path.join(D,'position-stats',f))).positions);
const sc=(m,w)=>((w?m.w:m.b)+m.d/2)/m.g;const traps=new Map();
for(const band of ['u1400','1400'])for(const[fen,v] of Object.entries(pos)){const b=v.bands&&v.bands[band];if(!b||b.g<300||!b.moves?.length)continue;
 const w=fen.split(' ')[1]==='w';const tot=b.moves.reduce((s,m)=>s+m.g,0);const avg=((w?b.w:b.b)+b.d/2)/b.g;
 for(const m of b.moves)if(m.g>=100&&m.g/tot>=0.10&&sc(m,w)<=0.45&&avg-sc(m,w)>=0.08){const k=fen+'|'+m.san;const t=traps.get(k)||{fen,name:names[key(fen)],move:m.san,bands:{}};t.bands[band]={share:+(m.g/tot).toFixed(2),score:+sc(m,w).toFixed(2),avg:+avg.toFixed(2),g:m.g};traps.set(k,t);}}
const sf=spawn('/usr/games/stockfish');let buf='',waiter=null;
sf.stdout.on('data',d=>{buf+=d;if(waiter&&buf.includes(waiter.tok)){const b=buf;buf='';const x=waiter;waiter=null;x.res(b);}});
const send=(c,tok)=>new Promise(res=>{if(tok)waiter={tok,res};sf.stdin.write(c+'\n');if(!tok)res();});
const last=b=>{const ls=b.split('\n').filter(l=>l.startsWith('info')&&l.includes(' score '));const mm=ls[ls.length-1].match(/score (cp|mate) (-?\d+)/);return mm[1]==='cp'?+mm[2]:(+mm[2]>0?3000:-3000);};
(async()=>{await send('uci','uciok');await send('setoption name Threads value 4');await send('setoption name Hash value 256');await send('isready','readyok');
const out=[];
for(const t of traps.values()){const c=new Chess(t.fen);const m=c.move(t.move);const uci=m.from+m.to+(m.promotion||'');
 await send('ucinewgame');await send(`position fen ${t.fen}`);const best=await send('go depth 16','bestmove');
 await send('ucinewgame');await send(`position fen ${t.fen}`);const mis=await send(`go depth 16 searchmoves ${uci}`,'bestmove');
 out.push({...t,cpBest:last(best),cpMove:last(mis),loss:last(best)-last(mis)});}
fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));sf.kill();
const L=out.map(o=>o.loss);const n=x=>L.filter(f=>f>=x).length;
console.log(`traps ${out.length}; engine loss >=50cp ${n(50)}, >=100cp ${n(100)}, >=200cp ${n(200)}, <30cp ${L.filter(f=>f<30).length}`);})();
