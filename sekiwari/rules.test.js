const test = require('node:test'), assert = require('node:assert');
const R = require('./rules.js'), SAMPLE = require('./sample.js');
const cfg = R.DEFAULTS;
const bk = o => ({ id: 'a', rooms: ['401'], type: '和室', name: '', adults: 2, children: 0, fee: 0, note: '', ...o });
const one = (o, c = cfg) => { const b = bk(o), p = R.assign([b], c).a; return { ...p, issues: R.check(b, p, c).map(i => i.text) }; };

test('子連れは指定がなければ1階', () => {
  assert.equal(one({ children: 1 }).floor, 1);
  assert.equal(one({ children: 1, type: '露付ツイン' }).floor, 1);
  assert.equal(one({ children: 1 }).seat, null);
});
test('半個室料があれば子連れ・大人数でも2階の半個室', () => {
  for (const o of [{ children: 1, fee: 2 }, { adults: 6, fee: 6 }]) {
    const p = one(o);
    assert.equal(p.floor, 2); assert.ok(cfg.half.includes(p.seat)); assert.deepEqual(p.issues, []);
  }
});
test('料金の登録がない個室希望は仮押さえして要確認', () => {
  const p = one({ children: 1, note: '個室料金がかかっても大丈夫です' });
  assert.ok(cfg.half.includes(p.seat)); assert.equal(p.issues.length, 1);
});
test('備考の個室の読み取り', () => {
  for (const s of ['半個室希望', '広間でなく個室で', '個室料金がかかっても結構です']) assert.ok(R.wantsPrivate(s), s);
  for (const s of ['', '個室は不要です', '個室でなくても大丈夫', '個室は結構です', '個室露天風呂が楽しみ']) assert.ok(!R.wantsPrivate(s), s);
});
test('備考の子どもの読み取り', () => {
  for (const s of ['1歳児1名', '２歳です', '赤ちゃん連れ', '10ヶ月の娘']) assert.ok(R.mentionsChild(s), s);
  for (const s of ['母の70歳のお祝い', '子供はいません', '']) assert.ok(!R.mentionsChild(s), s);
});
test('有料の半個室が先に席を取り、席は重複しない', () => {
  const list = Array.from({ length: 20 }, (_, i) => bk({ id: 'p' + i, type: '露付' }));
  list.push(bk({ id: 'paid', fee: 2 }));
  const plan = R.assign(list, cfg), seats = Object.values(plan).map(p => p.seat).filter(Boolean);
  assert.ok(cfg.half.includes(plan.paid.seat));
  assert.equal(seats.length, 17); assert.equal(new Set(seats).size, 17);
  assert.equal(Object.values(plan).filter(p => p.floor === 1).length, 4);
});
test('上位の部屋どうしは設定に書いた順で優先', () => {
  const list = Array.from({ length: 17 }, (_, i) => bk({ id: 'p' + i, type: '露付' }));
  list.push(bk({ id: 'top', type: '高リビ', rooms: ['601'] }));
  assert.ok(cfg.half.includes(R.assign(list, cfg).top.seat));
});
test('半個室が足りなければ、通常席や1階に回さず止める', () => {
  const list = Array.from({ length: 11 }, (_, i) => bk({ id: 'p' + i, fee: 2 }));
  const plan = R.assign(list, cfg), left = list.filter(b => !plan[b.id].seat);
  assert.equal(left.length, 1);
  assert.equal(plan[left[0].id].floor, 2);
  assert.ok(R.check(left[0], plan[left[0].id], cfg)[0].fix);
});
test('半個室は栞とリベH。有料は栞から埋め、リベHは最後', () => {
  assert.equal(cfg.half.length, 10);
  const list = Array.from({ length: 10 }, (_, i) => bk({ id: 'p' + i, fee: 2, rooms: [String(401 + i)] }));
  assert.equal(R.assign(list, cfg).p9.seat, 'リベH');
});
test('子連れを手で栞にしても、料金なしを理由に止めない', () => {
  assert.deepEqual(R.check(bk({ children: 1 }), { floor: 2, seat: '栞1', manual: true }, cfg), []);
});
test('手で直した予約は作り直しても残り、その席は空けておく', () => {
  const list = [bk({ id: 'm', children: 1 }), bk({ id: 'n', type: '露付' })];
  const plan = R.assign(list, cfg, { m: { floor: 2, seat: '栞1', manual: true, ok: '' } });
  assert.equal(plan.m.seat, '栞1'); assert.notEqual(plan.n.seat, '栞1');
});
test('有料の半個室を1階や通常席に動かすと止める', () => {
  const b = bk({ fee: 2 });
  assert.ok(R.check(b, { floor: 1, seat: null, manual: true }, cfg)[0].fix);
  assert.ok(R.check(b, { floor: 2, seat: 'リベA', manual: true }, cfg)[0].fix);
});
test('取り込み: 引用符・タブ・エラー', () => {
  const h = R.COLUMNS.join(',');
  const [b] = R.parse(h + '\r\n1,305/306,露付,"A,B",4,1,4,"一行目\n二行目"');
  assert.deepEqual(b.rooms, ['305', '306']); assert.equal(b.name, 'A,B'); assert.equal(b.note, '一行目\n二行目');
  assert.equal(R.parse(R.COLUMNS.join('\t') + '\n1\t305\t露付\tA\t2\t\t\t').length, 1);
  assert.throws(() => R.parse("部屋,大人\n1,2"), /予約番号/);
  assert.throws(() => R.parse(h + '\n1,305,露付,A,二,0,0,'), /大人/);
  assert.throws(() => R.parse(h + '\n1,305,露付,A,2,0,0,\n1,306,露付,A,2,0,0,'), /重複/);
});
test('サンプルは全件が割り当たる', () => {
  const list = R.parse(SAMPLE), plan = R.assign(list, cfg);
  assert.equal(list.length, 22);
  for (const b of list) assert.ok(plan[b.id].floor === 1 || (plan[b.id].floor === 0 && !b.dinner && !b.breakfast) || plan[b.id].seat, b.id);
});

