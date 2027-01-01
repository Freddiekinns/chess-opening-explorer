# (b) Scores every own move a player made 3+ times in a position, against the engine's best. Cached, resumable.
import json,glob,sys,subprocess,threading,queue,os,time
from collections import Counter,defaultdict
parsed,cache,depth,secs=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
need=defaultdict(set)
for f in glob.glob(parsed+'/*.json'):
    c=Counter()
    for g in json.load(open(f))['games']:
        for i,(k,san,u,t) in enumerate(g['p']):
            if (i%2==0)==g['w']: c[(k,u)]+=1
    for (k,u),n in c.items():
        if n>=3: need[k].add(u)
done={}
if os.path.exists(cache):
    for l in open(cache):
        d=json.loads(l); done[d['k']]=d
todo=[k for k in need if k not in done or not need[k]<=set(done[k]['m'])]
print('positions',len(need),'todo',len(todo),flush=True)
q=queue.Queue(); [q.put(k) for k in todo]; out=open(cache,'a'); lock=threading.Lock(); end=time.time()+secs
def work():
    p=subprocess.Popen(['/usr/games/stockfish'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
    def s(x): p.stdin.write(x+'\n')
    s('setoption name Hash value 64')
    def go(k,mv=None):
        s(f'position fen {k} 0 1'); s(f'go depth {depth}'+(f' searchmoves {mv}' if mv else '')); sc=None
        for l in p.stdout:
            if ' score ' in l and 'bound' not in l:
                w=l.split(); i=w.index('score'); v=int(w[i+2]); sc=v if w[i+1]=='cp' else (10000-abs(v))*(1 if v>0 else -1)
            if l.startswith('bestmove'): return sc,l.split()[1]
    while time.time()<end:
        try: k=q.get_nowait()
        except queue.Empty: break
        s('ucinewgame'); b,bm=go(k); m={u:(b if u==bm else go(k,u)[0]) for u in need[k]}
        with lock: out.write(json.dumps(dict(k=k,b=b,bm=bm,m=m))+'\n'); out.flush()
    s('quit')
T=[threading.Thread(target=work) for _ in range(3)]; [t.start() for t in T]; [t.join() for t in T]
print('left',q.qsize())
