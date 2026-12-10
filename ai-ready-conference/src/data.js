/* ===== 生成AI Ready Conference 2027 — content data =====
   status: 'confirmed'=出演承諾を確認済み / 'expected'=承諾未確認。※画面上の表示は全員「登壇予定」に統一（ご指示）。内部管理用に値は保持。
   承諾の根拠は進行管理表の記録のみ。他イベントへの出演実績・過去の発表は根拠にしない。
   pub: 対外掲載の状況。'ok'=掲載可（省略時） / 'nophoto'=掲載可・写真未回収（プレースホルダー表示） / 'hold'=掲載未確認（氏名・所属・写真を出さず「登壇者調整中」表示）。
   ※ 承諾（status）と対外掲載の可否（pub）は別管理。
   photo: 'assets/speakers/xxx.jpg' を指定すると実写真に差し替わります（未指定は生成ポートレート）。
   verify: true の項目は肩書き・表記の最終確認が必要。 */
window.SPEAKERS = [
  { id:'ogata',   status:'expected' , name:'尾形 哲也', en:'Tetsuya Ogata', org:'早稲田大学', role:'', session:'closing', photo:'assets/speakers/ogata.jpg', verify:true },
  { id:'oda',     status:'confirmed', name:'小田 健太郎', en:'Kentaro Oda', org:'Google Cloud', role:'', session:'common', photo:'assets/speakers/oda.jpg', verify:true },
  { id:'ueno',    status:'confirmed', name:'上野 千紘', en:'Chihiro Ueno', org:'サイバーエージェント', role:'執行役員、AIオペレーション室 室長', session:'k3', photo:'assets/speakers/ueno.jpg', verify:true },
  { id:'koshikawa',status:'expected', name:'越川 滋代', en:'Shigeyo Koshikawa', org:'LINEヤフー', role:'', session:'e1', photo:'assets/speakers/koshikawa.jpg', verify:true },
  { id:'narita',  status:'expected',  name:'成田 敏博', en:'Toshihiro Narita', org:'日清食品ホールディングス', role:'執行役員 CIO', session:'e2', photo:'assets/speakers/narita.jpg', verify:true },
  { id:'ono',     status:'expected',  name:'小野 和俊', en:'Kazutoshi Ono', org:'クレディセゾン', role:'取締役 専務執行役員 CDO/CTO', session:'e3', photo:'assets/speakers/ono.jpg', verify:true },
  { id:'tachibana',status:'confirmed',name:'橘 大地', en:'Daichi Tachibana', org:'PeopleX', role:'代表取締役 CEO', session:'s1', photo:'assets/speakers/tachibana.jpg' },
  { id:'ozawa',   status:'confirmed', name:'小澤 健祐', en:'Kensuke Ozawa', alias:'おざけん', org:'AICX協会', role:'代表理事', session:'e1', sessions:['e1','e2','finale'], photo:'assets/speakers/ozawa.jpg' },
  { id:'chaen',   status:'confirmed', name:'茶圓 将裕', en:'Masahiro Chaen', org:'デジライズ', role:'代表取締役 CEO', session:'s2', photo:'assets/speakers/chaen.jpg' },
  { id:'irube',   status:'confirmed', name:'入部 翔吾', en:'Shogo Irube', org:'DMM.com', role:'ビジネスAI事業部 事業部長', session:'s3', photo:'assets/speakers/irube.jpg', verify:true },
  { id:'kamoi',   status:'confirmed', name:'鴨居 啓人', en:'Hiroto Kamoi', org:'Algomatic', role:'代表取締役 CEO', session:'k2', photo:'assets/speakers/kamoi.jpg', verify:true }
];

