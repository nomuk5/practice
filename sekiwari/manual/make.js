// 使い方の画像(img/*.png)を作る。サイトの見た目を変えたら node manual/make.js で作り直す
const { chromium } = require('playwright'), path = require('path');
const root = path.join(__dirname, '..'), url = f => 'file://' + path.join(root, f);
const R = require('../rules.js'), SAMPLE = require('../sample.js');

// 架空の予約データを「利用予定表」の形に直す。日付や作成日の表示も本物と同じになる
function fakeReport() {
  const line = o => Array.from({ length: 54 }, (_, i) => o[i] === undefined ? '' : `"${String(o[i]).replace(/"/g, '""')}"`).join(',');
  const n = new Date(), made = `${n.getFullYear()}/${n.getMonth() + 1}/${n.getDate()} 9:30:00`;
  const out = [{ 0: 2, 3: '月', 4: 6, 5: '日', 6: '土', 8: '曜日', 35: '利用予定表' }, { 52: '作成日：' + made },
    { 0: '親部屋', 2: '利用者名/人数(内女性)', 7: '到着', 10: '部屋', 33: '商品/入金', 37: '単価', 45: '夕食', 47: '朝食', 49: '会場', 51: '企画/フロント備考/料理備考/会計備考' }];
  for (const b of R.parse(SAMPLE)) {
    const count = `宿:大${b.adults}${b.children ? '小' + b.children : ''}`;
    out.push({ 1: b.rooms[0], 2: `${b.name}\n${count}`, 9: b.rooms[0], 32: b.dinner ? '大人2食付' : b.breakfast ? '大人朝食のみ' : '大人素泊り', 34: b.adults, 36: '10,000', 44: b.dinner ? '海' : '', 46: b.breakfast ? '朝食' : '', 51: b.note });
    for (const r of b.rooms.slice(1)) out.push({ 9: r });
    if (b.fee) out.push({ 32: '半個室料（大人）', 34: b.fee, 36: '1,100' });
  }
  return out.map(line).join('\n');
}
// 押す場所に赤い枠と番号を付ける
const ring = (page, marks) => page.evaluate(marks => { scrollTo(0, 0);
  document.querySelectorAll('.mk').forEach(e => e.remove());
  marks.forEach(([sel, side], i) => { const r = document.querySelector(sel).getBoundingClientRect(), p = 6, d = document.createElement('div'); d.className = 'mk';
    d.style.cssText = `position:absolute;left:${r.left + scrollX - p}px;top:${r.top + scrollY - p}px;width:${r.width + p * 2}px;height:${r.height + p * 2}px;border:5px solid #e0210b;border-radius:10px;z-index:99;pointer-events:none`;
    if (marks.length > 1) { const pos = side === 'r' ? 'right:-40px;top:calc(50% - 19px)' : side === 't' ? 'left:calc(50% - 19px);top:-42px' : side === 'b' ? 'left:calc(50% - 19px);bottom:-42px' : 'left:-42px;top:calc(50% - 19px)';
      d.innerHTML = `<b style="position:absolute;${pos};width:38px;height:38px;border-radius:50%;background:#e0210b;color:#fff;font:700 24px/38px sans-serif;text-align:center">${i + 1}</b>`; }
    document.body.append(d); });
}, marks);

// 印刷用の絵は、塗りつぶしを白にしてインクを減らす
const INK = `:root{--sea:#fff!important;--sea2:#fff!important;--half:#fff!important;--norm:#fff!important;--redbg:#fff!important;--pick:#fff!important;--red:#000!important;--sub:#222!important;--line:#888!important}
nav,nav button,.plan,.plan .sub,.drop,.drop .sub,.seat.empty,.main{color:#000!important}nav{border-bottom:2px solid #000}nav button[aria-current=step],.seat,.one .row button,.main{border-color:#000!important}.main{background:#fff!important;border-width:3px!important}.seat.empty{border-color:#888!important;background:#fff!important}.drop{border:2px solid #888!important}.plan{border-right:1px solid #888}.seat.sel{outline-color:#000!important}
.w,.w .t,.w .menu,.w .tabs,.w .tabs span,.w .b,.w .pop,.w th,.w tr,.w .win,.w .side .on,.w .file.on,.win{background:#fff!important;color:#000!important}.w .menu,.w .tabs,.w .t{border-bottom:1px solid #888}.w .on{background:#fff!important;font-weight:700}.w .tabs span{border:1px solid #888}.w .x{background:#fff;color:#000}.gray{background:#eee!important}`;

(async () => { const br = await chromium.launch(); await make(br, ''); await make(br, 'p'); await br.close(); })().catch(e => { console.error(e); process.exit(1); });
async function make(br, ink) {
  const ctx = await br.newContext({ viewport: { width: 1240, height: 860 }, deviceScaleFactor: 1.5, colorScheme: 'light' }), p = await ctx.newPage();
  const go = async f => { await p.goto(url(f)); if (ink) await p.addStyleTag({ content: INK }); };
  const shot = async (name, clip) => { await p.screenshot({ path: path.join(root, 'img', name + ink + '.png'), clip, fullPage: !!clip }); };
  const box = async (sel, pad = 0) => { const b = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; }, sel);
    return { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + pad * 2, height: b.height + pad * 2 }; };
  await go('manual/screens.html');
  for (const [name, win, marks] of [['a1', '#menu', [['#daicho', 't'], ['#kanri', 'r']]], ['a2', '#dialog', [['#date', 'r']]], ['a3', '#dialog', [['#a3', 'r']]], ['a4', '#dialog', [['#pv', 'l'], ['#print', 't']]],
    ['a5', '#preview', [['#fmenu', 'r'], ['#export', 't'], ['#csv', 'r']]], ['a6', '#save', [['#desk', 't'], ['#ok', 'l']]], ['b2', '#pick', [['#desk2', 't'], ['#thefile', 'r'], ['#openb', 'l']]]]) {
    await ring(p, marks); await shot(name, await box(win, 12));
  }
  await go('index.html'); await p.click('#n1');
  await ring(p, [['#open']]); await shot('b1', { x: 0, y: 0, width: 1060, height: 440 });
  await p.setInputFiles('#file', { name: 'x.csv', mimeType: 'text/csv', buffer: Buffer.from(fakeReport()) }); await p.waitForSelector('#p2:visible');
  await ring(p, [['#p2 .ttl']]); await shot('b3', { x: 0, y: 0, width: 720, height: 400 });
  await p.click('#b-411'); await ring(p, [['#b-411 .tag', 'r'], ['#ok', 'l']]); // 411号室は、備考に子どもの記載がある架空の予約
  const l = await box('.list'); await shot('b4', { x: l.x - 16, y: l.y, width: l.width + 16, height: 500 });
  await p.click('#b-411'); await p.click('#b-210'); await ring(p, [['.seat.sel', 't'], ['.seat.empty', 'r']]);
  const m = await box('.plan'); await shot('b5', { x: m.x, y: m.y, width: m.width, height: 625 });
  await p.click('#b-210'); await ring(p, [['#next']]); await shot('b6', { x: 560, y: 0, width: 680, height: 330 });
  await p.evaluate(() => document.querySelectorAll('.mk').forEach(e => e.remove()));
  while (await p.$('.tag')) { if (!await p.$('#ok')) await p.click('.bk>button:has(.tag)'); await p.click('#ok'); }
  await p.click('#next'); await p.click('#doF label >> nth=0'); await ring(p, [['#doF label:nth-child(2) .val', 'r'], ['#doF label:nth-child(2) input', 'l']]); await shot('b7', { x: 0, y: 0, width: 1060, height: 560 });
  await ctx.close();
}
