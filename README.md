<p align="center">
  <img src="assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="docs/i18n/README.es.md">Español</a> ·
  <a href="docs/i18n/README.pt.md">Português</a> ·
  <a href="docs/i18n/README.fr.md">Français</a> ·
  <a href="docs/i18n/README.de.md">Deutsch</a> ·
  <a href="docs/i18n/README.ru.md">Русский</a> ·
  <a href="docs/i18n/README.zh.md">简体中文</a> ·
  <a href="docs/i18n/README.ja.md">日本語</a> ·
  <a href="docs/i18n/README.ko.md">한국어</a>
</p>

# Local OCR LLM

Convert **images and PDFs to Markdown** using a **local** AI model
([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)).
Nothing leaves your machine.

Each conversion outputs **two files**:

1. `document.md` — the extracted text or description in Markdown.
2. `document.integrity.json` — SHA-256 of the original file, SHA-256 of the Markdown,
   ISO 8601 timestamp, and a tamper-evident canonical signature.

Available on **three platforms** sharing the same core codebase, with **full UI and prompt support in 9 languages** (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어):

| Platform | Format | Size |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3.6 MB |
| Android 6+ | `.apk` (Capacitor) | ~3.7 MB |
| Chrome / Edge | MV3 extension (side panel) | ~0.5 MB |

