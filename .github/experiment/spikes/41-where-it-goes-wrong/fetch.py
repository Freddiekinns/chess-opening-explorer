# Public chess.com games of ordinary players. Raw data stays in the container.
import json,random,re,subprocess,sys,time,os,urllib.request
out=sys.argv[1]; want=int(sys.argv[2]); random.seed(19)
def get(u):
    for i in range(3):
        try:
            r=urllib.request.Request(u,headers={'User-Agent':'opening-research/1.0'})
            return json.load(urllib.request.urlopen(r,timeout=30))
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(20); continue
            return None
        except Exception: time.sleep(2)
B='https://api.chess.com/pub/'
names=[]
for c in ['GB','US','IN','DE','ES','CA','AU','FR']:
    d=get(B+f'country/{c}/players'); 
    if d: names+=[(c,n) for n in random.sample(d['players'],min(900,len(d['players'])))]
random.shuffle(names); got=0; tried=0
bands={0:0,1:0,2:0,3:0}
for c,n in names:
    if got>=want: break
    tried+=1
    s=get(B+f'player/{n}/stats')
    if not s: continue
    best=None
    for tc in ('rapid','blitz'):
        x=s.get('chess_'+tc)
        if x and 'last' in x:
            g=sum(x['record'].get(k,0) for k in('win','loss','draw'))
            if g>=300 and (not best or g>best[1]): best=(tc,g,x['last']['rating'])
    if not best or not 500<=best[2]<2100: continue
    b=min(3,max(0,(best[2]-500)//400))
    if bands[b]>=want/4+8: continue
    a=get(B+f'player/{n}/games/archives')
    if not a: continue
    games=[]
    for u in reversed(a['archives'][-30:]):
        d=get(u) or {'games':[]}
        for g in reversed(d['games']):
            if g.get('rules')=='chess' and g.get('time_class')==best[0] and g.get('rated') and 'pgn' in g:
                w=g['white']['username'].lower()==n.lower()
                me,op=(g['white'],g['black']) if w else (g['black'],g['white'])
                games.append(dict(w=w,r=me['rating'],o=op['rating'],res=me['result'],ores=op['result'],t=g['end_time'],tc=g['time_control'],pgn=g['pgn'].split('\n\n',1)[-1]))
        if len(games)>=400: break
    if len(games)<300: continue
    bands[b]+=1
    json.dump(dict(cls=best[0],rating=best[2],games=games[:400]),open(f'{out}/{got:03d}.json','w')); got+=1
    print(got,tried,bands,flush=True)
