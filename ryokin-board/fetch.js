// 予約番の4館を1日ずつ読む。途中で止まっても、もう一度動かせば残りだけ読む
// 使い方: node fetch.js <作業フォルダ> <最初の日> <日数> <秒数>
const {chromium}=require('playwright'),fs=require('fs');
const [,,W,S,N,SEC]=process.argv,G={soranokaze:[4423,4424],ijikajyo:[22871,22872],'tvh-hana':[15710,15711],'kisara-toki':[38799,38800]};
const B='https://reserve.489ban.net/client/',T=Date.now(),left=()=>Date.now()-T<SEC*1000,has=f=>fs.existsSync(`${W}/${f}`),put=(f,t)=>fs.writeFileSync(`${W}/${f}`,t);
const Q=[];for(let i=0;i<+N;i++)for(const n in G)Q.push([n,new Date(Date.parse(S)+i*864e5).toISOString().slice(0,10)]);
(async()=>{const b=await chromium.launch(),page=async()=>{const p=await b.newPage({locale:'ja-JP'});await p.route(/google|doubleclick|\.(jpg|jpeg|png|gif|webp|woff2?)/i,r=>r.abort());return p};
const open=async(p,u)=>{const r=await p.goto(B+u,{waitUntil:'domcontentloaded',timeout:12000}).catch(()=>0);return r&&r.status()==200};
const a=await page();for(const n in G)for(let k=0;k<6&&left()&&!has(`av_${n}.html`);k++){if(await open(a,n+'/0/plan/availability/daily')&&await a.waitForFunction(()=>document.querySelectorAll('p[class^="20"]').length>60,null,{timeout:8000}).then(()=>1,()=>0))put(`av_${n}.html`,await a.content());else await a.waitForTimeout(2500)}
const q=Q.filter(([n,d])=>!has(`${n}_${d}.txt`)&&!has(`Z${n}_${d}.txt`));
await Promise.all([0,1].map(async()=>{const p=await page();while(q.length&&left()){const [n,d]=q.shift(),g=G[n];let z=0;
for(let k=0;k<6&&left();k++){if(await open(p,`${n}/0/plan/search?date=${d.replace(/-/g,'%2F')}&numberOfNights=1&roomCount=1&guests%5B${g[0]}%5D%5Badult%5D=1&guests%5B${g[1]}%5D%5Badult%5D=1`)){
await p.waitForFunction(()=>/件中|プランがございません/.test(document.body.innerText),null,{timeout:6000}).catch(()=>0);const t=await p.innerText('body');
if(/件中/.test(t)){let x='';if(n=='soranokaze'){
// 部屋ごとの料金は畳まれていて見えないので、中身から読む
const c=(await p.evaluate(()=>document.body.textContent)).replace(/\s+/g,' '),i=c.indexOf('【スタンダード会席／海女笛】'),j=c.indexOf('お食事 ',i),e=c.indexOf('お食事 ',j+5),s=i<0?'':c.slice(i,e<0?undefined:e);
x='\n@@天空 '+Math.min(...[...s.matchAll(/【天空スイート[^円]*?2名様1室利用時 ?\) ?([\d,]+)円/g)].map(m=>+m[1].replace(/,/g,'')),1e9)%1e9+'\n'}put(`${n}_${d}.txt`,t+x);break}
// 混んでいると誤って0件と出るので、2回続けて確かめる
if(/プランがございません/.test(t)&&++z>=2){put(`Z${n}_${d}.txt`,t);break}}await p.waitForTimeout(1500+k*1500)}await p.waitForTimeout(400)}}));
console.log('残り',Q.filter(([n,d])=>!has(`${n}_${d}.txt`)&&!has(`Z${n}_${d}.txt`)).length);await b.close()})()