➡️ **[Download the latest release](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## Processing Modes

| Mode | What it does | Temperature |
|---|---|---|
| **Extract document text** | Transcribes PDFs page by page while preserving structure (headings, lists, tables). | 0.1 |
| **Extract image text** | Pure OCR: only the visible text, without interpretation. | 0.1 |
| **Describe image** | Narrative description of the image content. | 0.6 |

All three prompts and temperatures are **editable** from Settings. Switching the interface language automatically updates unmodified default prompts while keeping any custom prompts intact.

---

## Getting Started

### 1. Set up LM Studio

1. Install [LM Studio](https://lmstudio.ai/).
2. Download the **GLM-OCR** model (`zai-org/GLM-OCR`).
3. Go to the **Developer** tab → load the model → **Status: Running**.
4. Note the server URL: `http://127.0.0.1:1234` by default.

### 2. Install the application

**Windows** — run the `.msi` installer.

**Android** — copy the `.apk` to your phone, allow "Install unknown apps", and open it.

**Chrome / Edge** — unzip the `.zip`, open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked**.

### 3. Configure the connection

Open **Settings** and click **Test connection**. If everything is ready, you will see the list of loaded models with yours highlighted.

> ### ⚠️ On Android, use your local network IP
>
> `127.0.0.1` on a phone points **to the phone itself**, not to your PC. You need the
> local IP address of the computer running LM Studio, e.g. `http://192.168.1.50:1234`.
>
> Find it with `ipconfig` (Windows) or `ip addr` (Linux/macOS) on your PC.
> Also enable **Serve on Local Network** in LM Studio so it accepts connections from
> other devices on your LAN.
>
> The app rejects `127.0.0.1` on Android and guides you automatically.

---

## Integrity Verification

The `.integrity.json` file lets you prove later that a Markdown file matches a specific original document and was not altered.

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

### Quick check

```bash
# Linux / macOS
sha256sum invoice.pdf invoice.md
```
```powershell
# Windows
Get-FileHash invoice.pdf -Algorithm SHA256
Get-FileHash invoice.md  -Algorithm SHA256
```

Compare the values with `original.sha256` and `output.sha256`.

### Full check

```bash
python scripts/verify_integrity.py invoice.integrity.json \
       --original invoice.pdf --markdown invoice.md
```

Validates three things and exits with `0` or `1`:

1. **The JSON record's own signature.** `signature` is the SHA-256 of the canonicalized JSON (sorted keys, no whitespace) with `signature: null`. Changing any field—including the timestamp—invalidates the signature.
2. The SHA-256 of the original file.
3. The SHA-256 of the Markdown file.

> **Important detail:** `temperature` is stored as a 4-decimal string (`"0.1000"`). JavaScript serializes `1.0` as `1` while Python serializes `1.0`, so without normalization the same record would produce different hashes across languages. Cross-language reproducibility is tested in `scripts/test_integrity.mjs`.

### What it does NOT guarantee

The signature is a **hash**, not a public-key cryptographic signature: it proves **integrity** (the content did not change), not **authorship** (who created it). For authorship, sign the `.integrity.json` with a private key or use a trusted timestamp authority.

---

## Building from Source

> This project **does not use GitHub Actions for builds**: all binaries are built locally and uploaded to the release.

### Requirements

| Component | Purpose | Tested version |
|---|---|---|
| Node.js | All three frontends | 22.14 |
| Python | Build & release scripts | 3.13 |
| Rust + MSVC | Windows MSI | 1.99 / VS 2026 |
| JDK | Android APK | 17 / 21 (Temurin) |
| Android SDK | Android APK | build-tools 36.1, platform 35–36 |

### Steps

```bash
git clone https://github.com/jhonsu01/LOCAL-OCR-LLM.git
cd LOCAL-OCR-LLM

# 1. Generate icons for all three platforms
python scripts/generate_icons.py

# 2. Android project (generated by Capacitor)
cd mobile && npm install && npx cap add android && cd ..
python scripts/generate_icons.py --only android

# 3. Signing keystore (kept outside git)
python scripts/setup_keystore.py

# 4. Build everything
python scripts/build_all.py
```

Artifacts are placed in `release-artifacts/` alongside `SHA256SUMS.txt`.

```bash
python scripts/build_all.py --only extension   # build one target
python scripts/build_all.py --skip android     # skip one target
```

### Publishing a release

```bash
python scripts/release.py --bump patch
python scripts/release.py --set 1.2.0 --notes "Add 9-language multilingual support"
python scripts/release.py --dry-run            # dry run without publishing
```

`release.py` bumps versions, compiles all targets, publishes the GitHub release, **verifies every asset uploaded**, and only then cleans up older releases (pass `--keep-old` to keep them).

---

## Architecture

```
shared/                    ← single source of truth
├── core/                  platform-agnostic logic
│   ├── i18n.js            9-language translations & locale resolution
│   ├── integrity.js       SHA-256, canonical JSON, signature
│   ├── lm-client.js       OpenAI-compatible LM Studio client
│   ├── processor.js       OCR pipeline orchestrator
│   ├── pdf.js             pdf.js rasterization
│   ├── config.js          configuration & endpoint validation
│   └── modes.js           localized prompts & temperatures
├── platform/              adapters (storage · HTTP · file saving)
│   ├── chrome.js          chrome.storage · chrome.downloads
│   ├── tauri.js           plugin-store · plugin-fs · plugin-dialog · plugin-http
│   └── capacitor.js       Preferences · Filesystem · CapacitorHttp
└── ui/                    shared interface (HTML · CSS · JS)

extension/  desktop/  mobile/     ← consume shared/ via scripts/sync_shared.mjs
docs/i18n/                        ← localized READMEs (8 translations)
scripts/                          ← build, versioning, release, verification
```

`scripts/sync_shared.mjs` copies `shared/` into each target before building, so core and UI updates reach all three platforms simultaneously.

### Why two native shells

**Tauri** for Windows: ~3.6 MB installer vs ~120 MB for Electron.
**Capacitor** for Android: only requires Gradle, JDK, and the Android SDK without needing an NDK Rust cross-compilation toolchain.

---

## Privacy

- **All processing is local.** Images and PDFs are sent only to the LM Studio endpoint you configure.
- No telemetry, no analytics, no third-party calls.
- The optional API key is stored **unencrypted** in local app storage (intended for local servers; do not store sensitive paid API keys here).
- The Android APK permits cleartext HTTP traffic because LM Studio serves over HTTP on the local LAN. See `mobile/android/app/src/main/res/xml/network_security_config.xml`.

## Known Limitations

- Encrypted or DRM-protected PDFs cannot be processed.
- Each PDF page is processed independently: a table split across two pages may be segmented.
- Images are resized to 2048 px on the longest side by default (configurable).
- OCR accuracy depends on the model and render resolution; increase the PDF render scale if needed.

## License

MIT — see [LICENSE](LICENSE).

pdf.js is by Mozilla Foundation, licensed under Apache 2.0.

---

## Support the Project

Local OCR LLM is **free and open source**, with no ads, no telemetry, and no paywalls. If you find it useful and want to support its development:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

Thanks for lending a hand ☕
