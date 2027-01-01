# 料金ボードの毎日の更新。使い方は README.md
#   python3 -I update.py fetch   4つの予約画面から読む（15分ほど。途中で止まったら同じ命令で続きから）
#   python3 -I update.py build   読んだ値を index.html に1件足す
import re,os,sys,json,datetime,html,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));NOW=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
TODAY=NOW.date();BASE=datetime.date(2027,1,1);DAYS=91
W=f'/tmp/ryokin/{TODAY}';os.makedirs(W,exist_ok=True);SF=W+'/start'
# 14時より後に始めたら、当日の予約は締め切られているので翌日から読む
if not os.path.exists(SF):open(SF,'w').write(str(TODAY+datetime.timedelta(NOW.hour>=14)))
START=datetime.date.fromisoformat(open(SF).read());D=[START+datetime.timedelta(i) for i in range(DAYS)]
UNKNOWN=-9 # 読めなかった日。ボードは前の記録を使う
bad=re.compile('訳あり|大部屋|おまかせ|Dog')
def lines(f):
    L=[x.strip() for x in open(f) if x.strip()];i=next(i for i,x in enumerate(L) if '件を表示' in x);m=re.match(r'(\d+)件中1～(\d+)',L[i]);assert m[1]==m[2],(f,L[i]);return L[i+1:]
def rows(f):
    L=lines(f);R=[];meal=None
    for i,x in enumerate(L):
        m=re.match(r'^([\d,]+)円',x)
        if m:
            if '利用時' in L[i-1]:
                g=int(re.search(r'(\d+)名様1室',L[i-1])[1]);room=L[i-3] if L[i-2]=='1名様料金' else L[i-2]
                if i>=3 and re.match(r'^1名様料金 ?\(',L[i-1]):room=L[i-2]
                R.append((int(m[1].replace(',','')),meal,g,room))
            else:meal=None
        elif x.startswith('お食事 '):meal=x[3:].strip()
    return R
def own(f):
    L=lines(f);s=[j for j,x in enumerate(L) if x.startswith('【スタンダード会席／海女笛】')]
    if s:
        for x in L[s[0]:s[0]+25]:
            m=re.match(r'([\d,]+)円',x)
            if m:return int(m[1].replace(',',''))
    return None
def suite(f):
    # 自館の標準と同じ海女笛会席で、天空スイートを選んだ時の料金（fetch.js が最後の行に書く）
    m=re.search(r'^@@天空 (\d+)$',open(f).read(),re.M);return int(m[1]) or -1
def toki(f):
    L=lines(f);R=[]
    for j,x in enumerate(L):
        p=re.match(r'^([\d,]+)円 ?～',x)
        if p and '利用時' not in L[j-1]:
            k=next((q for q in range(j-1,max(-1,j-8),-1) if '2食付' in L[q]),None)
            if k is not None and not any(re.match(r'^[\d,]+円',y) for y in L[k:j]) and not re.search('ふるさと|NEXCO',L[k]):R.append(int(p[1].replace(',','')))
    return min(R) if R else None
def std(f):
    r=[x for x in rows(f) if x[1]=='朝夕食付'];assert all(x[2]==2 for x in r),f
    s=[x for x in r if not bad.search(x[3])]
    return (min(s)[0] if s else None if r else -2),len({x[3] for x in r})
def curl(u,f):subprocess.run(['curl','-sL','-A','Mozilla/5.0','-m','25','-o',f,u])
def months():
    o=[]
    for d in D:
        if (d.year,d.month) not in o:o.append((d.year,d.month))
    return o
def fetch():
    p=subprocess.Popen(['node',HERE+'/fetch.js',W,str(START),str(DAYS),'1500'])
    for y,m in months():
        f=f'{W}/ichi_{y}{m:02}.json'
        for k in range(4):
            if os.path.exists(f) and '"dailySalesStatusList"' in open(f).read():break
            curl(f'https://d-reserve.jp/v1/search/hotels/0000000867/calendar?fromYM={y}{m:02}&toYM={y}{m:02}&lodgerCode=0_1_3_4_5_6_7_8&lodgerNum=2_0_0_0_0_0_0_0&stays=1&onlyAllLanguagesPlan=false&onlyAllRankPlan=false',f);time.sleep(1+k)
    for d in D:
        f=f'{W}/michi_{d}.html'
        for k in range(7):
            if os.path.exists(f) and os.path.getsize(f)>1000:break
            curl(f'https://www.hpdsp.net/michishio/hw/hwp3100/hww3101.do?yadNo=333318&stayYear={d.year}&stayMonth={d.month}&stayDay={d.day}&stayCount=1&adultNum=2&roomCount=1',f);time.sleep(.5+k)
    p.wait()
def michi(d):
    s=open(f'{W}/michi_{d}.html',encoding='utf8',errors='replace').read();t=re.sub(r'(?is)<(script|style).*?</\1>','',s);t=html.unescape(re.sub(r'<[^>]+>','\n',t));L=[x.strip() for x in t.split('\n') if x.strip()]
    if '件のプランが見つかりました' not in L:
        assert '申し訳ありません' in t,d;return 0,''
    L=L[L.index('件のプランが見つかりました')+1:];R=[];meal=None
    for i,x in enumerate(L):
        if x=='食事':meal=L[i+1]
        if x=='大人１名' and meal=='朝・夕':R.append((int(L[i+2][1:].replace(',','')),L[i-1],L[L.index('あと',i)+1] if 'あと' in L[i:i+10] else ''))
    if not R:return -2,''
    m=min(R);return m[0],m[2]
