import re
src=open('src/level.py').read().split('for th in (5,10):')[0]; exec(src)
import sys
N=int(sys.argv[1])
for i,p in enumerate(P):
    a=moves(p['games'][:N]); L=[]
    for (k,u),v in a.items():
        d=drop(k,u)
        if len(v)>=3 and (d or 0)>=5 and k in named:
            w=k.split()[1]=='w'; q=verdict(k,u,v[0][2],w,p['rating'])
            if q and q[1]>=2:
                g=next(g for g in p['games'][:N] for y in g['p'] if y[0]==k); j=[y[0] for y in g['p']].index(k)
                L.append((len(v)*q[0],len(v),' '.join(y[1] for y in g['p'][:j]),v[0][2],E[k]['bsan'],round(d),round(100*q[0],1)))
    L.sort(reverse=True); print(i,p['cls'],p['rating'],'total gain /N games %.1f pts'%(sum(x[0] for x in L)));
    for x in L[:3]: print('    ',x[1:],)
