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
  <strong>简体中文</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

使用**本地** AI 模型（[LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)）将**图片和 PDF 转换为 Markdown**。所有数据均不离开你的设备。

每次转换都会生成**两个文件**：

1. `document.md` — 提取的文字或图片描述（Markdown 格式）。
2. `document.integrity.json` — 原文件 SHA-256、Markdown SHA-256、ISO 8601 时间戳以及可检测篡改的规范化签名。

支持**三大平台**共享同一套核心代码，并提供 **9 种语言的完整界面与提示词支持**（English、Español、Português、Français、Deutsch、Русский、简体中文、日本語、한국어）：

| 平台 | 格式 | 大小 |
|---|---|---|
| Windows 10/11 | `.msi`（Tauri） | ~3.6 MB |
| Android 6+ | `.apk`（Capacitor） | ~3.7 MB |
| Chrome / Edge | MV3 扩展（侧边栏） | ~0.5 MB |

➡️ **[下载最新版本](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## 处理模式

| 模式 | 功能 | 温度 |
|---|---|---|
| **提取文档文字** | 逐页转录 PDF，保留原始结构（标题、列表、表格）。 | 0.1 |
| **提取图片文字** | 纯 OCR：仅输出图片中可见的文字，不做解释。 | 0.1 |
| **描述图片** | 生成图片内容的叙述性描述。 | 0.6 |

三种模式的提示词与温度均可在**设置**中自由修改。切换界面语言时，未自定义的默认提示词会同步切换，自定义提示词则会被保留。

---

## 快速开始

### 1. 配置 LM Studio

1. 安装 [LM Studio](https://lmstudio.ai/)。
2. 下载 **GLM-OCR** 模型（`zai-org/GLM-OCR`）。
3. 进入 **Developer** 标签页 → 加载模型 → **Status: Running**。
4. 默认服务地址为 `http://127.0.0.1:1234`。

### 2. 安装应用

**Windows** — 运行 `.msi` 安装包。

**Android** — 将 `.apk` 复制到手机，允许“安装未知来源应用”后打开安装。

**Chrome / Edge** — 解压 `.zip`，打开 `chrome://extensions`，启用**开发者模式**，点击**加载已解压的扩展程序**。

### 3. 测试连接

打开**设置**并点击**测试连接**。若配置正确，将列出已加载的模型并高亮显示你指定的模型。

> ### ⚠️ 在 Android 上请使用局域网 IP
>
> 手机上的 `127.0.0.1` 指向**手机自身**，而不是你的电脑。请输入运行 LM Studio 的电脑局域网 IP，例如 `http://192.168.1.50:1234`。
>
> 可在电脑上运行 `ipconfig`（Windows）或 `ip addr`（Linux/macOS）查看 IP，并在 LM Studio 中开启 **Serve on Local Network**。
>
> Android 版会自动拦截 `127.0.0.1` 并给出提示。

---

## 完整性校验

`.integrity.json` 文件可用于事后证明某份 Markdown 确实由指定原始文件生成且未被篡改。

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

### 快速校验

```bash
# Linux / macOS
sha256sum invoice.pdf invoice.md
```
```powershell
# Windows
Get-FileHash invoice.pdf -Algorithm SHA256
Get-FileHash invoice.md  -Algorithm SHA256
```

### 完整校验

```bash
python scripts/verify_integrity.py invoice.integrity.json \
       --original invoice.pdf --markdown invoice.md
```

依次验证 JSON 自身签名（`signature: null`、键排序、无空格的规范化 SHA-256）、原文件 SHA-256 以及 Markdown SHA-256。

> **关键细节：** `temperature` 以 4 位小数字符串保存（`"0.1000"`），确保 JavaScript 与 Python 校验结果完全一致（见 `scripts/test_integrity.mjs`）。

### 不提供的保证

签名本质上是**哈希值**而非公钥签名：它证明**完整性**（内容未被修改），不证明**作者身份**。

---

## 从源码构建

> 本项目**不使用 GitHub Actions 构建**：所有安装包均在本地编译并上传至 Release。

| 组件 | 用途 | 已测试版本 |
|---|---|---|
| Node.js | 三个平台前端 | 22.14 |
| Python | 构建与发布脚本 | 3.13 |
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

所有构建产物与 `SHA256SUMS.txt` 将输出至 `release-artifacts/`。

---

## 架构

```
shared/                    ← 唯一代码真相来源
├── core/                  跨平台核心逻辑（i18n, integrity, lm-client, processor, pdf, config, modes）
├── platform/              平台适配器（chrome.js · tauri.js · capacitor.js）
└── ui/                    共享界面（HTML · CSS · JS）

extension/  desktop/  mobile/     ← 通过 scripts/sync_shared.mjs 同步
docs/i18n/                        ← 多语言 README（8 种翻译）
scripts/                          ← 构建、版本管理、发布、完整性校验
```

---

## 隐私与已知限制

- **全部本地处理。** 无遥测、无分析统计、无第三方请求。
- 可选 API 密钥明文保存在本地存储中（面向本地服务器，请勿填入重要付费密钥）。
- 不支持加密或受 DRM 保护的 PDF。
- 图片默认按长边 2048 px 缩放（可在设置中调整）。

## 许可证

MIT — 详见 [LICENSE](../../LICENSE)。pdf.js 归 Mozilla Foundation 所有，采用 Apache 2.0 许可证。

---

## 支持项目

Local OCR LLM 完全**免费且开源**，无广告、无遥测、无付费功能。如果它对你有帮助：

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

感谢你的支持 ☕
