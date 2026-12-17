# 生成AI Ready Conference 2027 — サンプルサイト

登壇打診用のサンプルLP（静的サイト）と、住友商事様向けの商談用ページ。

## 構成
- `src/data.js` … 登壇者（`status`: `confirmed`=登壇決定／`expected`=登壇調整中）、経歴（`BIOS`）、プログラム
- `src/body.html` / `src/style.css` / `src/app.js` … 一般向けサイト
- `src/sumitomo.html` / `src/private.css` … 商談用ページ（一般公開しない）
- `build.py` … ビルド
- `assets/speakers/` … 登壇者写真　`assets/logos/` … DMMのAI関連サービスのロゴ（ビジネスAI／学び放題）　`assets/key-visual.png` … メインビジュアル
- `src/config.json` … 主催の正式表記・英文名・略称（REDINA／レディナ）と、その表示切替（`showAbbr`）
- `assets/eventory/` … Eventory用の素材（ロゴ・メール用画像・正方形の登壇者写真・円形プレビュー）
- `CONFIRMATION.md` … **商談前・本番前に確認が必要な情報**
- `EVENTORY_HANDOFF.md` … **Eventoryへの引き継ぎメモ（11/30キックオフ用）**

## ビルドと閲覧
```bash
python3 build.py
```
- 一般向けサイト: `dist/index.html`（ブラウザで開く）。`dist/artifact.html` は Artifact 公開用の断片
- 商談用ページ: `private/sumitomo.html`（ローカルで開く）。ナビには載せておらず、`dist/` や Artifact の公開物には含まれません
- 写真は `../assets/…` を相対参照するため、リポジトリのフォルダ構成のまま開いてください

## 掲載可否・協賛ロゴの切り替え
- 登壇者の対外掲載: `src/data.js` の `pub`（`ok`／`nophoto`＝写真未回収でプレースホルダー／`hold`＝「登壇者調整中」表示）
- 協賛ロゴ: `SPONSORS` の `confirmed` を `true` にしたものだけ表示（それ以外は「Coming soon」の枠）
- 主催名の略称「REDINA（レディナ）」: `src/config.json` の `showAbbr` を `false` にすると、略称と読みを一括で非表示にできます（現在は表示）

## 登壇状況の更新方法
`src/data.js` の `status` を変更して `python3 build.py` を実行すると、登壇者一覧・特集・プロフィール・プログラム・所属企業欄の表示が一括で変わります。承諾を確認できた方のみ `confirmed` にしてください。

## 写真・経歴の出典（Web公開素材。使用前に各権利者へ確認してください）
| 登壇者 | 写真の出典 |
|---|---|
| 鴨居 啓人 | Algomatic 公式サイト「私たちについて」 |
| 橘 大地 | 日本の人事部 インタビュー記事 |
| 小澤 健祐 | AIsmiley ウェビナーページ |
| 小野 和俊 | エンジニアtype 記事画像（2020年） |
| 成田 敏博 | Salesforce 日本ブログ インタビュー |
| 茶圓 将裕 | デジライズ 公式サイト 役員紹介 |
| 尾形 哲也 | 講師紹介サイト（koushi-select.com）。早稲田大学公式サイトの画像は自動取得できなかったため、Web上の公開素材 |
| 上野 千紘 | JBpress Innovation Review の著者プロフィール写真（400×400） |
| 入部 翔吾 | DMMオンラインサロン「これからのデジタルマーケティングを考える」イベントページ（lp.lounge.dmm.com/ai-to-ai）の登壇者写真 |
| 小田 健太郎・越川 滋代 | ご提供いただいた写真 |

経歴・実績（`BIOS`）は、各社公式サイト・PR TIMES・インタビュー記事・研究者データベース等の公開情報の要約です。

ロゴ: Google Cloud・サイバーエージェント・LINEヤフー・Algomatic・デジライズ・PeopleX は各社公式サイトの画像（サイバーエージェントは白抜きを濃紺に着色）。DMM.com（p-smith.com の公式ロゴ）、DMMビジネスAI（dmm-businessai.com）、DMM 生成AI CAMP 学び放題（genai.dmm.com）の各公式サイトの画像。
