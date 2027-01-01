const test = require('node:test'), assert = require('node:assert');
const R = require('./rules.js'), P = require('./report.js');
// 実物と同じ列の位置で作った、架空の利用予定表
const line = o => Array.from({ length: 54 }, (_, i) => o[i] === undefined ? '' : /[",\n]/.test(o[i]) ? `"${o[i].replace(/"/g, '""')}"` : o[i]).join(',');
const HEAD = [
  { 0: '1', 3: '月', 4: '23', 5: '日', 6: '土', 8: '曜日', 35: '利用予定表' }, { 52: '頁：1/1', 53: '帳票番号：11010004' }, { 52: '作成者：テスト' }, { 52: '作成日：2027/01/01 13:17:16' },
  { 7: '泊目/', 12: '宿泊', 29: '日帰' },
  { 0: '親部屋', 2: '利用者名/人数(内女性)', 7: '到着', 10: '部屋', 12: '大人', 13: '小A', 15: '小B', 17: '小C', 19: '小D', 21: '添乗員', 23: '乗務員', 29: '大人', 31: '小人',
    33: '商品/入金', 37: '単価', 39: 'サ税入', 41: '宿', 43: '昼食', 45: '夕食', 47: '朝食', 49: '会場', 50: 'チャンネル', 51: '企画/フロント備考/料理備考/会計備考' }];
const BODY = [
  { 1: '305', 2: 'テスト一\n　宿:大4(3)小1', 7: '1/1\n17:30', 9: '305', 11: '2(2)', 32: '半個室料（大人）', 34: '4', 36: '1,100', 38: '込込', 48: '栞3(21:00～)', 51: '《企画》お子様歓迎,個室プラン\n2部屋同テーブル希望' },
  { 9: '306', 11: '2(1)', 18: '1', 32: '大人2食付', 34: '4', 36: '38,115', 38: '込込別', 44: '特', 46: '朝食', 48: '2F_(21:00～)' },
  { 1: '207', 2: 'テスト二\n　宿:大4(3)小1', 7: '1/1', 9: '207', 32: '大人朝食のみ', 34: '4', 36: '18,480', 44: '夕食なし', 46: '朝食のみ' },
  { 1: '406', 2: 'テスト三\n　宿:大2(1)小2', 7: '1/1', 9: '406', 32: '大人素泊り', 34: '2', 36: '17,325' },
  { 32: 'クーポン', 36: '5,000' },
  { 1: '410', 2: 'TEST FOUR\n　宿:大2', 7: '1/1', 9: '410', 32: '大人2食付', 34: '2', 36: '25,410', 44: '海', 46: '朝食', 51: '《企画》定番\n添い寝0才' },
  { 1: '999', 2: 'テスト五\n　宿:大2', 7: '1/1', 9: '999', 32: '大人2食付', 34: '2', 36: '25,410', 44: '海', 46: '朝食', 48: '1F海女笛(18:00～)' }];
const read = (...rows) => P.parseReport(R.cells(rows.map(line).join('\n')));
const { date, made, bookings } = read(...HEAD, ...BODY), by = Object.fromEntries(bookings.map(b => [b.id, b]));

test('複数行・複数室を1組にまとめる', () => {
  assert.equal(date, '1月23日(土)'); assert.deepEqual(made, ['2027', '01', '01', '13:17']); assert.equal(bookings.length, 5);
  const b = by['305'];
  assert.deepEqual([b.rooms, b.adults, b.children, b.fee, b.name], [['305', '306'], 4, 1, 4, 'テスト一']);
  assert.deepEqual(b.reg, { floor: 2, seat: '栞3' });
  assert.equal(b.note, '2部屋同テーブル希望'); // 企画の宣伝文は判定に使わない
});
test('食事の有無と1階の登録', () => {
  assert.deepEqual([by['207'].dinner, by['207'].breakfast], [false, true]);
  assert.deepEqual([by['406'].dinner, by['406'].breakfast, by['406'].warn.length], [false, false, 0]);
  assert.deepEqual(by['999'].reg, { floor: 1, seat: null }); assert.equal(by['999'].warn.length, 1);
});
test('登録済みの席を残すか、作り直すか', () => {
  const plan = R.assign(bookings, R.DEFAULTS);
  assert.equal(plan['305'].seat, '栞3'); assert.equal(plan['999'].floor, 1); assert.equal(plan['406'].floor, 0); assert.equal(plan['207'].floor, 1);
  assert.equal(R.assign(bookings, { ...R.DEFAULTS, keep: false })['999'].floor, 2);
});
test('2ページ目の見出しを予約として読まない', () => {
  assert.equal(read(...HEAD, ...BODY.slice(0, 2), ...HEAD, ...BODY.slice(2)).bookings.length, 5);
});
test('欄が足りない帳票は止める', () => {
  const h = HEAD.map(o => ({ ...o })); delete h[5][49];
  assert.throws(() => read(...h, ...BODY), /会場/);
});