/* 経歴・実績（公開情報を要約。掲載前に本人・所属先の確認が必要） */
window.BIOS = {
  ueno:{ role:'執行役員、AIオペレーション室 室長', hl:'全社の生成AI推進を担うAIオペレーション室 室長',
    bio:['株式会社サイバーエージェント 執行役員。AIオペレーション室 室長','2011年に新卒で入社。複数のメディア立ち上げでPMを務める','2023年9月、全社の生成AI推進を担うAIオペレーション室を、室長として立ち上げ。2024年10月より執行役員','AIオペレーション室は、リテラシー向上、ガイドライン整備、アイデアコンテスト、全社リスキリングなどを推進'] },
  irube:{ role:'ビジネスAI事業部 事業部長', hl:'合同会社DMM.com ビジネスAI事業部 事業部長',
    bio:['合同会社DMM.com ビジネスAI事業部 事業部長','DMMビジネスAIは、企業の生成AI導入を、研修・コンサルティング・BPOなどで支援する事業','2026年12月9日、DMMオンラインサロン主催のオンラインイベント「これからのデジタルマーケティングを考える 〜必要なのはAIと愛？〜」に登壇予定','Growth③「AI人材育成と現場定着の実践」を担当'] },
  ogata:{ role:'教授', hl:'文部科学大臣表彰 科学技術賞（2023年）',
    bio:['早稲田大学 教授。深層学習・生成AIとロボットを組み合わせた「認知ロボティクス」の第一人者','内閣府ムーンショット型研究開発のAIロボット「AIREC」の開発に関わる','2021年 IEEE ICRA Best Paper Award（認知科学部門）、2023年 文部科学大臣表彰 科学技術賞（研究部門）'] },
  kamoi:{ role:'代表取締役 CEO', hl:'元アクセンチュア AIグループ／IPAデジタル人材育成事業 専門委員',
    bio:['株式会社Algomatic 代表取締役CEO。生成AIで「企業のOS」をつくり替える構想を率いる','慶應義塾大学大学院修了後、データサイエンティスト／AIエンジニアとしてアクセンチュアに入社','2024年5月にAlgomaticへ参画。2026年6月にCEOへ就任','IPA（情報処理推進機構）のデジタル人材育成事業に、専門委員として参加'] },
  oda:{ role:'事業開発部長（アジア太平洋地域統括）', hl:'Google Cloud アジア太平洋地域の事業開発を統括',
    bio:['グーグル・クラウド・ジャパン所属。アジア太平洋地域統括 事業開発部 事業開発部長','生成AIを軸にした企業向けセミナー・イベントに登壇','企業のAI導入における、選定・発注・意思決定の判断軸を語る'] },
  tachibana:{ role:'代表取締役 CEO', hl:'元弁護士／「クラウドサイン」事業責任者を経て創業',
    bio:['弁護士として企業法務に従事','弁護士ドットコムで、電子契約サービス「クラウドサイン」の事業責任者を務める','PeopleXを創業。AI面接・AI面談・AIロープレなど、採用から育成までを支援するAIプロダクトを展開'] },
  ozawa:{ role:'代表理事', hl:'経産省 AX時代スキル検討WG委員／著書多数',
    bio:['一般社団法人AICX協会 代表理事。AIエージェント実装人材の育成・認定に取り組む','経済産業省「AX時代におけるスキルのあり方検討ワーキンググループ」委員','著書に『生成AI導入の教科書』『AIエージェントの教科書』','年間300回以上の登壇、AI関連記事1,000本以上を執筆。元AINOW編集長','大分県「DAIB」フェロー。複数のAI企業の取締役も務める'] },
  chaen:{ role:'代表取締役 CEO', hl:'Google Japan Official Geminiアドバイザー／SNS総フォロワー22万人超',
    bio:['2023年に株式会社デジライズを設立。法人向けAI研修・AIソリューションを提供','Google Japan Official Geminiアドバイザー','GMO AI & Web3株式会社 顧問。GMOインターネットグループがデジライズに出資','一般社団法人生成AI活用普及協会 評議員。SNS総フォロワー数22万人以上'] },
  ono:{ role:'取締役 専務執行役員 CDO/CTO', hl:'日本CTO協会 理事／東京都デジタルサービス会議 構成員',
    bio:['Sun Microsystems、アプレッソ創業（データ連携ミドルウェア「DataSpider」）を経て、セゾン情報システムズ（現セゾンテクノロジー）のCTOに就任','2019年にクレディセゾンへ。内製開発組織を、ゼロから約200人規模へ育てる','一般社団法人日本CTO協会 理事','東京都 デジタルサービス会議 構成員'] },
  narita:{ role:'執行役員 CIO（グループ情報責任者）', hl:'ChatGPTを早期導入し、社内利用率50%超へ',
    bio:['日清食品ホールディングス 執行役員 CIO。グループのテクノロジー戦略をリード','アクセンチュア、DeNA、メルカリを経て日清食品ホールディングスへ','ChatGPTを早期に導入し、社内の利用率は早々に50%を超える','2024年3月、IR説明会で「生成AI活用の取り組み」を発表'] },
  koshikawa:{ role:'AI推進ディビジョン', hl:'LINEヤフー全社の生成AI活用・人材育成を推進',
    bio:['LINEヤフー株式会社で、全社の生成AI活用推進を担当','社内向け生成AI教育プログラム「Generative AI Boot Camp」の構築に関与','生成AI推進担当者向けカンファレンス「Generative AI Business Day」に登壇'] }
};
/* 協賛・登壇企業のロゴ。confirmed:true にしたものだけ、ロゴ付きで表示（それ以外は「Coming soon」の枠のまま） */
window.SPONSORS = [
  /* chip: タイルの左上ラベル（既定「協賛予定」）。登壇者の所属企業は「登壇企業」。日清食品HDは掲載しない（ご指示） */
  { id:'dmm-com',        name:'DMM.com',                logo:'assets/logos/dmm-com.svg',                         tier:'special', h:52, confirmed:true },
  { id:'dmm-businessai', name:'DMMビジネスAI',          logo:'assets/logos/dmm-businessai.svg',                  tier:'std',     h:40, confirmed:true },
  { id:'dmm-manabi',     name:'DMM 生成AI CAMP 学び放題', logo:'assets/logos/dmm-genai-camp-manabihoudai.svg',     tier:'std',     h:30, confirmed:true },
  { id:'google-cloud',   name:'Google Cloud',           logo:'assets/logos/google-cloud.svg',                    tier:'std',     h:30, confirmed:true, chip:'登壇企業' },
  { id:'cyberagent',     name:'サイバーエージェント',   logo:'assets/logos/cyberagent.svg',                      tier:'std',     h:34, confirmed:true, chip:'登壇企業' },
  { id:'lineyahoo',      name:'LINEヤフー',             logo:'assets/logos/lineyahoo.png',                       tier:'std',     h:32, confirmed:true, chip:'登壇企業' },
  { id:'algomatic',      name:'Algomatic',              logo:'assets/logos/algomatic.svg',                       tier:'std',     h:34, confirmed:true, chip:'登壇企業' },
  { id:'digirise',       name:'デジライズ',             logo:'assets/logos/digirise.svg',                        tier:'std',     h:36, confirmed:true, chip:'登壇企業' },
  { id:'peoplex',        name:'PeopleX',                logo:'assets/logos/peoplex.png',                         tier:'std',     h:50, confirmed:true, chip:'登壇企業' }
];

