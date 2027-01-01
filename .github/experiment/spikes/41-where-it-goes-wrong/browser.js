const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const S=process.argv[2];
http.createServer((q,r)=>{const f=path.join(S,'www',q.url==='/'?'index.html':path.basename(q.url)); r.setHeader('content-type',f.endsWith('wasm')?'application/wasm':f.endsWith('js')?'text/javascript':'text/html'); fs.createReadStream(f).on('error',()=>r.end()).pipe(r)}).listen(4555);
(async()=>{const b=await chromium.launch(); 
 await Promise.all([['desktop',1,'012'],['phone-like, 4x slower',4,'014']].map(async([nm,rate,pl])=>{
  const d=JSON.parse(fs.readFileSync(`${S}/parsed/${pl}.json`)); const G=d.games.slice(0,100).filter(g=>g.end);
  const pg=await b.newPage(); await pg.goto('http://localhost:4555/'); 
  const o=await pg.evaluate(async({G,rate})=>{
   const w=new Worker('/stockfish-19-lite-single.js'); let cb; w.onmessage=e=>cb&&cb(String(e.data)); const t0=performance.now();
   const ev=k=>new Promise(r=>{let sc=0; cb=l=>{const m=l.match(/score (cp|mate) (-?\d+)/); if(m&&!l.includes('bound')) sc=m[1]==='cp'?+m[2]:(+m[2]>0?1e4:-1e4); if(l.startsWith('bestmove')) r(sc)}; w.postMessage('position fen '+k+' 0 1'); w.postMessage('go depth 10')});
   await ev('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'); const ready=performance.now()-t0;
   const W=x=>100/(1+Math.exp(-0.00368208*x)); let n=0,found=0,evs=0; const t1=performance.now(); let first=null;
   const bad=[]; for(const g of G){evs++; const c=await ev(g.end)*(g.end.split(' ')[1]==='w'?1:-1)*(g.w?1:-1); if(c<=-300) bad.push(g)}
   const t2=performance.now();
   for(const g of bad){const ks=[...g.p.map(x=>x[0]),g.end]; for(let j=g.w?0:1;j<24;j+=2){evs+=2; const a=await ev(ks[j]),c=await ev(ks[j+1]); if(W(a)-W(-c)>=15){found++; first??=performance.now()-t1; break}}}
   return {ready:Math.round(ready),games:G.length,collapsed:bad.length,found,evs,pass1_s:(t2-t1)/1000,total_s:(performance.now()-t1)/1000}
  },{G,rate}); console.log(nm,JSON.stringify(o),rate>1?`x${rate} => ~${Math.round(o.total_s*rate)} s`:'');
 })); await b.close(); process.exit()})();
