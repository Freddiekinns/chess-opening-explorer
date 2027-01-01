const {chromium}=require('playwright'); const O=process.argv[2];
(async()=>{const b=await chromium.launch(); const errs=new Set();
 const jobs=[['phone-list',390,844,'',true],['phone-ask',390,844,'?slip=3'],['phone-shown',390,844,'?slip=3&shown'],['computer-list',1280,800,'?tab=slips'],['computer-ask',1280,800,'?tab=slips&slip=3'],['computer-shown',1280,800,'?tab=slips&slip=3&shown']];
 await Promise.all(jobs.map(async([n,w,h,q,list])=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:w<500,isMobile:w<500}); p.on('pageerror',e=>errs.add(e.message));
  await p.goto('http://localhost:3100/analyse'+q); await p.getByRole('button',{name:'Hikaru Nakamura'}).click({timeout:20000}); await p.waitForTimeout(2500);
  if(w<500){ await p.evaluate(list=>{const e=list?[...document.querySelectorAll('h3')].find(x=>x.textContent==='Where it went wrong'):document.querySelector('h2'); window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80)},list); await p.waitForTimeout(400)}
  await p.screenshot({path:`${O}/${n}.png`}); await p.close()}));
 console.log([...errs]); await b.close()})();