/* kind: common | track ; time は開始-終了 */
window.PROGRAM = [
  /* 12/10 調整案: 各セッション30分（開会挨拶のみ5分）、休憩・転換15分（開会後は休憩なしで次へ）、昼休憩なし。上野氏（サイバーエージェント）は15時以降のみ登壇可 → 15:45の枠 */
  { t:'11:55', e:'12:00', type:'break-less', id:'open', tag:'OPENING', title:'開会挨拶・趣旨説明', who:['tbd:主催協会 理事による開会挨拶'] },
  { t:'12:00', e:'12:30', id:'k2', tag:'KEYNOTE 1', title:'AIを事業変革につなぐ、実装と発注の判断', who:['kamoi'] },
  { t:'12:30', e:'12:45', type:'break', title:'休憩・転換' },
  { t:'12:45', e:'13:15', id:'common', tag:'COMMON SESSION', title:'AIを選ぶ・任せるための判断軸', who:['oda'] },
  { t:'13:15', e:'13:30', type:'break', title:'休憩・2トラックへの切り替え' },
  { t:'13:30', e:'14:00', type:'tracks',
    ent:{ id:'e1', tag:'ENTERPRISE 1', title:'AIを全社に根づかせる——現場展開と人材育成のリアル', who:['koshikawa','ozawa'], pair:true },
    smb:{ id:'s1', tag:'GROWTH 1', title:'採用・人事領域のAI活用', who:['tachibana'] } },
  { t:'14:00', e:'14:15', type:'break', title:'休憩・転換' },
  { t:'14:15', e:'14:45', type:'tracks',
    ent:{ id:'e2', tag:'ENTERPRISE 2', title:'全社AI活用と組織変革', who:['narita','ozawa'], pair:true },
    smb:{ id:'s2', tag:'GROWTH 2', title:'成長企業がAI導入で成果を出す方法', who:['chaen'] } },
  { t:'14:45', e:'15:00', type:'break', title:'休憩・転換' },
  { t:'15:00', e:'15:30', type:'tracks',
    ent:{ id:'e3', tag:'ENTERPRISE 3', title:'AI導入の意思決定と、組織横断の推進', who:['ono'] },
    smb:{ id:'s3', tag:'GROWTH 3', title:'AI人材育成と現場定着の実践', who:['irube'] } },
  { t:'15:30', e:'15:45', type:'break', title:'休憩・共通セッションへの切り替え' },
  { t:'15:45', e:'16:15', id:'k3', tag:'KEYNOTE 2', title:'基調講演（題目調整中）', who:['ueno'], note:'題目は調整中です。' },
  { t:'16:15', e:'16:30', type:'break', title:'休憩・転換' },
  /* 尾形氏: 先方のFIX（16:40–17:20・40分）と本案（16:30–17:00・30分）が異なる。再確認が必要。題目は仮 */
  { t:'16:30', e:'17:00', id:'closing', tag:'KEYNOTE 3', title:'フィジカルAIの研究の現在地と、社会実装に向けた課題（仮）', who:['ogata'], note:'題目・紹介文は、本人確認後に確定します。' },
  { t:'17:00', e:'17:15', type:'break', title:'休憩・転換' },
  /* 対談企画（検定のみに絞る）。社団法人 理事 × 検定導入予定企業。クロージングの前に30分。氏名・企業名は掲載許諾・肩書・解禁日の確認後に追加（id: jtest） */
  { t:'17:15', e:'17:45', id:'jtest', tag:'TALK SESSION', title:'AI人材の実務力をどう見極めるか｜生成AIのスキル評価を育成・配置につなげる', who:['tbd:対談形式。社団法人 理事 × 検定導入予定企業'], slotStatus:'調整中', note:'生成AIを使う人が増えるなか、企業は「誰に、どんな仕事を任せられるか」をどう見極めるのか。技術の転換期に人材を見てきた経営者の経験を手がかりに、業務に近い課題や成果物からAI活用力を測り、その結果を育成・配置にどう活かすかを対談で掘り下げます。' },
  { t:'17:45', e:'18:00', type:'break', title:'休憩・転換' },
  /* 基調講演＆クロージング（30分）。総括・今後のご案内を含む。タイトル・登壇者表記は調整中 */
  { t:'18:00', e:'18:30', id:'finale', tag:'CLOSING SESSION', title:'基調講演＆クロージング（題目調整中）', who:['ozawa'], slotStatus:'調整中', note:'総括・今後のご案内を含みます。検定のご案内は、5分案です（実施は確認待ち）。' },
  /* 交流会: 抽選（申込フォームの参加希望から抽選）。本編終了後（18:30ごろ）に開始（18:00〜18:30の間）、途中合流可。時刻・会場・受付は当選者へ個別案内（ページには載せない） */
  { t:'18:30ごろ', e:'', type:'party', id:'party', tag:'NETWORKING PARTY', title:'交流会（抽選）', who:[], note:'本編終了後に実施予定。お申し込みフォームで参加を希望された方の中から、抽選でご案内します。18:30ごろを目安に、途中からの合流も可能です。当選の方へ、開始・終了時刻、会場、受付方法を個別にご案内します。' }
];