def av(n):
    o={}
    try:s=open(f'{W}/av_{n}.html').read()
    except OSError:return o
    for d,b in re.findall(r'<p class="(20\d\d-\d\d-\d\d)">(.*?)</p>',s,re.S):
        m=re.search(r'fa-(circle|triangle|xmark|minus)',b)
        if m:o[d]={'circle':'○','triangle':'△','xmark':'×','minus':'－'}[m[1]]
    return o
def ichii():
    o={}
    for y,m in months():
        try:J=[r for r in json.load(open(f'{W}/ichi_{y}{m:02}.json'))['data'] if 'おまかせ' not in r['name']]
        except (OSError,ValueError,KeyError):continue
        for c in zip(*[r['dailySalesStatusList'] for r in J]):
            st={x['stockStatus'] for x in c};s='○' if 'IN_STOCK' in st else '△' if 'FEW_STOCK' in st else '×' if 'SOLD_OUT' in st else '－'
            v=min([x['lowestPlanForRegular']['totalPrice']//2 for x in c if x['salesAvailable']],default=0);o[c[0]['salesDate']]=(-1 if s=='－' else v,s)
    return o
NAME=['自館','みち潮','石鏡第一','鳥羽ビュー','一井','刻','天空スイート'];K={0:'soranokaze',2:'ijikajyo',3:'tvh-hana',5:'kisara-toki'}
def one(k,d,A,I):
    if k==1:v,t=michi(d);return v,t,'○' if v else '×'
    if k==4:v,s=I[d];return v,'',s
    if k==6:
        f=f'{W}/{K[0]}_{d}.txt'
        if os.path.exists(f):v=suite(f);return v,'','○' if v>0 else '－'
        open(f'{W}/Z{K[0]}_{d}.txt').close();return -1,'','－'
    f=f'{W}/{K[k]}_{d}.txt';s=A[k].get(d,'')
    if os.path.exists(f):
        v,t=(own(f),'') if k==0 else (toki(f),'') if k==5 else std(f);return v,t,s if s in('○','△') else '○'
    open(f'{W}/Z{K[k]}_{d}.txt').close();return (-1,'','－') if s=='－' else (0,'','×')
def build():
    A={k:av(n) for k,n in K.items()};I=ichii();p=[[] for _ in NAME];n=[[] for _ in NAME];st=['']*7;err=[]
    for d in map(str,D):
        for k in range(7):
            try:v,t,s=one(k,d,A,I)
            except Exception as e:v,t,s=UNKNOWN,'',' ';err.append(f'{NAME[k]} {d}: {type(e).__name__} {str(e)[:60]}')
            p[k].append(v);n[k].append(t);st[k]+=s
    for k in range(7):
        u=p[k].count(UNKNOWN);ok=[x for x in p[k] if x and x>0]
        print(f'{NAME[k]}: 料金あり{len(ok)}日 空きなし{p[k].count(0)}日 読めず{u}日',f'{min(ok):,}〜{max(ok):,}円' if ok else '')
        if ok and not 5000<min(ok)<=max(ok)<300000:sys.exit(f'中止: {NAME[k]}の料金がおかしい')
        if u>DAYS*.3 or len(ok)<DAYS*.3:print('注意:',NAME[k],'は読み取れた日が少ない。この館は今回の記録に入れない');p[k]=[UNKNOWN]*DAYS;st[k]=' '*DAYS
    print('\n'.join(err[:10]))
    if sum(all(v==UNKNOWN for v in x) for x in p[:6])>=3:sys.exit('中止: 3館以上が読めていない。公開しない')
    F=HERE+'/index.html';h=open(F).read();i=h.index('const SNAP=[\n')+13;j=h.index('\n]',i);R=[json.loads(x.rstrip(',')) for x in h[i:j].split('\n')]
    R=[r for r in R if r['t']!=str(TODAY)];N={'t':str(TODAY),'s':(START-BASE).days,'p':p,'st':st,'n':[x if any(x) else [] for x in n]}
    off=N['s']-R[-1]['s'];c=[(NAME[k],str(START+datetime.timedelta(q)),R[-1]['p'][k][q+off],v) for k in range(7) if k<len(R[-1]['p']) for q,v in enumerate(p[k]) if 0<=q+off<len(R[-1]['p'][k]) and v not in(UNKNOWN,R[-1]['p'][k][q+off]) and R[-1]['p'][k][q+off]!=UNKNOWN]
    print('前回',R[-1]['t'],'から変わった料金',len(c),'件');[print(' ',*x) for x in c[:40]]
    R.append(N);open(F,'w').write(h[:i]+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in R)+h[j:]);print('記録',len(R),'件',os.path.getsize(F),'バイト')
{'fetch':fetch,'build':build}[sys.argv[1]]()
