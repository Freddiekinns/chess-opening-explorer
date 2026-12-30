const R='/home/user/ob/packages/api/src/services/';
const eco=require(R+'eco-service');const pop=require(R+'popularity-stats-service');const band=require(R+'band-stats-service');
const {lineChoices}=require(R+'line-choices-service');
const E=(eco.loadECOData?eco:new eco()).loadECOData();
const gamesAt=(f,l)=>l==='all'?(pop.getStatsForFen(f)?.games_analyzed??0):(band.forFen(f,l)?.g??0);
const src={ecoData:E,gamesAt};
const fenOf=m=>Object.entries(E).filter(([f,o])=>o.moves.replace(/\d+\.+/g,' ').trim().split(/\s+/).join(' ')===m)[0][0];
module.exports={E,src,fenOf,gamesAt,lineChoices};
if(require.main===module)for(const [m,s] of [['e4','white'],['e4','black'],['e4 c5','black'],['e4 c5','white'],['e4 e6','black'],['e4 c6','black'],['e4 e5','white'],['e4 e5 Nf3 Nc6 Bc4','white'],['d4 d5 c4','white'],['d4 d5 Bf4','white'],['d4','white'],['d4 Nf6 c4 g6','black'],['e4 e5 Nc3','white'],['e4 c5 c3','white']])for(const l of ['all','u1400']){const r=lineChoices(src,fenOf(m),s,l);console.log('\n##',m,s,l);if(!r){console.log('none');continue}for(const g of ['yours','theirs'])console.log(' '+g+':',r[g].map(x=>`${x.name} ${(x.share*100).toFixed(1)}% [${x.moves.slice(m.split(' ').length).join(' ')}]`).join('\n    '))}
