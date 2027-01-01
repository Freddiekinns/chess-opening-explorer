# If an opening's win rate was X points below the player's average, how far below is it next time? (0 = pure luck, 1 = all real)
import json,glob,random,statistics as st
from collections import defaultdict
P=[json.load(open(f)) for f in sorted(glob.glob('parsed/*.json'))]
for mn in (3,5,10,20):
    R=defaultdict(list); 
    for pi,p in enumerate(P):
        for w in(True,False):
            G=[x for x in p['games'] if x['f'] and x['w']==w]; h=len(G)//2
            if h<10: continue
            A,Bb=defaultdict(list),defaultdict(list); [A[x['f']].append(x['s']) for x in G[h:]]; [Bb[x['f']].append(x['s']) for x in G[:h]]
            ma,mb=st.mean(x['s'] for x in G[h:]),st.mean(x['s'] for x in G[:h])
            for k in A:
                if len(A[k])>=mn and len(Bb.get(k,[]))>=mn: R[pi].append((st.mean(A[k])-ma,st.mean(Bb[k])-mb))
    def sl(rs): return sum(a*b for a,b in rs)/sum(a*a for a,_ in rs)
    ks=list(R); allr=[r for k in ks for r in R[k]]
    if len(allr)<8: continue
    random.seed(3); o=sorted(sl([r for k in random.choices(ks,k=len(ks)) for r in R[k]] or [(1,0)]) for _ in range(500))
    print(f'min {mn} games each half: {len(allr)} openings, {len(ks)} players, carries over {sl(allr):.2f} [{o[12]:.2f}, {o[487]:.2f}]')
