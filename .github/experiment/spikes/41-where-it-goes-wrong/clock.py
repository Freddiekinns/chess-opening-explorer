# (c) Does thinking time show where a player stops knowing the line?
import json,glob,sys,statistics as st,math
from collections import defaultdict,Counter
P=[json.load(open(f)) for f in sorted(glob.glob(sys.argv[1]+'/*.json'))]
byvisit=defaultdict(list); pair=[]; firstp=[]; rec=Counter(); ex=[]
for pi,p in enumerate(P):
    G=p['games'][::-1] # oldest first
    own=[[ (i,k,u,max(0,t)) for i,(k,s,u,t) in enumerate(g['p']) if (i%2==0)==g['w'] and i>1] for g in G]
    base=st.median([t for g in own for *_,t in g]) or .5
    seen=Counter(); half=len(G)//2; A=defaultdict(list);B=defaultdict(list); pauses=defaultdict(int); vis=Counter()
    for gi,g in enumerate(own):
        long=G[gi]['base']
        thr=max(long/60,4*base) # a pause: 1/60 of the clock (5 s in 5 min, 10 s in 10) and 4x own usual
        fp=None
        for i,k,u,t in g:
            seen[k]+=1; n=seen[k]; byvisit[('1' if n==1 else '2-3' if n<4 else '4-9' if n<10 else '10+', 'ply<12' if i<12 else 'ply12+')].append((t>=thr,t/base))
            (A if gi<half else B)[k].append(t); vis[k]+=1
            if t>=thr:
                pauses[k]+=1
                if fp is None: fp=i
        firstp.append((p['rating'],fp))
    for k in A:
        if len(A[k])>=4 and len(B.get(k,[]))>=4: pair.append((math.log(st.median(A[k])/base+.1),math.log(st.median(B[k])/base+.1)))
    n=sum(1 for k in vis if vis[k]>=5 and pauses[k]/vis[k]>=.4); ex.append(n)
for k in sorted(byvisit): v=byvisit[k]; print(k,len(v),'pause %.1f%%'%(100*sum(a for a,_ in v)/len(v)),'median x usual %.2f'%st.median(b for _,b in v))
xs,ys=zip(*pair); print('split-half correlation of a position\'s think time',len(pair),round(st.correlation(xs,ys),2))
f=[x for _,x in firstp if x is not None]; print('games with a pause in first 24 plies',round(100*len(f)/len(firstp)),'% median own move no.',st.median(f)/2+1 if f else None)
print('players with 1+ position met 5+ times where they pause 40%+:',sum(e>0 for e in ex),'of',len(ex),'median count',st.median(ex))
