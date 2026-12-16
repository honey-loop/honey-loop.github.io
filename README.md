# Honey Loop Official Site

静的なアーティストサイト。`index.html`(トップ) / `music.html`(全作品一覧) / `music/*.html`(作品ごとのページ) /
`css/style.css` / `js/main.js` で動作します。海外向けのアーティストなので、サイトの表示はすべて英語です。仕組みは Sirius Official Site と同じで、デザインだけが別です。

公開URL: https://honey-loop.github.io/

## サイト構成

- `index.html`: トップページ。Hero(SNS/配信サービスのフォロー導線つき) → New Release → Music(最新作ティーザー) → Goods → Profile+Contact
- `music.html`: 全作品一覧ページ
- `music/<ハッシュ>.html`: 作品ごとのランディングページ。ジャケット・収録曲・Apple Music/Spotify/YouTube Music/LINE MUSIC/Amazon Musicへの
  直リンク・「その他の配信サービスはこちら」(TuneCoreのスマートリンクへ)を掲載。各サービスへの直リンクは作品ごとの linkco.re ページに
  埋め込まれている TuneCore のリダイレクトURL(`tunecore.co.jp/to/{サービス}/{ID}`)を読み取って取得し、
  `data/tracks.json` の `serviceLinks` に保存します。全サービス分がそろうまでは、毎回の自動同期で取り直します。
- `privacy.html`: 外部送信の説明ページ(Google Fonts・Meta)と、Metaへの送信の停止ボタン

## デザインで使っているもの

- フォント(Google Fonts、いずれも SIL Open Font License): Fraunces(見出し) / Nunito(本文) / Caveat(手書き風)
- Lenis(MIT、`js/vendor/lenis.min.js`): なめらかなスクロール
- Rough Notation(MIT、`js/vendor/rough-notation.iife.js`): 見出しの手描き風の下線
- 色・角丸・フォントは `css/style.css` の先頭の変数で管理しています

## アクセス解析(Google アナリティクス・Metricool)

Google アナリティクスは設定済み(測定ID `G-77H4PXJ6FQ`)、Metricool は未設定です。設定・変更するときは `scripts/sync_tunecore.py` の `GA_MEASUREMENT_ID` / `METRICOOL_HASH` に値を入れて
`python scripts/sync_tunecore.py --regenerate` を実行すると、全ページの `<head>` にタグが入ります。
あわせて `privacy.html` に、そのサービスの説明(送信する情報・送信先・停止方法)と最終更新日を追記してください。

## Meta広告の計測(配信先ボタンのクリック)

仕組みは入っていますが、**送信はOFF**です(`js/meta-click.js` の `CONFIG.enabled` が `false`、Pixel ID も未設定)。
OFF の間は Meta のスクリプトを読み込まず、何も送りません。

- 有効化の手順: `CONFIG.pixelId` に Honey Loop 用の Pixel ID を入れる → 広告のURLパラメータ
  (`utm_source=meta` と `utm_medium=paid_social`)を確認 → `CONFIG.enabled` を `true` にして公開 →
  Meta「テストイベント」で受信を確認 → 実際に送られた項目が `privacy.html` の記載と合っているか照合
- 送信される条件(すべて必要): 送信ON / 公開サイト上 / 作品ページ / URLに上記の広告用パラメータがある /
  ブラウザのタイムゾーンが日本 / `privacy.html` の停止ボタンで停止していない
- 対象: 配信先ボタンがある全作品のページ。特定の作品を外す場合は `scripts/sync_tunecore.py` の
  `META_CLICK_EXCLUDED` にその作品のハッシュを入れて `--regenerate` で作り直します
- コンバージョンAPI(サーバー経由の送信): `CONFIG.capiEndpoint` に中継先のURLを入れている間だけ送ります(現在は空)
- Google アナリティクスを設定すると、配信先ボタンのクリックは `streaming_service_click`
  (値は `song_id` と `service`)として全訪問者について送られます

## 新作の自動反映について

`scripts/sync_tunecore.py` が TuneCore のアーティストページ ( https://www.tunecore.co.jp/artists/honeyloop ) を
チェックし、`data/tracks.json` にない作品があれば

1. ジャケット画像を `images/jackets/` にダウンロード
2. `data/tracks.json` に追記(作品名・配信日・収録曲・客演作品の場合は主アーティスト名)
3. `index.html` の最新作ティーザー・「New Release」表示・カウントダウンを更新
4. `music.html` の全作品一覧を更新
5. `music/<ハッシュ>.html` を新規生成

を行います。`.github/workflows/sync.yml` により毎日 01:00 JST に自動実行され、変更があれば
自動でコミット・push されます(GitHub Pages により、push だけで公開サイトにも反映されます)。

- 手動で今すぐ実行したい場合: GitHub の Actions タブ → 「Sync TuneCore」→ Run workflow
- ローカルで試す場合: `python scripts/sync_tunecore.py`
- テンプレートを直した後などに、ローカルの `data/tracks.json` から
  `index.html` / `music.html` / 作品ページを全部作り直したい場合: `python scripts/sync_tunecore.py --regenerate`
- TuneCoreには載っているが**サイトには出したくない作品**がある場合は、`data/excluded_tracks.json` に
  その作品の linkco.re のハッシュ(例 `https://linkco.re/XXXXXXXX` の `XXXXXXXX` 部分)を追記し、
  `data/tracks.json` から該当作品を消して `--regenerate` を実行してください。以後、自動同期はその作品を無視します。
- 他アーティストの曲に客演した作品(例: Sirius「Only Me (feat. Honey Loop)」)も一覧に載ります。
  作品ページのアーティスト名には主アーティストの名前が出ます。
- 収録曲名やアーティスト名を TuneCore 側で直すと、次回の同期でサイトにも反映されます。

TuneCore に公式APIは無いため、ページに埋め込まれたデータ(`<script id="__NEXT_DATA__">` のJSON)を解析する
非公式な方法です。TuneCore側のサイト実装が変わると動かなくなる可能性があります。

- 作品名・配信日・ジャケットのどれかがまだ載っていない作品は、警告を出してスキップし、翌日以降の同期で取り込みます
- ジャケットは「その作品自身のリリースID(`/r<ID>/`)の画像」で、かつ正方形のものだけ採用します
- 配信日が直近14日以内〜配信予定の作品は、毎回ジャケットを取り直し、保存済みの画像と違えば差し替えます
