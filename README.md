# 「勝利の女神：NIKKE」キャラクターいえるかな？

『勝利の女神：NIKKE』の実装キャラクター（計209体）を思い出して入力する、非商用・日英対応のファンメイド記憶クイズ Web アプリです。

## ローカル実行

```bash
npm install
npm run dev
```

## 検証・ビルド

```bash
npm run verify:data
npm run typecheck
npm run test:unit
npm run build
npm run preview
```

## GitHub Pages への公開手順

`vite.config.ts` で `base: "./"` を設定済みのため、任意のリポジトリ名（サブパス配信・独自ドメイン両対応）のまま公開できます。

1. GitHub で新規リポジトリを作成します（例：`nikke_chara_guess`）。
2. このディレクトリを初期化して `main` ブランチへプッシュします：

   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/<あなたのユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```

3. GitHub リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定します。
4. `main` ブランチへのプッシュ（または **Actions → Deploy to GitHub Pages → Run workflow**）で自動ビルド＆公開されます。

## 権利表記

©PROXIMA BETA PTE. LTD. ©SHIFT UP CORP.  
本サイトは非商用のファンメイド（二次創作）クイズであり、[公式二次創作ガイドライン](https://nikke-jp.com/newsdetail.html?content_id=6ceea49fa5fbca44daa9044a7d6b8f6b6fb9)に基づき公式素材を使用しています。SHIFT UPおよびLevel Infiniteとは一切関係ありません。
