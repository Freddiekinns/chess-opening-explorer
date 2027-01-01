// A real player's last 100 games as an unnamed sample report, with the move that lost each opening.
import fs from 'fs'; import {spawn} from 'child_process'; import {createRequire} from 'module';
const AN='/home/user/an',S=process.argv[2],id=process.argv[3]; const require=createRequire(AN+'/package.json'); const {Chess}=require('chess.js');
const {buildOpeningsMap}=await import(AN+'/packages/shared/dist/utils/pgn-utils.js'); const {analyseGames}=await import(AN+'/packages/shared/dist/utils/personal-analysis.js');
const ops=[]; for(const f of fs.readdirSync(AN+'/api/data/eco').filter(f=>/^eco[A-E]\.json$/.test(f))) for(const [fen,o] of Object.entries(JSON.parse(fs.readFileSync(`${AN}/api/data/eco/${f}`)))) ops.push({fen,name:o.name,eco:o.eco,moves:o.moves||'',family_id:o.family_id});
const raw=JSON.parse(fs.readFileSync(`${S}/raw/${id}.json`)).games.slice(0,100), par=JSON.parse(fs.readFileSync(`${S}/parsed/${id}.json`)).games;
const pgns=raw.map(g=>{const r=g.res==='win'?(g.w?'1-0':'0-1'):g.ores==='win'?(g.w?'0-1':'1-0'):'1/2-1/2'; return `[Event "x"]\n[White "${g.w?'Player':'Opponent'}"]\n[Black "${g.w?'Opponent':'Player'}"]\n[Result "${r}"]\n\n${g.pgn.replace(/\{[^}]*\}/g,'').replace(/\d+\.\.\./g,'').replace(/\s+/g,' ')}`});
const dashboard=await analyseGames(pgns,'Player',buildOpeningsMap(ops),{yieldEvery:0});
const p=spawn('/usr/games/stockfish'); let buf='',cb=()=>{}; p.stdout.on('data',d=>{buf+=d; let i; while((i=buf.indexOf('\n'))>=0){cb(buf.slice(0,i)); buf=buf.slice(i+1)}});
const go=(fen,depth=16)=>new Promise(r=>{let sc=0,pv=[]; cb=l=>{const m=l.match(/score (cp|mate) (-?\d+).* pv (.*)/); if(m&&!l.includes('bound')){sc=m[1]==='cp'?+m[2]:(+m[2]>0?1e4:-1e4);pv=m[3].split(' ')} if(l.startsWith('bestmove')) r({sc,pv})}; p.stdin.write(`position fen ${fen}\ngo depth ${depth}\n`)});
const W=x=>100/(1+Math.exp(-0.00368208*x)); const times=new Set(raw.map(g=>g.t)); const slips=[];
const sans=(fen,pv,n)=>{const c=new Chess(fen); return pv.slice(0,n).map(u=>c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)};
for(const g of par.filter(g=>times.has(g.t)&&g.end)){
  const e=await go(g.end+' 0 1',10); const c=e.sc*(g.end.split(' ')[1]==='w'?1:-1)*(g.w?1:-1); if(c>-300) continue;
  const ks=[...g.p.map(x=>x[0]),g.end];
  let hit=null;
  for(let j=g.w?0:1;j<24;j+=2){const a=await go(ks[j]+' 0 1',12),b=await go(ks[j+1]+' 0 1',12); if(a.sc>=-100&&-b.sc<=-150&&W(a.sc)-W(-b.sc)>=15) hit=j}
  if(hit!=null){const j=hit,a=await go(ks[j]+' 0 1',18),b=await go(ks[j+1]+' 0 1',18);
    const n=new Chess(ks[j]+' 0 1').move(g.p[j][1]), m=new Chess(ks[j]+' 0 1').move({from:a.pv[0].slice(0,2),to:a.pv[0].slice(2,4),promotion:a.pv[0][4]});
    slips.push({side:g.w?'white':'black',opening:g.n,moves:g.p.slice(0,j).map(x=>x[1]),ply:j,fen:ks[j],played:n.san,pf:n.from,pt:n.to,best:m.san,bf:m.from,bt:m.to,reply:sans(ks[j+1]+' 0 1',b.pv,3),before:a.sc,after:-b.sc,s:g.s,think:g.p[j][3]})}
}
p.stdin.write('quit\n');
const same=slips.length; console.log(same,'slips'); slips.forEach(s=>console.log(s.side,Math.floor(s.ply/2)+1,s.opening,'| played',s.played,'best',s.best,'reply',s.reply.join(' '),s.before,'->',s.after,'result',s.s));
fs.writeFileSync(AN+'/packages/web/src/data/sample-reports/mock.json',JSON.stringify({id:'hikaru',label:'x',platform:'chess.com',username:'A club player, about 900',gamesRequested:100,generatedAt:'2026-12-31',dashboard,slips}));
