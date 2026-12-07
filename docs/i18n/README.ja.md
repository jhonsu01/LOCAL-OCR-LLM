<p align="center">
  <img src="../../assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">简体中文</a> ·
  <strong>日本語</strong> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

**ローカル** AI モデル（[LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)）を使って、**画像や PDF を Markdown に変換**します。データが端末の外へ送信されることはありません。

各変換で **2つのファイル** が出力されます：

1. `document.md` — 抽出されたテキストまたは説明（Markdown 形式）。
2. `document.integrity.json` — 元ファイルの SHA-256、Markdown の SHA-256、ISO 8601 タイムスタンプ、改ざんを検知できる正規化署名。

共通コアによる **3プラットフォーム対応** と、**9言語の完全な UI・プロンプト対応**（English、Español、Português、Français、Deutsch、Русский、简体中文、日本語、한국어）：

| プラットフォーム | 形式 | サイズ |
|---|---|---|
| Windows 10/11 | `.msi`（Tauri） | 約 3.6 MB |
| Android 6+ | `.apk`（Capacitor） | 約 3.7 MB |
| Chrome / Edge | MV3 拡張機能（サイドパネル） | 約 0.5 MB |

➡️ **[最新リリースをダウンロード](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## 処理モード

| モード | 内容 | 温度 |
|---|---|---|
| **文書テキストを抽出** | 構造（見出し・リスト・表）を保ちつつ PDF を1ページずつ忠実に文字起こしします。 | 0.1 |
| **画像のテキストを抽出** | 純粋な OCR：画像内に見える文字のみを抽出します。 | 0.1 |
| **画像を説明** | 画像の内容を文章で詳しく説明します。 | 0.6 |

3つのプロンプトと温度はすべて **設定** から編集可能です。言語を切り替えると、未編集のデフォルトプロンプトも自動的に切り替わります（カスタムプロンプトは保持されます）。

---

## はじめに

### 1. LM Studio を準備

1. [LM Studio](https://lmstudio.ai/) をインストールします。
2. **GLM-OCR** モデル（`zai-org/GLM-OCR`）をダウンロードします。
3. **Developer** タブ → モデルを読み込む → **Status: Running**。
4. デフォルト URL は `http://127.0.0.1:1234` です。

### 2. アプリをインストール

**Windows** — `.msi` インストーラーを実行します。

**Android** — `.apk` を端末にコピーし、「提供元不明のアプリのインストール」を許可して開きます。

**Chrome / Edge** — `.zip` を解凍し、`chrome://extensions` を開いて **デベロッパーモード** を有効にし、**パッケージ化されていない拡張機能を読み込む** をクリックします。

### 3. 接続を確認

**設定** を開いて **接続テスト** を押すと、読み込み済みモデル一覧が表示され、指定モデルがハイライトされます。

> ### ⚠️ Android ではローカルネットワークの IP を使用してください
>
> スマホでの `127.0.0.1` は PC ではなく **スマホ自身** を指します。LM Studio を動かしている PC のローカル IP（例: `http://192.168.1.50:1234`）を入力してください。
>
> PC で `ipconfig`（Windows）または `ip addr`（Linux/macOS）を実行して IP を確認し、LM Studio の **Serve on Local Network** を有効にしてください。
>
> Android アプリは `127.0.0.1` を自動検出し案内を表示します。

---

## 整合性検証

`.integrity.json` により、Markdown が特定の元ファイルから生成され改ざんされていないことを後から検証できます。

```jsonc
{
  "version": "1.0",
  "algorithm": "SHA-256",
  "timestamp": "2026-08-09T18:43:21.123Z",
  "original":   { "name": "invoice.pdf", "size": 124532, "sha256": "abc…" },
  "output":     { "name": "invoice.md",  "bytes": 4521,  "sha256": "def…" },
  "processing": { "model": "glm-ocr", "mode": "extract_document_text",
                  "temperature": "0.1000", "pageCount": 3, "platform": "tauri" },
  "signature": "ghi…"
}
```

### クイック確認

```bash
# Linux / macOS
sha256sum invoice.pdf invoice.md
```
```powershell
# Windows
Get-FileHash invoice.pdf -Algorithm SHA256
Get-FileHash invoice.md  -Algorithm SHA256
```

### 完全検証

```bash
python scripts/verify_integrity.py invoice.integrity.json \
       --original invoice.pdf --markdown invoice.md
```

正規化 JSON の署名（`signature: null`、キー昇順、空白なし）、元ファイルの SHA-256、Markdown の SHA-256 の3点を検証します。

> **重要ポイント：** `temperature` は小数点以下4桁の文字列（`"0.1000"`）で保存されるため、JavaScript と Python で常に同一のハッシュが得られます（`scripts/test_integrity.mjs` でテスト済み）。

### 保証されない点

署名は公開鍵署名ではなく **ハッシュ** です。**整合性**（改ざんされていないこと）を証明しますが、**作成者** は証明しません。

---

## ソースからのビルド

> 本プロジェクトは **GitHub Actions をビルドに使用しません**。すべてのバイナリはローカルでビルドしてリリースにアップロードされます。

| コンポーネント | 用途 | 検証済みバージョン |
|---|---|---|
| Node.js | 3プラットフォームのフロントエンド | 22.14 |
| Python | ビルド・リリーススクリプト | 3.13 |
| Rust + MSVC | Windows MSI | 1.99 / VS 2026 |
| JDK | Android APK | 17 / 21 (Temurin) |
| Android SDK | Android APK | build-tools 36.1, platform 35–36 |

```bash
git clone https://github.com/jhonsu01/LOCAL-OCR-LLM.git
cd LOCAL-OCR-LLM

python scripts/generate_icons.py
cd mobile && npm install && npx cap add android && cd ..
python scripts/generate_icons.py --only android
python scripts/setup_keystore.py
python scripts/build_all.py
```

成果物は `SHA256SUMS.txt` とともに `release-artifacts/` に出力されます。

---

## アーキテクチャ

```
shared/                    ← 単一の信頼できるソース
├── core/                  プラットフォーム非依存ロジック（i18n, integrity, lm-client, processor, pdf, config, modes）
├── platform/              アダプター（chrome.js · tauri.js · capacitor.js）
└── ui/                    共通 UI（HTML · CSS · JS）

extension/  desktop/  mobile/     ← scripts/sync_shared.mjs で同期
docs/i18n/                        ← 多言語 README（8言語）
scripts/                          ← ビルド・バージョン管理・リリース・検証
```

---

## プライバシーと制限事項

- **すべてローカル処理。** テレメトリ、解析、外部送信は一切ありません。
- 任意の API キーはローカルストレージに平文で保存されます（ローカルサーバー向け）。
- 暗号化または DRM 保護された PDF は処理できません。
- 画像は既定で長辺 2048 px にリサイズされます（設定変更可）。

## ライセンス

MIT — [LICENSE](../../LICENSE) を参照。pdf.js は Mozilla Foundation による Apache 2.0 ライセンスです。

---

## プロジェクトを支援

Local OCR LLM は広告・テレメトリなしの **完全無料オープンソース** です。お役に立ちましたらぜひご支援ください：

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

ご支援ありがとうございます ☕
