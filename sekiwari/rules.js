// 席割の判定ルール。画面(index.html)とテスト(rules.test.js)の両方から使う。
(function (root) {
  // 座席の並びは支配人くんNEXTの席割画面(夕食会場・2F)に合わせている
  const SEATS = [
    ['リベH', 1, 3], ['リベG', 2, 3], ['リベB', 3, 1], ['リベD', 3, 2], ['リベF', 3, 3],
    ['リベA', 4, 1], ['リベC', 4, 2], ['リベE', 4, 3],
    ['栞9', 1, 5], ['栞1', 1, 6], ['栞8', 2, 5], ['栞2', 2, 6], ['栞3', 2, 7],
    ['栞7', 3, 5], ['栞5', 3, 6], ['栞4', 3, 7], ['栞6', 4, 5],
  ].map(([id, row, col]) => ({ id, row, col }));

  // 12月の実際の席割(会場が分かる250組)で、各席に座った最大の人数。リベFは12月に一度も使われていないので、自動では選ばない(★定員は仮に2名)
  const CAP = { リベA: 4, リベB: 4, リベC: 2, リベD: 3, リベE: 2, リベF: 2, リベG: 3, リベH: 5,
    栞1: 4, 栞2: 2, 栞3: 5, 栞4: 5, 栞5: 2, 栞6: 3, 栞7: 2, 栞8: 3, 栞9: 4 };
  // 人数ごとの、席を使う順番。12月によく使われた順
  const ORDER = {
    half: { 1: '栞8 栞7 栞2 栞5 栞6 リベH 栞1 栞9 栞4 栞3', 3: '栞9 栞1 リベH 栞3 栞4 栞6 栞8', 4: '栞3 栞4 リベH 栞1 栞9' },
    norm: { 1: 'リベE リベG リベD リベB リベC リベA', 2: 'リベG リベD リベB リベE リベC リベA', 3: 'リベA リベB リベD リベG', 4: 'リベA リベB' },
  };
  const order = (kind, n) => { const o = ORDER[kind], k = Object.keys(o).map(Number).filter(k => k <= Math.max(n, 1)).at(-1); return o[k].split(' '); };

  // ★は現場に未確認の仮の値
  const DEFAULTS = {
    half: SEATS.filter(s => s.id.startsWith('栞') || s.id === 'リベH').map(s => s.id), // 半個室の席(現場に確認済み)
    cap: CAP,
    premium: '高リビ,露付',   // この文字を含む部屋タイプの大人は2階を優先(先に書いたものほど優先)
    groupOn: true,            // 大人数は1階(子どもも1人と数える)
    groupMin: 5,
    baby: false,              // 2歳以下の子を連れた3名までの予約を、半個室が空いていれば2階にするか。「子連れは指定がなければ1階」と食い違うので、現場が選ぶまでオフ
    busy: 25,                 // 予約がこの組数以上の日は、大人4名(上位の部屋を除く)も1階
    keep: true,               // 支配人くんNEXTで登録済みの席は動かさない
  };

  const naturally = (a, b) => a.localeCompare(b, 'ja', { numeric: true });
  const people = b => b.adults + b.children;

  // 備考の「個室」を、指定あり(fixed)・希望(wish)・なし('')に分ける。「不要」「個室風呂」などは数えない
  function privateIn(note) {
    let found = '';
    for (const s of note.split(/[。\n]/)) {
      const t = s.replace(/個室(付き)?(の)?(露天|風呂|トイレ)/g, '');
      if (!t.includes('個室') || /個室[^。]{0,14}(不要|不可|なし|なく|いりません|要りません|いらない|必要ありません|必要ない)|個室は結構/.test(t)) continue;
      // 「和室、半個室、海」のように書いてあれば指定。「可能であれば」「希望」などのお願いは希望として扱う
      if (/半個室/.test(t) && !/可能|希望|お願い|できれば|出来れば|たいです|でしょうか|大丈夫/.test(t)) return 'fixed';
      found = 'wish';
    }
    return found;
  }
  const wantsPrivate = note => privateIn(note) !== '';
  // 「一人旅応援」「赤ちゃん歓迎」など、半個室が含まれる企画。企画の宣伝文のうち、ここだけは判定に使う
  const planPrivate = b => /半個室/.test(b.plan || '') || /一人旅応援|赤ちゃん(歓迎|旅)/.test(b.note);

  // 2歳以下の子がいるか。添い寝は、年齢の記載がなければ2歳以下とみなす
  function hasBaby(b) {
    if (!b.children) return false;
    const t = `${b.note}\n${b.plan || ''}`.normalize('NFKC');
    if (/\d+\s*(ヶ月|か月|カ月|ケ月)|赤ちゃん|乳児/.test(t)) return true;
    const ages = [...t.matchAll(/(\d+)\s*(歳|才)/g)].map(m => +m[1]);
    return ages.length ? Math.min(...ages) <= 2 : /添い寝/.test(t);
  }
  // 夕食を部屋でとる予約。会場の席は取らない
  const roomMeal = b => /部屋食|夕食はお部屋/.test(`${b.note}\n${b.plan || ''}`);

  // 備考から子どもの同行が読み取れるか
  function mentionsChild(note) {
    const t = note.normalize('NFKC');
    if (/(子供|子ども|お子)[^。\n]{0,6}(いません|おりません|なし)/.test(t)) return false;
    if (/赤ちゃん|乳児|幼児|子供|子ども|お子|\d+\s*(ヶ月|か月|カ月|ケ月)の?(子|児|娘|息子)/.test(t)) return true;
    return [...t.matchAll(/(\d+)\s*(歳|才)/g)].some(m => +m[1] <= 12);
  }

  const seatCare = note => /車椅子|車いす|足が|膝|椅子席|窓側|窓際|隣の席|近くの席|離れた席|席を離/.test(note);

  const grade = (b, cfg) => // 上位の部屋なら優先順位(0が最上位)、それ以外は -1
    cfg.premium.split(/[,、]/).map(s => s.trim()).filter(Boolean).findIndex(w => b.type.includes(w));
  const isPremium = (b, cfg) => grade(b, cfg) >= 0;

  const isGroup = (b, cfg) => cfg.groupOn && people(b) >= cfg.groupMin;

  // 1件の予約の希望会場を決める。rank が小さいほど先に席を取る
  function judge(b, cfg, busy = false) {
    if (b.fee > 0) return { floor: 2, half: true, rank: 0, reason: '半個室料の登録あり' };
    if (planPrivate(b)) return { floor: 2, half: true, rank: 0, reason: '半個室付きのプラン' };
    if (privateIn(b.note) === 'fixed') return { floor: 2, half: true, rank: 0, reason: '備考に半個室の指定あり' };
    if (isGroup(b, cfg)) return { floor: 1, reason: `${cfg.groupMin}名以上` };
    if (wantsPrivate(b.note)) return { floor: 2, half: true, rank: 1, reason: '備考に個室の希望あり(仮押さえ)' };
    if (cfg.baby && people(b) <= 3 && hasBaby(b)) return { floor: 2, half: true, orFloor1: true, rank: 2.5, reason: '2歳以下のお子様連れ・半個室に空きあり' };
    if (b.children > 0) return { floor: 1, reason: '子連れで、半個室の指定なし' };
    if (isPremium(b, cfg)) return { floor: 2, half: false, rank: 2, reason: '大人のみ・上位の部屋' };
    if (busy && people(b) >= 4) return { floor: 1, reason: `予約${cfg.busy}組以上の日の大人4名` };
    return { floor: 2, half: false, rank: 3, reason: '大人のみ・2階に空きあり' };
  }

  // 食事をとる予約か。朝食だけの予約は、夕食の席とぶつからない席に入れる
  const eats = (b, meal) => b[meal] !== false;

  // 氏名の前か後ろに付いたマーク(●など)。同じマークの予約は1つのグループで、同じ席にする
  function markOf(name) {
    const t = name.trim(), M = '[\\p{So}\\p{Sm}※*＊〇]+';
    const m = t.match(new RegExp('^' + M, 'u')) || t.match(new RegExp(M + '$', 'u'));
    return m ? m[0].replace(/[〇◯]/g, '○') : '';
  }
  // 2階・1階のどちらの席も使わない予約。部屋食と、「はまべ」など別の会場で登録済みのもの
  const elsewhere = b => b.reg?.place || (!b.reg && roomMeal(b) ? '部屋食' : '');
  // b と同じグループの予約(b 自身を含む)。食事をとらない予約は数えない
  function groupOf(bookings, b) {
    const k = markOf(b.name), any = x => (eats(x, 'dinner') || eats(x, 'breakfast')) && !elsewhere(x);
    return k && any(b) ? bookings.filter(x => any(x) && markOf(x.name) === k) : [b];
  }
  // グループを1件の予約のように扱うため、人数や備考を合わせる
  const merge = g => g.length === 1 ? g[0] : { ...g[0], rooms: g.flatMap(b => b.rooms), type: g.map(b => b.type).join('・'), note: g.map(b => b.note).filter(Boolean).join('\n'), plan: g.map(b => b.plan || '').join(' '),
    adults: g.reduce((n, b) => n + b.adults, 0), children: g.reduce((n, b) => n + b.children, 0), fee: g.reduce((n, b) => n + b.fee, 0),
    dinner: g.some(b => eats(b, 'dinner')), breakfast: g.some(b => eats(b, 'breakfast')) };

  // 全予約の席案を作る。manual(手で直した分)はそのまま残す
  function assign(bookings, cfg, previous = {}) {
    const plan = {}, used = new Set(), queue = [], seen = new Set();
    const okOf = b => previous[b.id]?.ok || '';
    for (const first of bookings) {
      if (seen.has(first)) continue;
      const group = groupOf(bookings, first), rest = [];
      let lead = null; // 席が決まっている人。手で直した席を、登録済みの席より優先する
      for (const b of group) {
        seen.add(b);
        const p = previous[b.id], reg = cfg.keep && b.reg;
        if (!eats(b, 'dinner') && !eats(b, 'breakfast')) plan[b.id] = { floor: 0, seat: null, reason: '食事なし', manual: false, ok: okOf(b) };
        else if (p && p.manual) plan[b.id] = { ...p };
        else if (elsewhere(b)) plan[b.id] = { floor: 0, seat: null, place: elsewhere(b), reason: b.reg ? '支配人くんで登録済み' : 'お部屋での食事', manual: false, ok: okOf(b) };
        else if (reg && (reg.seat || reg.floor === 1)) plan[b.id] = { ...reg, reason: '支配人くんで登録済み', manual: false, ok: okOf(b) };
        else { rest.push(b); continue; }
        if (plan[b.id].seat) used.add(plan[b.id].seat);
        if (!lead || (plan[b.id].manual && !plan[lead.id].manual)) lead = b;
      }
      if (!rest.length) continue;
      if (lead) { // グループの残りの人を、決まっている席に合わせる
        const { floor, seat } = plan[lead.id];
        for (const b of rest) plan[b.id] = { floor, seat, reason: `${lead.rooms.join('・')}に合わせました`, manual: false, ok: okOf(b) };
        continue;
      }
      const b = merge(group), stay = cfg.keep && group.some(x => x.reg);
      let j = judge(b, cfg, group.length === 1 && bookings.length >= cfg.busy);
      if (stay && j.floor === 1) j = { floor: 2, half: false, rank: 3, reason: '2階で登録済み' };
      if (!eats(b, 'dinner') && j.rank > 1) j = { ...j, rank: 4 };
      queue.push({ b, j, stay, group });
    }
    queue.sort((x, y) => (x.j.rank ?? 9) - (y.j.rank ?? 9)
      || (x.j.rank === 2 ? grade(x.b, cfg) - grade(y.b, cfg) : 0) || people(y.b) - people(x.b) || naturally(x.b.rooms[0], y.b.rooms[0]));
    for (const { b, j, stay, group } of queue) {
      const put = (floor, seat, reason) => { for (const x of group) plan[x.id] = { floor, seat, reason, manual: false, ok: okOf(x) }; };
      if (j.floor === 1) { put(1, null, j.reason); continue; }
      const n = people(b), free = kind => {
        const ids = order(kind, n), open = SEATS.map(s => s.id).filter(id => !used.has(id) && id !== 'リベF' && cfg.half.includes(id) === (kind === 'half') && cfg.cap[id] >= n);
        return open.sort((x, y) => (ids.indexOf(x) + 1 || 99) - (ids.indexOf(y) + 1 || 99));
      };
      // 上位の部屋は半個室から、それ以外の大人は通常席から埋める。4名以上の大人は、上位の部屋でなければ半個室を使わない
      let list = j.half ? free('half') : j.rank === 2 ? [...free('half'), ...free('norm')] : [...free('norm'), ...(n >= 4 ? [] : free('half'))];
      // 指定のある大人数で、入る席がどこにもないときは、いちばん大きい半個室にして定員の確認を出す
      if (!list.length && j.half && !j.orFloor1) { const big = Math.max(...cfg.half.map(id => cfg.cap[id])); if (n > big) list = cfg.half.filter(id => !used.has(id) && cfg.cap[id] === big); }
      if (list[0]) { used.add(list[0]); put(2, list[0], j.reason); }
      else if (j.orFloor1) put(1, null, '子連れ・半個室に空きなし');
      else if (j.half || stay) put(2, null, j.reason);
      else put(1, null, j.rank === 2 ? '上位の部屋だが、2階に合う空席なし' : '2階に合う空席なし');
    }
    return plan;
  }

  // 今の割り当てに対する確認事項。fix=true は直さないと確定できないもの
  // group は [{ b, p }] で、同じグループの全員。グループ全体の確認は先頭の予約だけに出す
  function check(b, p, cfg, group = [{ b, p }]) {
    const all = merge(group.map(x => x.b)), first = group[0].b.id === b.id;
    const out = [], add = (text, fix = false) => out.push({ text, fix });
    for (const w of b.warn || []) add(w);
    if (p.place && !b.reg) add('お部屋での食事とみて、席を取っていません');
    if (p.floor === 0) return out;
    if (p.floor === 2 && !p.seat) add('2階の席が決まっていません', true);
    if (b.fee > 0 && p.floor === 1) add('半個室料をいただいているのに1階です', true);
    if (b.fee > 0 && p.seat && !cfg.half.includes(p.seat)) add('半個室料をいただいているのに半個室ではありません', true);
    const apart = group.filter(x => x.p.floor !== p.floor || x.p.seat !== p.seat);
    if (first && apart.length) add(`同じマークの${apart.map(x => x.b.rooms.join('・')).join('、')}と席が別です`);
    const heads = group.filter(x => x.p.seat === p.seat).reduce((n, x) => n + people(x.b), 0);
    if (first && p.seat && heads > cfg.cap[p.seat]) add(`${p.seat}の定員${cfg.cap[p.seat]}名を超えています（${heads}名）`);
    if (!all.fee && !planPrivate(b) && wantsPrivate(b.note)) add(`個室の${privateIn(b.note) === 'fixed' ? '指定' : '希望'}がありますが、半個室料の登録がありません`);
    if (!b.children && mentionsChild(b.note)) add('備考に子どもの記載がありますが、小人0名です');
    if (seatCare(b.note)) add('備考に席への配慮の希望があります');
    if (!p.manual && !(cfg.keep && b.reg) && p.floor === 1 && !all.children && isPremium(b, cfg) && !isGroup(all, cfg))
      add('上位の部屋ですが、2階に合う空席がありません');
    return out;
  }

  // 引用符・改行入りのCSV/TSVを行と列に分ける
  function cells(text) {
    const sep = text.split('\n')[0].includes('\t') ? '\t' : ',';
    const rows = [[]]; let cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"' && cur === '') q = true;
      else if (c === sep) { rows.at(-1).push(cur); cur = ''; }
      else if (c === '\n') { rows.at(-1).push(cur); cur = ''; rows.push([]); }
      else cur += c;
    }
    rows.at(-1).push(cur);
    return rows.filter(r => r.some(c => c.trim()));
  }

  // 「夕食」「朝食」の列は省略でき、「なし」と書くとその食事の席を取らない
  const COLUMNS = ['予約番号', '部屋', '部屋タイプ', '代表者', '大人', '小人', '半個室料', '備考'];

  function parse(text) {
    const rows = cells(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
    if (rows.length < 2) throw new Error('見出し行と、1件以上の予約が必要です');
    const head = rows[0].map(s => s.trim());
    const missing = COLUMNS.filter(c => !head.includes(c));
    if (missing.length === COLUMNS.length) throw new Error('別のファイルのようです。支配人くんNEXTの「利用予定表（A3横）」を「CSV ファイル」で保存し、そのファイルを選んでください。');
    if (missing.length) throw new Error(`表に「${missing.join('」「')}」の欄がありません`);
    const seen = new Set();
    return rows.slice(1).map((r, i) => {
      const get = c => (r[head.indexOf(c)] ?? '').trim();
      const num = c => {
        const v = get(c).normalize('NFKC').replace(/,/g, '');
        if (v !== '' && !/^\d+$/.test(v)) throw new Error(`${i + 2}行目の「${c}」が数字ではありません`);
        return +v;
      };
      const b = { id: get('予約番号'), rooms: get('部屋').split(/[\/・、\s]+/).filter(Boolean), type: get('部屋タイプ'),
        name: get('代表者'), adults: num('大人'), children: num('小人'), fee: num('半個室料'), note: get('備考'),
        dinner: get('夕食') !== 'なし', breakfast: get('朝食') !== 'なし' };
      if (!b.id || !b.rooms.length) throw new Error(`${i + 2}行目に予約番号か部屋がありません`);
      if (!people(b)) throw new Error(`${i + 2}行目の人数が0名です`);
      if (seen.has(b.id)) throw new Error(`予約番号「${b.id}」が重複しています`);
      seen.add(b.id);
      return b;
    });
  }

  const api = { privateIn, hasBaby, roomMeal, cells, eats, markOf, groupOf, SEATS, DEFAULTS, COLUMNS, people, wantsPrivate, mentionsChild, judge, assign, check, parse };
  if (typeof module !== 'undefined') module.exports = api; else root.Rules = api;
})(this);
