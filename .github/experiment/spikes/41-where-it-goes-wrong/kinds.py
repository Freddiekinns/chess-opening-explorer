import json,statistics as st
from collections import Counter
R=[json.loads(l) for l in open('collapse2.jsonl')]; B=[r for r in R if r['ply'] is not None]
named=set(json.load(open('named.json')))
def piece(k,sq):
    row=k.split()[0].split('/')[8-int(sq[1])]; x=0
    for ch in row:
        if ch.isdigit(): x+=int(ch)
        else:
            if x==ord(sq[0])-97: return ch
            x+=1
kind=Counter(); mv=Counter()
for r in B:
    t=piece(r['nk'],r['reply'][2:4]); mine='w' if r['ply']%2==0 else 'b'
    if r['mate']: kind['allows mate']+=1
    elif t and t.lower() in 'nbrq': kind['a piece can be taken at once']+=1
    elif t: kind['a pawn is taken first']+=1
    else: kind['a quiet reply (fork, pin, trap)']+=1
print('collapsed games',len(R),'with one clear mistake',len(B),'| own move no. median',st.median(r['ply']//2+1 for r in B),'| position named',sum(r['k'] in named for r in B),'| kinds',dict(kind))
print('think on the mistake: median',st.median(r['think'] for r in B),'s, their usual in that game',st.median(r['usual'] for r in B),'| faster than usual',sum(r['think']<r['usual'] for r in B),'slower than 2x',sum(r['think']>2*max(.5,r['usual']) for r in B))
