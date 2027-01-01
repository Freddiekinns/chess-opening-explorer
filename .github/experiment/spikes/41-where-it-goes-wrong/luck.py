# (a) Is the opening with the lowest win rate still the worst in the next games?
import json,glob,sys,random
from collections import defaultdict
P=[json.load(open(f)) for f in sorted(glob.glob(sys.argv[1]+'/*.json'))]
N=int(sys.argv[2]) if len(sys.argv)>2 else 100; LATER=int(sys.argv[3]) if len(sys.argv)>3 else 200
random.seed(1)
def boot(xs):
    if not xs: return None
    m=sorted(sum(random.choices(xs,k=len(xs)))/len(xs) for _ in range(2000)); return round(100*sum(xs)/len(xs),1),round(100*m[50],1),round(100*m[1949],1)
for label,kf in (('family',lambda g:g['f']),('opening',lambda g:g['n'])):
  for mn in (3,5,10):
    res={k:[] for k in('worst_then','worst_later','best_then','best_later','most_later')}; still=[];bottom=0;sides=0
    for p in P:
        g=p['games'] # newest first
        later,rep=g[:LATER],g[LATER:LATER+N]
        for w in(True,False):
            a=defaultdict(list);b=defaultdict(list)
            for x in rep:
                if x['w']==w and kf(x): a[kf(x)].append(x['s'])
            for x in later:
                if x['w']==w and kf(x): b[kf(x)].append(x['s'])
            e={k:sum(v)/len(v) for k,v in a.items() if len(v)>=mn}
            if len(e)<2: continue
            sides+=1
            allb=[y for v in b.values() for y in v]; alla=[y for v in a.values() for y in v]
            lo=min(e,key=lambda k:(e[k],-len(a[k]))); hi=max(e,key=lambda k:(e[k],len(a[k])))
            for nm,k in(('worst',lo),('best',hi)):
                ra=[y for q,v in a.items() if q!=k for y in v]; rb=[y for q,v in b.items() if q!=k for y in v]
                if len(b[k])>=3 and ra and rb:
                    res[nm+'_then'].append(e[k]-sum(ra)/len(ra)); res[nm+'_later'].append(sum(b[k])/len(b[k])-sum(rb)/len(rb))
                    if nm=='worst': still.append(res['worst_later'][-1]<0)
    print(label,'min',mn,'sides',sides,'n',len(still),'| worst then',boot(res['worst_then']),'later',boot(res['worst_later']),'| best then',boot(res['best_then']),'later',boot(res['best_later']),'| still below own average',round(100*sum(still)/max(1,len(still))),'%')
