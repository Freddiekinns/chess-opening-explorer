// Spike 31: what the per-band move data supports. Reads shards + ECO names.
const fs=require('fs'),path=require('path');
const D='api/data';
const names={};
for(const f of fs.readdirSync(D+'/eco')){const j=JSON.parse(fs.readFileSync(path.join(D,'eco',f)));for(const[k,v] of Object.entries(j))names[k.split(' ').slice(0,4).join(' ')]=v.name;}
const pos={};
for(const f of fs.readdirSync(D+'/position-stats')){const j=JSON.parse(fs.readFileSync(path.join(D,'position-stats',f)));Object.assign(pos,j.positions);}
const key=f=>f.split(' ').slice(0,4).join(' ');
const MIN=300;
let n=0,named=0,topShare=[],differ=[],differBetter=[],cover3=[];
const pct=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]};
const score=(m,white)=> (white?(m.w+m.d/2):(m.b+m.d/2))/m.g;
for(const[fen,v] of Object.entries(pos)){
  const lo=v.bands&&(v.bands['u1400']||v.bands['1400']), hi=v.bands&&v.bands['2200'];
  if(!lo||lo.g<MIN||!lo.moves?.length)continue; n++;
  const isNamed=!!names[key(fen)]; if(isNamed)named++;
  const white=fen.split(' ')[1]==='w';
  const tot=lo.moves.reduce((s,m)=>s+m.g,0);
  topShare.push(lo.moves[0].g/tot);
  cover3.push(lo.moves.slice(0,3).reduce((s,m)=>s+m.g,0)/tot);
  if(hi&&hi.g>=100&&hi.moves?.length){
    if(hi.moves[0].san!==lo.moves[0].san){
      const loTop=lo.moves[0], hiAtLo=lo.moves.find(m=>m.san===hi.moves[0].san);
      const d={fen,name:names[key(fen)]||null,lo:loTop.san,hi:hi.moves[0].san,loShare:+(loTop.g/tot).toFixed(2),hiShareAtLo:hiAtLo?+(hiAtLo.g/tot).toFixed(2):0,loScore:+score(loTop,white).toFixed(3),hiScoreAtLo:hiAtLo&&hiAtLo.g>=50?+score(hiAtLo,white).toFixed(3):null,g:lo.g};
      differ.push(d);
      if(d.hiScoreAtLo!=null&&d.hiScoreAtLo-d.loScore>=0.04)differBetter.push(d);
    }
  }
}
const out={positions_with_300plus_low_band_games:n,of_which_named:named,
 top_move_share:{p25:pct(topShare,.25),median:pct(topShare,.5),p75:pct(topShare,.75),share_under_50pct:topShare.filter(x=>x<.5).length/n},
 top3_cover:{p25:pct(cover3,.25),median:pct(cover3,.5)},
 top_differs_low_vs_2200:differ.length, named_differs:differ.filter(d=>d.name).length,
 differs_and_2200_move_scores_4pts_better_at_low_band:differBetter.length,
 named_of_those:differBetter.filter(d=>d.name).length,
 examples:differBetter.filter(d=>d.name).sort((a,b)=>b.g-a.g)};
console.log(JSON.stringify(out,null,1));
