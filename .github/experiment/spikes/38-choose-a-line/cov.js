const {E,src,gamesAt,lineChoices}=require('./s3');const fs=require('fs');
const plies=m=>m.replace(/\d+\.+/g,' ').trim().split(/\s+/).filter(Boolean);
const top=Object.entries(E).map(([f,o])=>({f,name:o.name,s:plies(o.moves),g:gamesAt(f,'all')})).sort((a,b)=>b.g-a.g).slice(0,300);
let short=0,two=0,one=0,none=0,g=0,gs=0,g2=0;const ex={none:[],one:[]};const offers=new Map();
for(const p of top)for(const side of ['white','black']){const own=p.s.filter((_,i)=>(i%2===0)===(side==='white')).length;g+=p.g;if(own>=4)continue;short++;gs+=p.g;
 const r=lineChoices(src,p.f,side,'all');const n=r?r.yours.length+r.theirs.length:0;
 for(const o of r?r.yours:[]){offers.set(o.moves.join(' ')+'|'+side,o.name)}
 if(n>=2){two++;g2+=p.g}else if(n===1){one++;ex.one.push(p.name+' '+side)}else{none++;ex.none.push(p.name+' '+side)}}
console.log({pagesSides:600,short,two,one,none,shareShortByGames:gs/g,ofThoseChoice:g2/gs,offers:offers.size});
console.log('none',ex.none.slice(0,25).join('; '));console.log('one',ex.one.slice(0,20).join('; '));
fs.writeFileSync('/tmp/s/offers.json',JSON.stringify([...offers]));
