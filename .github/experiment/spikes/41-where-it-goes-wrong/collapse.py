# Games a player was 3+ pawns down in after 12 moves: which move did it? Cached, resumable.
import json,glob,subprocess,threading,queue,os,time,sys,math,random
C={}
for l in open('m12.jsonl'): d=json.loads(l); C[d['k']]=d['c']
c='collapse2.jsonl'; done=set()
if os.path.exists(c): done={tuple(json.loads(l)['id']) for l in open(c)}
W=lambda x:100/(1+math.exp(-0.00368208*x)); jobs=[]
for f in sorted(glob.glob('parsed/*.json')):
    n=0
    for i,g in enumerate(json.load(open(f))['games']):
        if g.get('end') in C and C[g['end']]*(1 if g['w'] else -1)<=-300:
            n+=1
            if n>12: break
            if (f,i) not in done: jobs.append((f,i,g))
random.seed(4); random.shuffle(jobs); print('jobs',len(jobs)); q=queue.Queue(); [q.put(j) for j in jobs]; out=open(c,'a'); L=threading.Lock(); end=time.time()+float(sys.argv[1])
def work():
    p=subprocess.Popen(['/usr/games/stockfish'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
    def ev(k):
        p.stdin.write(f'position fen {k} 0 1\ngo depth 10\n'); sc=0
        for l in p.stdout:
            if ' score ' in l and 'bound' not in l:
                w=l.split(); i=w.index('score'); v=int(w[i+2]); sc=v if w[i+1]=='cp' else (10000 if v>0 else -10000)
            if l.startswith('bestmove'): return sc,l.split()[1]
    while time.time()<end:
        try: f,i,g=q.get_nowait()
        except queue.Empty: break
        ks=[x[0] for x in g['p']]+[g['end']]; r=dict(id=(f,i),ply=None)
        for j in range(0 if g['w'] else 1,24,2):
            a,bm=ev(ks[j]); b,rep=ev(ks[j+1]); d=W(a)-W(-b)
            if a>=-100 and -b<=-150 and d>=15: r=dict(id=(f,i),ply=j,drop=round(d),k=ks[j],san=g['p'][j][1],bm=bm,reply=rep,nk=ks[j+1],think=g['p'][j][3],usual=sorted(x[3] for q,x in enumerate(g['p']) if q%2==j%2 and q>1)[5],base=g['base'],s=g['s'],mate=b>=10000,named=None)
        with L: out.write(json.dumps(r)+'\n'); out.flush()
    p.stdin.write('quit\n')
T=[threading.Thread(target=work) for _ in range(3)]; [t.start() for t in T]; [t.join() for t in T]; print('left',q.qsize())
