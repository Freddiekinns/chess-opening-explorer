# Does the site's own level data agree with the engine about these repeated mistakes?
# And how much is left when only named positions, with that agreement, are used?
import json,glob,statistics as st
from collections import Counter
exec(open('src/mist.py').read().split("print('players'")[0])
B={}
for f in glob.glob('/home/user/main/api/data/position-stats/*.json'):
    for k,v in json.load(open(f))['positions'].items():
        b={}
        for n,x in ((n,x) for n,x in (v.get('bands') or {}).items() if x):
            b[n]={m['san']:((m['w'],m['b'],m['d'],m['g'])) for m in x['moves']}
        B[' '.join(k.split(' ')[:4])]=b
print('positions with stats',len(B),'bands',Counter(n for b in B.values() for n in b))
import subprocess
def band(r): r+=250; return 'u1400' if r<1400 else '1400' if r<1800 else '1800' if r<2200 else '2200' # chess.com to Lichess, roughly
def sc(m,w): return ((m[0] if w else m[1])+m[2]/2)/m[3]
def uci(k,san):
    return None
def verdict(k,u,san,w,r):
    b=B.get(k,{}).get(band(r)); 
    if not b: return None
    bm=E[k].get('bsan'); m,x=b.get(san),b.get(bm)
    if not m or not x or m[3]<50 or x[3]<50: return None
    se=(.25/m[3]+.25/x[3])**.5
    d=sc(x,w)-sc(m,w); return d,d/se
# san of best move
import os
if not any('bsan' in e for e in E.values()) and os.path.exists('bsan.json'):
    for k,v in json.load(open('bsan.json')).items():
        if k in E: E[k]['bsan']=v
for th in (5,10):
  for N in (100,200):
    r=[];one=0;onen=0;onea=0;nd=0;tot=0
    for p in P:
        a=moves(p['games'][:N]); f=[];n=[];g=[]
        for (k,u),v in a.items():
            if len(v)>=3 and (drop(k,u) or 0)>=th:
                tot+=1; f.append(1)
                if k in named: n.append(1)
                q=verdict(k,u,v[0][2],k.split()[1]=='w',p['rating'])
                if q is None: nd+=1
                else:
                    r.append(q)
                    if q[1]>=2: g.append(1)
        one+=bool(f);onen+=bool(n);onea+=bool(g)
    print(f'drop>={th}, last {N}: {tot} mistakes, level data for {len(r)}; engine move scores better at the level in {sum(d>0 for d,_ in r)}, clearly (2 s.e.) in {sum(z>=2 for _,z in r)}, clearly worse in {sum(z<=-2 for _,z in r)}, mean {100*st.mean(d for d,_ in r):.1f} pts | players with any {one}, in a named position {onen}, and the level agrees clearly {onea}, of {len(P)}')
