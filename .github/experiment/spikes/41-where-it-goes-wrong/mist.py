# (b) Do players repeat opening mistakes, does it cost them, and does the win rate find them?
import json,glob,sys,math,statistics as st
from collections import defaultdict,Counter
P=[json.load(open(f)) for f in sorted(glob.glob('parsed/*.json'))]
E={}
for l in open('cache.jsonl'): d=json.loads(l); E[d['k']]=d
named=set(json.load(open('named.json'))); ver=json.load(open('verdicts.json')); vk={' '.join(k.split(' ')[:4]) for k in (ver.get('positions') or ver)}
W=lambda c: 100/(1+math.exp(-0.00368208*c))
def drop(k,u):
    e=E.get(k); return None if not e or u not in e['m'] else W(e['b'])-W(e['m'][u])
def moves(G):
    a=defaultdict(list)
    for g in G:
        for i,(k,s,u,t) in enumerate(g['p']):
            if (i%2==0)==g['w']: a[(k,u)].append((g['s'],i,s,t))
    return a
print('players',len(P),'bands',Counter(min(3,(p['rating']-500)//400) for p in P))
for N in (100,200,400):
    for th in (5,10):
        per=[];pl=[]
        for p in P:
            a=moves(p['games'][:N]); m=[x for x,v in a.items() if len(v)>=3 and (drop(*x) or 0)>=th]; per.append(len(m)); pl+=[a[x][0][1] for x in m]
        bands=defaultdict(list)
        for p,n in zip(P,per): bands[min(3,(p['rating']-500)//400)].append(n>0)
        print(f'last {N} games, drop>={th}: players with one {sum(n>0 for n in per)}/{len(P)}, median {st.median(per)}, median own move no. {st.median(pl)/2+1 if pl else None}', {k:f'{sum(v)}/{len(v)}' for k,v in sorted(bands.items())})
# persistence: found in games 200-400, looked up in the newest 200
for th in (5,10):
    met=again=tot=0; n=0; withm=[];rest=[]; better=[]
    for p in P:
        old,new=moves(p['games'][200:]),moves(p['games'][:200]); pos=defaultdict(list)
        for (k,u),v in new.items(): pos[k]+=[(u,x[0]) for x in v]
        mean=st.mean(g['s'] for g in p['games'])
        for x,v in old.items():
            if len(v)>=3 and (drop(*x) or 0)>=th:
                n+=1; c=pos.get(x[0],[])
                if c: met+=1; tot+=len(c); again+=sum(u==x[1] for u,_ in c)
        for x,v in moves(p['games']).items():
            if len(v)>=3 and drop(*x) is not None: (withm if drop(*x)>=th else rest).extend((y[0]-mean) for y in v)
    print(f'drop>={th}: found {n}, met again {met}, same mistake again {again}/{tot}; score vs own average with the mistake {100*st.mean(withm):.1f} ({len(withm)} games), other repeated moves {100*st.mean(rest):.1f}')
# would win rate have found them?
lowhit=lown=0; base=[0,0]; prec=Counter()
for p in P:
    a={x:v for x,v in moves(p['games'][:200]).items() if len(v)>=3 and v[0][1]>=2 and drop(*x) is not None}
    if len(a)<3: continue
    for x in a: base[1]+=1; base[0]+=drop(*x)>=5
    for x in sorted(a,key=lambda x:st.mean(y[0] for y in a[x]))[:3]: lown+=1; lowhit+=drop(*x)>=5
print(f'of each player\'s 3 lowest-scoring repeated moves, a mistake (>=5): {lowhit}/{lown}; of all repeated moves {base[0]}/{base[1]}')
# precompute: whose positions are known in advance
H=[set(),set()]; M=[[],[]]
for i,p in enumerate(P):
    a=moves(p['games'])
    for x,v in a.items():
        if len(v)>=3:
            H[i%2].add(x[0])
            if (drop(*x) or 0)>=5: M[i%2].append(x)
ms=M[0]+M[1]
print('mistakes',len(ms),'distinct',len(set(ms)),'position named',sum(x[0] in named for x in ms),'in #284',sum(x[0] in vk for x in ms),'position known from the other half',sum(x[0] in H[1] for x in M[0])+sum(x[0] in H[0] for x in M[1]))
if '-v' in sys.argv:
    c=Counter(ms)
    for (k,u),n in c.most_common(12): print(n,k,u,round(drop(k,u)),'best',E[k]['bm'])
# clock: are slow repeated moves worse?
sl=[];qk=[]
for p in P:
    a=moves(p['games']); 
    own=[y[3] for v in a.values() for y in v if y[1]>1]; md=st.median(own) or .5
    for x,v in a.items():
        if len(v)>=3 and v[0][1]>=4 and drop(*x) is not None:
            (sl if st.median(y[3] for y in v)>=2.5*md else qk).append(drop(*x)>=5)
print('mistake rate of repeated moves: slow',sum(sl),len(sl),'quick',sum(qk),len(qk))
