const {chromium}=require('playwright');const {fenOf}=require('./s3');
const P={sic:['e4 c5','black'],ital:['e4 e5 Nf3 Nc6 Bc4','white'],qg:['d4 d5 c4','white'],naj:['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6','black'],fr:['e4 e6','black']};
const jobs=[];for(const [w,h,n] of [[390,844,'phone'],[1280,800,'desk']]){for(const a of ['a','b','c'])jobs.push(['sic',a,w,h,n]);for(const p of ['ital','qg','fr'])jobs.push([p,'a',w,h,n])}
(async()=>{const b=await chromium.launch();const run=async([p,a,w,h,n])=>{const [m,s]=P[p];const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:n==='phone'});const g=await c.newPage();const errs=[];g.on('pageerror',e=>errs.push(e.message));
 await g.goto(`http://localhost:3000/opening/${encodeURIComponent(fenOf(m))}?ask=${a}`);
 await g.getByRole('button',{name:'Practice',exact:true}).first().click();await g.waitForTimeout(1500);
 if(a==='b'){await g.getByRole('button',{name:'Watch the line'}).click();await g.waitForTimeout(3500)}
 const side=await g.evaluate(()=>document.body.innerText.match(/Practising as (\w+)/)?.[1]);
 await g.screenshot({path:`/tmp/s/shots/${p}-${a}-${n}.png`,fullPage:false});await g.screenshot({path:`/tmp/s/shots/${p}-${a}-${n}-full.png`,fullPage:true});
 console.log(p,a,n,side,errs.join('|'));
 if(p==='sic'&&a!=='c'){await g.getByRole('button',{name:a==='a'?/^Najdorf/:/^Smith-Morra/}).click();await g.waitForTimeout(2500);await g.screenshot({path:`/tmp/s/shots/after-${a}-${n}.png`});console.log(' after',decodeURIComponent(g.url()).slice(21,110))}
 await c.close()};
 for(let i=0;i<jobs.length;i+=3)await Promise.all(jobs.slice(i,i+3).map(j=>run(j).catch(e=>console.log(j.join(),e.message.slice(0,300)))));await b.close()})();
