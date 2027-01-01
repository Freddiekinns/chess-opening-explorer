# Are the one-clear-mistake verdicts right? Re-judged at depth 17.
import json,subprocess,threading,queue,math,random
B=[r for r in map(json.loads,open('collapse2.jsonl')) if r['ply'] is not None]; random.seed(5); B=random.sample(B,90)
W=lambda x:100/(1+math.exp(-0.00368208*x)); q=queue.Queue(); [q.put(r) for r in B]; o=[]
def work():
    p=subprocess.Popen(['/usr/games/stockfish'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
    def ev(k):
        p.stdin.write(f'position fen {k} 0 1\ngo depth 17\n'); sc=0
        for l in p.stdout:
            if ' score ' in l and 'bound' not in l:
                w=l.split(); i=w.index('score'); v=int(w[i+2]); sc=v if w[i+1]=='cp' else (10000 if v>0 else -10000)
            if l.startswith('bestmove'): return sc
    while 1:
        try: r=q.get_nowait()
        except queue.Empty: break
        o.append(W(ev(r['k']))-W(-ev(r['nk'])))
    p.stdin.write('quit\n')
T=[threading.Thread(target=work) for _ in range(3)]; [t.start() for t in T]; [t.join() for t in T]
print('of',len(o),'still a 10+ point mistake at depth 17:',sum(x>=10 for x in o),'; under 5:',sum(x<5 for x in o))
