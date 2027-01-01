# How much does the score after 12 moves say about the result, by level?
import json,glob,statistics as st
from collections import defaultdict
C={}
for l in open('m12.jsonl'): d=json.loads(l); C[d['k']]=d['c']
B=[('3+ worse',-1e9,-300),('1-3 worse',-300,-100),('level',-100,100),('1-3 better',100,300),('3+ better',300,1e9)]
for nm,lo,hi in(('all',0,9999),('<1000',0,1000),('1000+',1000,9999)):
    d=defaultdict(list)
    for f in glob.glob('parsed/*.json'):
        p=json.load(open(f))
        if not lo<=p['rating']<hi: continue
        for g in p['games']:
            if g.get('end') in C:
                c=C[g['end']]*(1 if g['w'] else -1)
                for b,x,y in B:
                    if x<=c<y: d[b].append(g['s']); break
    n=sum(map(len,d.values()))
    print(nm,n,{b:f'{100*len(d[b])/n:.0f}% of games, scores {100*st.mean(d[b]):.0f}' for b,*_ in B if d[b]})
