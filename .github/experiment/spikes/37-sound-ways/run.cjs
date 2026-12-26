// How sound are the moves a line end asks the learner to play? Usage: node run.cjs <pages> <depth> <seconds>
const lib=require('./lib.cjs');const {spawn}=require('child_process');
const [N,D,SEC]=process.argv.slice(2).map(Number);const LEVELS=['u1400','1400','1800','2200'];
const want=new Map();let ways=0;const rank=new Map();
lib.top(N).forEach(([fen,g],r)=>{const pm=lib.plies(lib.ecoData[fen].moves);if(!pm.length)return;
 for(const side of['white','black'])for(const lv of LEVELS)for(const w of lib.waysOn(lib.src,fen,side,lv)){ways++;
  const seq=w.sameOrder?[...pm,...w.moves]:null;if(!seq)continue;const f=lib.fensOf(seq);
  for(let i=pm.length;i<seq.length;i++)if((i%2===0?'white':'black')===side){const k=f[i]+'|'+seq[i];if(!want.has(k))want.set(k,{fen:f[i],san:seq[i],rank:r,line:seq.slice(0,i+1).join(' '),side,lv,uses:0,page:lib.ecoData[fen].name});want.get(k).uses++;}}});
const jobs=[...want.values()];console.log('pages',N,'ways',ways,'unique learner moves',jobs.length);
const v=JSON.parse(require('child_process').execSync('git -C /home/user/chess-opening-explorer show origin/feat/exp-engine-verdicts:api/data/engine-verdicts.json',{maxBuffer:1e8})).positions;
const key=f=>f.split(' ').slice(0,3).join(' ')+' -';
const cov=jobs.filter(j=>{const e=v[j.fen.split(' ').slice(0,4).join(' ')]||v[key(j.fen)];return e&&e.moves&&j.san in e.moves}).length;
console.log('already judged by #284:',cov);
const end=Date.now()+SEC*1000;let next=0;
async function worker(){const p=spawn('/usr/games/stockfish');let buf='',wt;p.stdout.on('data',d=>{buf+=d;if(wt&&buf.includes(wt.t)&&buf.endsWith('\n')){const o=buf,w=wt;buf='';wt=null;w.r(o)}});
 const ask=(c,t)=>new Promise(r=>{wt={t,r};p.stdin.write(c+'\n')});await ask('uci','uciok');
 const cp=o=>{const m=[...o.matchAll(/score (cp|mate) (-?\d+)/g)].pop();return m[1]==='cp'?+m[2]:Math.sign(+m[2])*10000};
 while(next<jobs.length&&Date.now()<end){const j=jobs[next++];const mv=new lib.Chess(j.fen).move(j.san);const u=mv.from+mv.to+(mv.promotion||'');
  const a=await ask(`position fen ${j.fen}\ngo depth ${D}`,'bestmove');j.best=a.match(/bestmove (\S+)/)[1];j.top=cp(a);
  j.cp=j.best===u?j.top:cp(await ask(`position fen ${j.fen}\ngo depth ${D} searchmoves ${u}`,'bestmove'));j.loss=Math.max(0,j.top-j.cp)}
 p.stdin.end('quit\n')}
Promise.all([1,2,3].map(worker)).then(()=>{const d=jobs.filter(j=>j.loss!==undefined);console.log('judged',d.length);
 for(const t of[30,50,100,150])console.log('loss >=',t,d.filter(j=>j.loss>=t).length,'| and worse than -100 after:',d.filter(j=>j.loss>=t&&j.cp<=-100).length);
 d.sort((a,b)=>b.loss-a.loss).slice(0,25).forEach(j=>console.log(j.loss,j.cp,'r'+j.rank,'x'+j.uses,j.side,j.lv,j.line,'(best',j.best+')'));});