test('5名以上は子どもも数えて1階。半個室料があるときだけ2階', () => {
  const b = o => ({ id: '1', rooms: ['201'], type: '和室', name: '見本', adults: 2, children: 0, fee: 0, note: '', ...o });
  const floor = o => R.judge(b(o), R.DEFAULTS).floor;
  assert.equal(floor({ adults: 4 }), 2);
  assert.equal(floor({ adults: 5 }), 1);
  assert.equal(R.judge(b({ adults: 3, children: 2 }), R.DEFAULTS).reason, '5名以上');
  assert.equal(floor({ adults: 5, type: '高リビ' }), 1);
  assert.equal(floor({ adults: 5, note: '個室を希望します' }), 1);
  assert.equal(floor({ adults: 4, children: 1, note: '個室を希望します' }), 1);
  assert.equal(floor({ adults: 4, children: 1, fee: 4 }), 2);
});

const mk = (id, name, o = {}) => ({ id, rooms: [id], type: '和室', name, adults: 2, children: 0, fee: 0, note: '', ...o });
test('氏名のマークを読み取る', () => {
  assert.equal(R.markOf('●見本 花子'), '●');
  assert.equal(R.markOf('見本 花子 ◆'), '◆');
  assert.equal(R.markOf('〇見本'), R.markOf('○見本'));
  for (const n of ['見本 花子', 'SAMPLE TARO', 'サンプル・ジョン', '(株)見本', '']) assert.equal(R.markOf(n), '');
});
test('同じマークの予約は同じ席。合計5名以上なら1階', () => {
  const few = [mk('201', '●甲', { adults: 1 }), mk('202', '乙'), mk('203', '●丙', { adults: 1 }), mk('204', '◆丁')];
  let p = R.assign(few, R.DEFAULTS);
  assert.ok(p[201].seat); assert.equal(p[201].seat, p[203].seat);
  assert.equal(new Set([p[201].seat, p[202].seat, p[204].seat]).size, 3);
  p = R.assign([mk('201', '●甲', { adults: 3 }), mk('203', '●丙')], R.DEFAULTS);
  assert.deepEqual([p[201].floor, p[203].floor], [1, 1]);
  p = R.assign([mk('201', '●甲'), mk('203', '●丙', { adults: 1, children: 1 })], R.DEFAULTS); // 1人でも子連れなら全員1階
  assert.deepEqual([p[201].floor, p[203].floor], [1, 1]);
  p = R.assign([mk('201', '●甲', { adults: 3 }), mk('203', '●丙', { fee: 2 })], R.DEFAULTS); // 半個室料があれば全員半個室
  assert.ok(R.DEFAULTS.half.includes(p[201].seat)); assert.equal(p[201].seat, p[203].seat);
});
test('グループの1件が登録済み・手で変更済みなら、残りを合わせる', () => {
  const g = [mk('408', '●甲', { adults: 1, reg: { floor: 2, seat: 'リベE' } }), mk('410', '●乙', { adults: 1 }), mk('411', '丙')];
  let p = R.assign(g, R.DEFAULTS);
  assert.equal(p[410].seat, 'リベE'); assert.notEqual(p[411].seat, 'リベE');
  p = R.assign(g, R.DEFAULTS, { 410: { floor: 1, seat: null, manual: true, ok: '', reason: '' } });
  assert.deepEqual([p[408].floor, p[410].floor], [2, 1]); // 登録済みの席は動かさず、別々になったことを知らせる
  const grp = [g[0], g[1]].map(b => ({ b, p: p[b.id] })), text = b => R.check(b, p[b.id], R.DEFAULTS, grp).map(i => i.text).join();
  assert.match(text(g[0]), /410と席が別/); assert.equal(text(g[1]), '');
});
test('食事なしの予約はグループに数えない。定員はグループの合計で見る', () => {
  const g = [mk('1', '●甲', { adults: 4 }), mk('2', '●乙', { adults: 4, dinner: false, breakfast: false })];
  assert.equal(R.assign(g, R.DEFAULTS)[1].floor, 2);
  const p = { floor: 2, seat: '栞1', manual: true }, two = [mk('1', '●甲', { adults: 4 }), mk('2', '●乙', { adults: 4 })];
  assert.match(R.check(two[0], p, R.DEFAULTS, two.map(b => ({ b, p }))).map(i => i.text).join(), /8名/);
});
