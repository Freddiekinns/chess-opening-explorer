# Quick engine score after 12 moves each, for every game. Cached, resumable.
import json,glob,subprocess,threading,queue,os,time,sys
done=set(); c='m12.jsonl'
if os.path.exists(c): done={json.loads(l)['k'] for l in open(c)}
ks={g['end'] for f in glob.glob('parsed/*.json') for g in json.load(open(f))['games'] if g.get('end')}
todo=[k for k in ks if k not in done]; print(len(ks),len(todo),flush=True)
q=queue.Queue(); [q.put(k) for k in todo]; out=open(c,'a'); L=threading.Lock(); end=time.time()+float(sys.argv[1])
def work():
    p=subprocess.Popen(['/usr/games/stockfish'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
    while time.time()<end:
        try: k=q.get_nowait()
        except queue.Empty: break
        p.stdin.write(f'position fen {k} 0 1\ngo depth 10\n'); sc=0
        for l in p.stdout:
            if ' score ' in l and 'bound' not in l:
                w=l.split(); i=w.index('score'); v=int(w[i+2]); sc=v if w[i+1]=='cp' else (10000 if v>0 else -10000)
            if l.startswith('bestmove'): break
        sc=sc if k.split()[1]=='w' else -sc
        with L: out.write(json.dumps(dict(k=k,c=sc))+'\n')
    p.stdin.write('quit\n')
T=[threading.Thread(target=work) for _ in range(3)]; [t.start() for t in T]; [t.join() for t in T]; print('left',q.qsize())
