#!/usr/bin/env python3
"""Align the script to the voiceover without any speech model (numpy + ffmpeg only).
Usage:  python3 studio/scripts/align.py ep7
Reads   episodes/ep7/script.txt  (the exact text you recorded, one paragraph per line)
        public/ep7/vo.mp3        (the voiceover file)
Writes  public/ep7/voice.wav, episodes/ep7/words.json
How: finds the pauses in the recording, matches them to the script's sentence breaks
(dynamic programming), then spreads words inside each phrase by syllables and snaps
word edges to the quietest moment nearby. Prints any sentence that had no pause.
"""
import numpy as np, re, json, sys, os, subprocess
ep = sys.argv[1]; ROOT = os.getcwd()
EPD = os.path.join(ROOT, "episodes", ep); PUB = os.path.join(ROOT, "public", ep)
mp3 = os.path.join(PUB, "vo.mp3")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp3, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", os.path.join(PUB, "voice.wav")], check=True)
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", mp3, "-ar", "16000", "-ac", "1", "-f", "s16le", "-"], check=True, capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
nfr = len(x) // 160
db = 20 * np.log10(np.sqrt((x[: nfr * 160].reshape(nfr, 160) ** 2).mean(1)) + 1e-6); FR = 100
text = open(os.path.join(EPD, "script.txt")).read()
toks = text.split()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def two(n): return ONES[n] if n < 20 else TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
def num(n):
    if n < 100: return two(n)
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + two(n % 100))
    return num(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + num(n % 1000))
def spoken(w):
    c = re.sub(r"[^0-9a-zA-Z']", "", w)
    m = re.fullmatch(r"(1[1-9]|20)(\d\d)s?", c)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        if a == 20 and b < 10: return "two thousand" + ("" if b == 0 else " " + ONES[b])
        return two(a) + " " + ("hundred" if b == 0 else ("oh " + ONES[b] if b < 10 else two(b)))
    if c.isdigit(): return num(int(c))
    return c.replace("'", "")
def syl(w):
    w=spoken(w).lower()
    n=0
    for part in re.split(r'[\s-]+',w):
        p=re.sub(r'[^a-z]','',part)
        if not p: continue
        g=re.findall(r'[aeiouy]+',p); c=len(g)
        if p.endswith('e') and not p.endswith(('le','ee')) and c>1: c-=1
        n+=max(1,c)
    return n
S=np.array([syl(t) for t in toks],float)
def punc(t):
    return 2 if t[-1] in '.?!' else 1 if t[-1]==',' else 0
P=[punc(t) for t in toks]
# silences
th=np.percentile(db,95)-38; sp=db>th; n=len(db)
sil=[];i=0
while i<n:
    if not sp[i]:
        j=i
        while j<n and not sp[j]: j+=1
        if j-i>=10: sil.append((i/FR,j/FR))
        i=j
    else: i+=1
start=np.argmax(sp)/FR; end=(n-np.argmax(sp[::-1]))/FR
sil=[s for s in sil if s[0]>start+0.05 and s[1]<end-0.05]
print('speech',start,end,'sil',len(sil))
# predicted timeline
pause=np.array([0.42 if p==2 else 0.18 if p==1 else 0 for p in P])
tot_pause=pause[:-1].sum(); rate=(end-start-tot_pause)/S.sum()
cum_end=start+np.cumsum(S*rate+np.r_[0,pause[:-1]]) # end of word j (before its following pause)
NB=len(toks)-1
INF=1e9
K=len(sil)
# dp[k][j]: silences 0..k-1 handled, last assigned boundary j (-1 none)
import functools
cost=np.full((K+1,NB+1),INF); back={}
cost[0][0]=0  # index j+1 offset: 0 means none assigned
for k in range(K):
    s0,s1=sil[k]; d=s1-s0
    skip=0.6 if d<0.2 else 4.0
    for jj in range(NB+1):
        c=cost[k][jj]
        if c>=INF: continue
        # skip this silence
        if c+skip<cost[k+1][jj]: cost[k+1][jj]=c+skip; back[(k+1,jj)]=(jj,None)
        for b in range(jj, NB):  # boundary after word b (b>=jj ensures increasing since jj is last+1)
            pt=cum_end[b]
            if pt-s0>6: break
            if s0-pt>6: continue
            pp=0 if P[b]==2 else 2.0 if P[b]==1 else 6.0
            cc=c+((s0-pt)/1.1)**2+pp
            if cc<cost[k+1][b+1]: cost[k+1][b+1]=cc; back[(k+1,b+1)]=(jj,b)
# require all period boundaries used? Choose best end
jj=int(np.argmin(cost[K])); k=K; assign={}
while k>0:
    pj,b=back[(k,jj)]
    if b is not None: assign[b]=sil[k-1]
    jj=pj; k-=1
print('assigned',len(assign),'cost',cost[K].min())
miss=[i for i in range(NB) if P[i]==2 and i not in assign]
print('sentence ends without pause:',[toks[i] for i in miss])
# build chunks
bounds=sorted(assign)
words=[]
prev_end_word=-1; seg_start=start
segs=[]
for b in bounds+[len(toks)-1]:
    s_end = assign[b][0] if b in assign else end
    segs.append((prev_end_word+1,b,seg_start,s_end))
    if b in assign: seg_start=assign[b][1]
    prev_end_word=b
for (a,b,t0,t1) in segs:
    w=S[a:b+1]; edges=t0+np.r_[0,np.cumsum(w)]/w.sum()*(t1-t0)
    # snap inner edges to local energy minima (+-70ms)
    for i in range(1,len(edges)-1):
        c=int(edges[i]*FR); lo,hi=max(c-7,0),min(c+8,n)
        edges[i]=(lo+int(np.argmin(db[lo:hi])))/FR
    for i in range(a,b+1):
        words.append({'w':toks[i],'start':round(float(edges[i-a]),3),'end':round(float(edges[i-a+1]),3)})
for i in range(1,len(words)):
    if words[i]['start']<words[i-1]['start']+0.05: words[i]['start']=round(words[i-1]['start']+0.05,3)
    words[i-1]['end']=min(words[i-1]['end'],words[i]['start']) if words[i-1]['end']>words[i]['start'] else words[i-1]['end']
json.dump({'total':round(float(len(db)/FR),3),'words':words},open(os.path.join(EPD,'words.json'),'w'),indent=0)
for b in bounds: print(f"{assign[b][0]:6.2f}  after '{toks[b]}'")
