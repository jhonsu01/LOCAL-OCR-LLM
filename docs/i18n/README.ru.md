<p align="center">
  <img src="../../assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <strong>Русский</strong> ·
  <a href="README.zh.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

Конвертируйте **изображения и PDF в Markdown** с помощью **локальной** модели ИИ
([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)).
Никакие данные не покидают ваш компьютер.

Каждое преобразование создаёт **два файла**:

1. `document.md` — извлечённый текст или описание в формате Markdown.
2. `document.integrity.json` — SHA-256 исходного файла, SHA-256 Markdown,
   метка времени ISO 8601 и каноническая подпись, выявляющая любые изменения.

Доступно на **трёх платформах** с единым ядром и **полной поддержкой интерфейса и промптов на 9 языках** (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어):

| Платформа | Формат | Размер |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3,6 МБ |
| Android 6+ | `.apk` (Capacitor) | ~3,7 МБ |
| Chrome / Edge | расширение MV3 (боковая панель) | ~0,5 МБ |

➡️ **[Скачать последнюю версию](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## Режимы работы

| Режим | Описание | Температура |
|---|---|---|
| **Извлечь текст документа** | Расшифровывает PDF страница за страницей с сохранением структуры (заголовки, списки, таблицы). | 0.1 |
| **Извлечь текст с изображения** | Чистый OCR: только видимый текст, без интерпретации. | 0.1 |
| **Описать изображение** | Подробное текстовое описание содержимого изображения. | 0.6 |

Все три промпта и их температуры можно **редактировать** в Настройках. При смене языка интерфейса стандартные промпты обновляются автоматически, если вы их не изменяли.

---

## Быстрый старт

### 1. Настройка LM Studio

1. Установите [LM Studio](https://lmstudio.ai/).
2. Загрузите модель **GLM-OCR** (`zai-org/GLM-OCR`).
3. Вкладка **Developer** → загрузите модель → **Status: Running**.
4. URL по умолчанию: `http://127.0.0.1:1234`.

### 2. Установка приложения

**Windows** — запустите установщик `.msi`.

**Android** — скопируйте `.apk` на телефон, разрешите установку из неизвестных источников и откройте файл.

**Chrome / Edge** — распакуйте `.zip`, откройте `chrome://extensions`, включите **Режим разработчика** и нажмите **Загрузить распакованное расширение**.

### 3. Проверка подключения

Откройте **Настройки** и нажмите **Проверить связь**. При успешном подключении отобразится список загруженных моделей с подсветкой вашей.

> ### ⚠️ На Android используйте локальный IP в сети
>
> Адрес `127.0.0.1` на телефоне указывает **на сам телефон**, а не на ПК.
> Укажите локальный IP компьютера с LM Studio, например `http://192.168.1.50:1234`.
>
> Узнать IP можно командой `ipconfig` (Windows) или `ip addr` (Linux/macOS).
> Также включите **Serve on Local Network** в LM Studio.
>
> Приложение на Android автоматически предупреждает об ошибке при вводе `127.0.0.1`.

---

## Проверка целостности

Файл `.integrity.json` позволяет позже доказать, что Markdown соответствует конкретному исходному файлу и не был изменён.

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

### Быстрая проверка

```bash
# Linux / macOS
sha256sum invoice.pdf invoice.md
```
```powershell
# Windows
Get-FileHash invoice.pdf -Algorithm SHA256
Get-FileHash invoice.md  -Algorithm SHA256
```

### Полная проверка

```bash
python scripts/verify_integrity.py invoice.integrity.json \
       --original invoice.pdf --markdown invoice.md
```

Проверяет каноническую подпись JSON (`signature: null`, отсортированные ключи, без пробелов), SHA-256 исходного файла и SHA-256 Markdown.

> **Важная деталь:** `temperature` хранится строкой с 4 знаками после запятой (`"0.1000"`), чтобы JavaScript и Python вычисляли идентичный хеш (тест: `scripts/test_integrity.mjs`).

### Что НЕ гарантируется

Подпись является **хешем**, а не подписью открытым ключом: она доказывает **целостность**, но не **авторство**.

---

## Сборка из исходного кода

> Проект **не использует GitHub Actions для сборки**: все артефакты собираются локально и загружаются в релиз.

| Компонент | Назначение | Проверенная версия |
|---|---|---|
| Node.js | все три фронтенда | 22.14 |
| Python | скрипты сборки | 3.13 |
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

Готовые файлы сохраняются в `release-artifacts/` вместе с `SHA256SUMS.txt`.

---

## Архитектура

```
shared/                    ← единый источник истины
├── core/                  кроссплатформенная логика (i18n, integrity, lm-client, processor, pdf, config, modes)
├── platform/              адаптеры (chrome.js · tauri.js · capacitor.js)
└── ui/                    общий интерфейс (HTML · CSS · JS)

extension/  desktop/  mobile/     ← синхронизируются через scripts/sync_shared.mjs
docs/i18n/                        ← переведённые README (8 языков)
scripts/                          ← сборка, версионирование, релиз, проверка
```

---

## Приватность и ограничения

- **Вся обработка выполняется локально.** Нет телеметрии, аналитики и обращений к сторонним сервисам.
- Необязательный API-ключ хранится локально без шифрования (рассчитано на локальный сервер).
- Зашифрованные или защищённые DRM PDF не поддерживаются.
- Изображения по умолчанию масштабируются до 2048 px по большей стороне (настраивается).

## Лицензия

MIT — см. [LICENSE](../../LICENSE). pdf.js распространяется под лицензией Apache 2.0 (Mozilla Foundation).

---

## Поддержать проект

Local OCR LLM — **свободный и бесплатный** проект без рекламы и телеметрии. Если он вам полезен:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

Спасибо за поддержку ☕