/* 時刻・題目などを、本データから画面の各所へ反映（開催概要・ファーストビュー・申込欄・注目セッション） */
window.bindSite = function(){
  var PG = window.PROGRAM, first = PG[0], last = null, i, closing = null;
  for(i = PG.length - 1; i >= 0; i--){ if(PG[i].type !== 'party' && PG[i].e){ last = PG[i]; break; } }
  PG.forEach(function(p){ if(p.id === 'closing') closing = p; });
  var og = (window.SPEAKERS || []).filter(function(x){ return x.id === 'ogata'; })[0];
  var hold = og && og.pub === 'hold';
  var map = {
    phyLead: hold ? 'フィジカルAIの研究の現在地と、社会実装に向けた課題を語る、単独の基調講演です（題目は仮）。'
                  : 'ヒューマノイドと汎用ロボット研究の第一人者である尾形氏が、フィジカルAIの研究の現在地と、社会実装に向けた課題を語る、単独の基調講演です（題目は仮）。',
    timeRange: first.t + ' – ' + last.e + '（案）',
    closingTime: closing ? closing.t + ' – ' + closing.e + '（予定）' : ''
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-bind]'), function(el){
    var k = el.getAttribute('data-bind'); if(map[k] !== undefined) el.textContent = map[k];
  });
};
