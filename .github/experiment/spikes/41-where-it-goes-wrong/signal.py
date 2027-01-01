# Which signal from a player's older games still holds in the newer ones, per opening family and side?
import json,glob,math,statistics as st,random,sys
from collections import defaultdict
MIN=int(sys.argv[1]) if len(sys.argv)>1 else 8
C={}
for l in open('m12.jsonl'): d=json.loads(l); C[d['k']]=d['c']
W=lambda c:1/(1+math.exp(-0.00368208*c))
L={}
def band(r): r+=250; return 'u1400' if r<1400 else '1400' if r<1800 else '1800' if r<2200 else '2200'
for f in glob.glob('/home/user/main/api/data/position-stats/*.json'):
    for k,v in json.load(open(f))['positions'].items():
        L[' '.join(k.split(' ')[:4])]={n:((x['w']+x['d']/2)/x['g']) for n,x in (v.get('bands') or {}).items() if x and x['g']>=200}
def level(g):
    b=band(g['r'])
    for k,*_ in reversed(g['p']):
        if b in L.get(k,{}): v=L[k][b]; return v if g['w'] else 1-v
    return .5
def pause(g,thr):
    for i,(k,s,u,t) in enumerate(g['p']):
        if (i%2==0)==g['w'] and i>1 and t>=thr: return i//2+1
    return 13
rows=[];pl=set()
for pi,f in enumerate(sorted(glob.glob('parsed/*.json'))):
    G=[x for x in json.load(open(f))['games'] if x['f']]
    for w in(True,False):
        h=[x for x in G if x['w']==w]; n=len(h)//2; parts=[]
        for part in (h[n:],h[:n]): # older, newer
            if not part: break
            own=[t for x in part for i,(*_,t) in enumerate(x['p']) if (i%2==0)==w and i>1]; thr=max(part[0]['base']/60,4*(st.median(own) or .5)) if own else 9
            sig=[lambda x:x['s'],lambda x:None if x.get('end') not in C else (W(C[x['end']]) if w else 1-W(C[x['end']])),level,lambda x:pause(x,thr)]
            d=defaultdict(lambda:[[],[],[],[]]); tot=[[],[],[],[]]
            for x in part:
                for i,s in enumerate(sig):
                    v=s(x)
                    if v is not None: d[x['f']][i].append(v); tot[i].append(v)
            parts.append({k:[st.mean(v[i])-st.mean(tot[i]) for i in range(4)] for k,v in d.items() if all(len(q)>=MIN*.7 for q in v) and len(v[0])>=MIN})
        if len(parts)<2: continue
        for k in parts[0]:
            if k in parts[1]: rows.append((pi,parts[0][k],parts[1][k])); pl.add(pi)
def corr(i,j,R): return st.correlation([r[1][i] for r in R],[r[2][j] for r in R])
def ci(i,j):
    random.seed(2); by=defaultdict(list); [by[r[0]].append(r) for r in rows]; ks=list(by); o=[]
    for _ in range(400): o.append(corr(i,j,[r for k in random.choices(ks,k=len(ks)) for r in by[k]]))
    o.sort(); return f'{corr(i,j,rows):.2f} [{o[10]:.2f}, {o[389]:.2f}]'
N=['win rate','engine after move 12','level average of the line','move of first pause']
print('min',MIN,'players',len(pl),'openings',len(rows))
for i in range(4): print('  ',N[i],'| repeats itself',ci(i,i),'| says the later win rate',ci(i,0),'| says the later move-12 score',ci(i,1))
