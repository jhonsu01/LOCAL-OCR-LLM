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
  <a href="README.ja.md">日本語</a> ·
  <strong>한국어</strong>
</p>

# Local OCR LLM

**로컬** AI 모델([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR))을 사용하여 **이미지와 PDF를 Markdown으로 변환**합니다. 어떤 데이터도 기기 밖으로 전송되지 않습니다.

변환할 때마다 **두 개의 파일**이 생성됩니다:

1. `document.md` — 추출된 텍스트 또는 이미지 설명 (Markdown).
2. `document.integrity.json` — 원본 SHA-256, Markdown SHA-256, ISO 8601 타임스탬프 및 위변조를 탐지할 수 있는 정규화 서명.

단일 코어를 공유하는 **3개 플랫폼**과 **9개 언어의 완전한 UI 및 프롬프트**를 지원합니다 (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어):

| 플랫폼 | 형식 | 크기 |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3.6 MB |
| Android 6+ | `.apk` (Capacitor) | ~3.7 MB |
| Chrome / Edge | MV3 확장 프로그램 (사이드 패널) | ~0.5 MB |

➡️ **[최신 릴리스 다운로드](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## 처리 모드

| 모드 | 기능 | 온도 |
|---|---|---|
| **문서 텍스트 추출** | 구조(제목, 목록, 표)를 유지하며 PDF를 페이지별로 충실하게 전사합니다. | 0.1 |
| **이미지 텍스트 추출** | 순수 OCR: 해석 없이 이미지에 보이는 텍스트만 추출합니다. | 0.1 |
| **이미지 설명** | 이미지 내용에 대한 서술형 설명을 생성합니다. | 0.6 |

세 가지 프롬프트와 온도는 모두 **설정**에서 수정할 수 있습니다. 인터페이스 언어를 변경하면 사용자가 수정하지 않은 기본 프롬프트도 자동으로 함께 변경됩니다.

---

## 시작하기

### 1. LM Studio 준비

1. [LM Studio](https://lmstudio.ai/)를 설치합니다.
2. **GLM-OCR** 모델(`zai-org/GLM-OCR`)을 다운로드합니다.
3. **Developer** 탭 → 모델 로드 → **Status: Running**.
4. 기본 서버 URL은 `http://127.0.0.1:1234`입니다.

### 2. 앱 설치

**Windows** — `.msi` 설치 프로그램을 실행합니다.

**Android** — `.apk`를 휴대폰으로 복사하고 “알 수 없는 출처 앱 설치”를 허용한 뒤 엽니다.

**Chrome / Edge** — `.zip` 압축을 풀고 `chrome://extensions`에서 **개발자 모드**를 켠 다음 **압축해제된 확장 프로그램을 로드합니다**를 클릭합니다.

### 3. 연결 설정

**설정**을 열고 **연결 테스트**를 누르면 로드된 모델 목록과 함께 지정한 모델이 강조 표시됩니다.

> ### ⚠️ Android에서는 로컬 네트워크 IP를 사용하세요
>
> 모바일에서 `127.0.0.1`은 PC가 아니라 **휴대폰 자체**를 가리킵니다. LM Studio가 실행 중인 PC의 로컬 IP(예: `http://192.168.1.50:1234`)를 입력하세요.
>
> PC에서 `ipconfig`(Windows) 또는 `ip addr`(Linux/macOS)로 IP를 확인하고 LM Studio에서 **Serve on Local Network**를 활성화하세요.
>
> Android 앱은 `127.0.0.1` 입력을 자동으로 차단하고 안내합니다.

---

## 무결성 검증

`.integrity.json` 파일은 나중에 Markdown 결과가 특정 원본 파일에서 생성되었으며 변조되지 않았음을 증명하는 데 사용됩니다.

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

### 빠른 확인

```bash
# Linux / macOS
sha256sum invoice.pdf invoice.md
```
```powershell
# Windows
Get-FileHash invoice.pdf -Algorithm SHA256
Get-FileHash invoice.md  -Algorithm SHA256
```

### 전체 검증

```bash
python scripts/verify_integrity.py invoice.integrity.json \
       --original invoice.pdf --markdown invoice.md
```

정규화된 JSON 서명(`signature: null`, 키 정렬, 공백 없음), 원본 SHA-256, Markdown SHA-256을 모두 검증합니다.

> **중요 세부 사항:** `temperature`는 소수점 4자리 문자열(`"0.1000"`)로 저장되어 JavaScript와 Python 간에 동일한 해시를 보장합니다 (`scripts/test_integrity.mjs`에서 교차 검증).

### 보장하지 않는 사항

서명은 공개 키 서명이 아닌 **해시**입니다. **무결성**(내용이 변경되지 않음)은 증명하지만 **작성자**는 증명하지 않습니다.

---

## 소스에서 빌드

> 이 프로젝트는 **GitHub Actions를 빌드에 사용하지 않습니다**: 모든 바이너리는 로컬에서 빌드되어 릴리스에 업로드됩니다.

| 구성 요소 | 용도 | 테스트된 버전 |
|---|---|---|
| Node.js | 3개 플랫폼 프론트엔드 | 22.14 |
| Python | 빌드 및 릴리스 스크립트 | 3.13 |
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

생성된 파일은 `SHA256SUMS.txt`와 함께 `release-artifacts/`에 저장됩니다.

---

## 아키텍처

```
shared/                    ← 단일 진실 공급원
├── core/                  플랫폼 독립 로직 (i18n, integrity, lm-client, processor, pdf, config, modes)
├── platform/              어댑터 (chrome.js · tauri.js · capacitor.js)
└── ui/                    공유 UI (HTML · CSS · JS)

extension/  desktop/  mobile/     ← scripts/sync_shared.mjs로 동기화
docs/i18n/                        ← 번역된 README (8개 언어)
scripts/                          ← 빌드, 버전 관리, 릴리스, 검증
```

---

## 개인정보 보호 및 제한 사항

- **모든 처리는 로컬에서 수행됩니다.** 텔레메트리, 분석, 외부 호출이 전혀 없습니다.
- 선택적 API 키는 로컬 저장소에 평문으로 저장됩니다 (로컬 서버용).
- 암호화되거나 DRM이 적용된 PDF는 처리할 수 없습니다.
- 이미지는 기본적으로 긴 변 2048 px로 조정됩니다 (설정 가능).

## 라이선스

MIT — [LICENSE](../../LICENSE) 참고. pdf.js는 Mozilla Foundation의 Apache 2.0 라이선스를 따릅니다.

---

## 프로젝트 후원

Local OCR LLM은 광고와 텔레메트리가 없는 **무료 오픈소스** 프로젝트입니다. 도움이 되었다면 개발을 후원해 주세요:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

응원해 주셔서 감사합니다 ☕
