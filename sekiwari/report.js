// 支配人くんNEXT「利用予定表(A3横)」(帳票番号 11010004) のCSVを予約一覧に変換する。
// 印刷用の帳票なので、1組が複数行に分かれ、見出しと値の列も少しずれる。
// 値は「その列以降で最初に現れる見出し」の項目として読む。
(function (root) {
  // 部屋番号 → 部屋タイプ。支配人くんNEXTの客室画面から書き写したもの
  const ROOM_TYPES = {
    601: '高リビ(サ無)', 602: '高リビ(サ有)', 501: '高リビ(サ無)', 502: '高リビ(サ有)',
    403: '坪庭露付', 405: 'ファミリー露付', 406: '和室', 407: 'ファミリー露付', 408: '和室', 410: '和室', 411: '和室', 412: '和室',
    301: 'カジュアル露付', 302: 'カジュアル露付', 303: 'セミダブル', 305: '露付洋風和室', 306: '露付洋風和室',
    307: '和室', 308: '和室', 310: '和室', 311: '和室', 312: '和室(キッズ)', 313: '露付和洋室', 314: '露付和洋室', 315: '和室(キッズ)',
    201: '露付ツイン', 202: '露付ツイン', 203: 'セミダブル', 205: 'ツイン', 206: 'ツイン',
    207: '和室', 208: '和室', 210: '和室', 211: '和室',
  };
  const NEED = ['親部屋', '利用者名/人数(内女性)', '部屋', '商品/入金', '単価', '夕食', '朝食', '会場'];

  const isReport = rows => rows.some(r => r.some(c => c.trim() === '利用予定表'));

  function venue(texts) {
    let floor = 0, seat = null, place = ''; // place は「部屋食」「はまべ」など、1階・2階以外の会場
    for (const t of texts.join('\n').normalize('NFKC').split('\n')) {
      const m = t.match(/^\s*(栞[1-9]|リベ[A-H])/);
      if (m) { seat = m[1]; floor = 2; } else if (/^\s*1F/.test(t)) floor = floor || 1; else if (/^\s*2F/.test(t)) floor = 2;
      else if (/^[^\d(]+\(\d/.test(t.trim())) place = place || t.trim().split('(')[0];
    }
    return floor ? { floor, seat } : place ? { floor: 0, seat: null, place } : null;
  }

  function parseReport(rows) {
    const d = rows.find(r => r.some(c => c.trim() === '利用予定表')).filter(c => c.trim());
    const date = d.slice(0, d.indexOf('利用予定表')).join('').replace(/(日)(.)曜日$/, '$1($2)');
    // 古いCSVの選び間違いに気づけるよう、作成日時も返す
    const made = rows.flat().map(c => c.match(/作成日[：:]\s*(\d+)\/(\d+)\/(\d+)\s+(\d+:\d+)/)).find(Boolean)?.slice(1) || null;
    let heads = null; const groups = [];
    for (const r of rows) {
      const t = r.map(c => c.trim());
      if (t.includes('親部屋')) {
        const missing = NEED.filter(n => !t.includes(n));
        if (missing.length) throw new Error(`利用予定表に「${missing.join('」「')}」の欄がありません`);
        heads = t.map((text, i) => ({ text, i })).filter(h => h.text);
        continue;
      }
      if (!heads || t.includes('利用予定表') || t.includes('泊目/') || t.some(c => /^(頁|帳票番号|作成者|作成日)[：:]/.test(c))) continue;
      const row = {};
      t.forEach((c, i) => { const h = c && (heads.find(h => h.i >= i) || heads.at(-1)); if (h) (row[h.text] ??= []).push(c); });
      if (!Object.keys(row).length) continue;
      const who = row['利用者名/人数(内女性)'];
      // 親部屋の値は、見出しのずれで利用者名と同じ組に入る
      if (who) groups.push({ id: [...(row['親部屋'] || []), ...who][0].split('\n')[0].trim(), who: who.at(-1), rows: [] });
      if (!groups.length) throw new Error('予約の始まりの行が見つかりません');
      groups.at(-1).rows.push(row);
    }
    if (!groups.length) throw new Error('予約が1件も見つかりません');
    const seen = {};
    return { date, made, bookings: groups.map(g => {
      const all = k => g.rows.flatMap(r => r[k] || []);
      const lines = g.who.split('\n').map(s => s.trim()), count = lines.slice(1).join(' ').normalize('NFKC');
      const sum = k => [...count.matchAll(new RegExp(k + '(\\d+)', 'g'))].reduce((n, m) => n + +m[1], 0);
      const items = g.rows.filter(r => r['商品/入金']).map(r => ({ name: r['商品/入金'].join(' '),
        qty: r['単価']?.length > 1 ? +r['単価'][0].replace(/,/g, '') || 0 : 0 }));
      const has = w => items.some(i => i.name.includes(w));
      const meal = (k, other) => all(k).some(c => !/なし/.test(c)) || has('2食') || (!!other && has(other));
      const text = all('企画/フロント備考/料理備考/会計備考').join('\n').split('\n').map(s => s.trim()).filter(Boolean);
      const rooms = [...new Set(all('部屋').flatMap(c => c.match(/\d+/g) || []))];
      // 日帰りのお客様は部屋がない。食事の記載がなければ席を取らない
      const day = !rooms.length && !/^\d+$/.test(g.id) && /日[:：]/.test(count) && !/宿[:：]/.test(count);
      if (!rooms.length) rooms.push(day ? '日帰り' : g.id);
      const types = [...new Set(rooms.map(r => ROOM_TYPES[r] || ''))];
      const b = { rooms, type: day ? '日帰り' : types.filter(Boolean).join('・') || '不明', name: lines[0], adults: sum('大'), children: sum('小'),
        fee: items.filter(i => i.name.startsWith('半個室料')).reduce((n, i) => n + (i.qty || 1), 0),
        plan: text.filter(l => l.startsWith('《企画》')).map(l => l.slice(4)).join(' '), // 宣伝文。判定に使うのは「半個室」「赤ちゃん」「部屋食」の記載だけ
        note: text.filter(l => !l.startsWith('《企画》')).join('\n'),
        dinner: meal('夕食'), breakfast: meal('朝食', '朝食'), reg: venue(all('会場')), warn: [] };
      seen[g.id] = (seen[g.id] || 0) + 1;
      b.id = seen[g.id] > 1 ? `${g.id}-${seen[g.id]}` : g.id;
      if (!day && types.includes('')) b.warn.push('部屋タイプが分からない部屋があります');
      if (!b.adults && !b.children) b.warn.push('人数を読み取れませんでした');
      if (day && !b.dinner && !b.breakfast) {
        if (b.reg || /夕食|昼食|会席|宴会|お食事/.test(b.note + b.plan)) { b.dinner = true; b.warn.push('日帰りのお食事です。会場を確認してください'); }
      } else if (!b.dinner && !b.breakfast && !has('素泊')) b.warn.push('食事の有無を読み取れませんでした');
      return b;
    }) };
  }

  const api = { ROOM_TYPES, isReport, parseReport };
  if (typeof module !== 'undefined') module.exports = api; else root.Report = api;
})(this);
