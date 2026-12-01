// Contact sheet: line end vs lenient-only puzzle (strict had none for the learner's side), Intermediate.
const fs=require('fs');const S=process.argv[2];
const pages=JSON.parse(fs.readFileSync(S+'/pages.json'));const st=JSON.parse(fs.readFileSync(S+'/bandout/1400-strict.json'));const le=JSON.parse(fs.readFileSync(S+'/bandout/1400-lenient.json'));
const sideOf=(name)=>{let side='white';for(const m of name.matchAll(/(Defen[cs]e|Declined|Accepted|Countergambit|Counterattack)|(Gambit|Attack|System|Opening)/g))side=m[1]?'black':'white';return side;};
const {Chess}=require(S+'/npm/node_modules/chess.js');
const P={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const board=(fen)=>{let h='<table>';fen.split(' ')[0].split('/').forEach((r,i)=>{h+='<tr>';let f=0;for(const ch of r){if(/\d/.test(ch)){for(let k=0;k<+ch;k++){h+=`<td class="${(i+f)%2?'d':'l'}"></td>`;f++;}}else{h+=`<td class="${(i+f)%2?'d':'l'}">${P[ch]}</td>`;f++;}}h+='</tr>';});return h+'</table>';};
const rows=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const cand=pages.filter(p=>{const sd=sideOf(p.name);return !(st[p.fen]?.[sd]?.length)&&le[p.fen]?.[sd]?.length;});
cand.sort(()=>rnd()-0.5);
for(const p of cand.slice(0,+process.argv[3]||12)){const sd=sideOf(p.name);const z=le[p.fen][sd][0];const c=new Chess();for(const m of p.moves.split(' '))c.move(m);
 rows.push(`<div class="row"><div><b>${p.name}</b> (${sd}) end<br>${board(c.fen())}</div><div>puzzle ${z.id} r${z.rating} move ${z.fen.split(' ')[5]}<br>${board(z.fen)}</div></div>`);}
console.error('lenient-only lines:',cand.length);
fs.writeFileSync(S+'/sheet.html',`<style>body{font:12px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:8px}.row{display:flex;gap:8px;border:1px solid #ccc;padding:4px}table{border-collapse:collapse}td{width:20px;height:20px;text-align:center;font-size:17px;padding:0}.l{background:#eed}.d{background:#9b8}</style>`+rows.join(''));
