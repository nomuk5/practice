// 公開前の確認。PCとスマホの幅で開き、崩れや誤表示がないかを見る。全部よければ「確認OK」と出る
const {chromium}=require('playwright');let ng=0;const bad=(...a)=>{ng++;console.log('NG',...a)};
(async()=>{const b=await chromium.launch();await Promise.all([[1100,'light'],[390,'dark']].map(async([w,c])=>{const p=await b.newPage({viewport:{width:w,height:1500},colorScheme:c});p.on('pageerror',e=>bad(w,e.message));
// 編集者として開いた時の見立ても確かめるため、仮の保存データを渡す
await p.addInitScript(()=>{window.claude={use:async n=>n=='user'?{canEdit:async()=>true}:{doc:()=>({get:async()=>({exists:true,data:()=>({full:3,high:4000,low:4000,many:10,few:3,note:'',text:{up:'UP',down:'DOWN',keep:'KEEP'}})})}),collection:()=>({orderBy:()=>({limit:()=>({onSnapshot:f=>f({metadata:{},size:0,docs:[]})})})})}}});
await p.goto('file://'+__dirname+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
const chk=async n=>{const t=await p.innerText('body');if(/NaN|undefined|Invalid/.test(t))bad(w,n,'文字');if(await p.evaluate(()=>document.documentElement.scrollWidth)>w)bad(w,n,'横にはみ出す');await p.screenshot({path:`/tmp/ryokin/t_${w}_${n}.png`})};
await chk('a');console.log(w,await p.innerText('#lt'),await p.innerText('#ml'),(await p.innerText('#sel')).replace(/\s+/g,' '));await p.click('#r1');await chk('b');await p.click('#r0');
await p.locator('#ch svg').focus();const seen=new Set();for(let i=0;i<400;i++){const t=await p.innerText('#sel h3');if(seen.has(t))break;seen.add(t);if(/NaN|undefined/.test(await p.innerText('#sel')+await p.innerText('#hi')))bad(w,t);await p.keyboard.press('ArrowRight')}console.log(w,'日数',seen.size);if(seen.size<60)bad(w,'日数が少ない');
await p.click('[data-k="5"]');await p.click('[data-k="6"]');await chk('c');await p.selectOption('#sn','0');await chk('d');
for(const h of['calendar','status']){await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(300);await chk(h)}}));await b.close();console.log(ng?'確認NG '+ng+'件':'確認OK');process.exit(ng?1:0)})()
