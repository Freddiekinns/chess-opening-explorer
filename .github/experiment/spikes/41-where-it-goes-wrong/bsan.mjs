import fs from 'fs'; import {createRequire} from 'module'; const {Chess}=createRequire(process.env.ROOT+'/package.json')('chess.js');
const o={}; for(const l of fs.readFileSync('cache.jsonl','utf8').trim().split('\n')){const d=JSON.parse(l); try{const c=new Chess(d.k+' 0 1'); o[d.k]=c.move({from:d.bm.slice(0,2),to:d.bm.slice(2,4),promotion:d.bm[4]}).san}catch{}}
fs.writeFileSync('bsan.json',JSON.stringify(o)); console.log(Object.keys(o).length)
