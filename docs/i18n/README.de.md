<p align="center">
  <img src="../../assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>Deutsch</strong> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

Konvertiert **Bilder und PDFs in Markdown** mit einem **lokalen** KI-Modell
([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)).
Nichts verlässt deinen Rechner.

Jede Verarbeitung erzeugt **zwei Dateien**:

1. `dokument.md` — der extrahierte Text oder die Bildbeschreibung als Markdown.
2. `dokument.integrity.json` — SHA-256 der Originaldatei, SHA-256 des Markdowns,
   ISO-8601-Zeitstempel und eine manipulationssichere kanonische Signatur.

Verfügbar auf **drei Plattformen** mit gemeinsamem Kern und **vollständiger Oberfläche & Prompts in 9 Sprachen** (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어):

| Plattform | Format | Größe |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3,6 MB |
| Android 6+ | `.apk` (Capacitor) | ~3,7 MB |
| Chrome / Edge | MV3-Erweiterung (Seitenleiste) | ~0,5 MB |

➡️ **[Neueste Version herunterladen](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## Verarbeitungsmodi

| Modus | Funktion | Temperatur |
|---|---|---|
| **Dokumenttext extrahieren** | Transkribiert PDFs Seite für Seite unter Beibehaltung der Struktur (Überschriften, Listen, Tabellen). | 0.1 |
| **Bildtext extrahieren** | Reine OCR: ausschließlich der sichtbare Text, ohne Interpretation. | 0.1 |
| **Bild beschreiben** | Ausführliche Beschreibung des Bildinhalts. | 0.6 |

Alle drei Prompts und Temperaturen lassen sich in den **Einstellungen** anpassen. Beim Wechsel der Sprache werden unveränderte Standard-Prompts automatisch mitaktualisiert.

---

## Erste Schritte

### 1. LM Studio einrichten

1. Installiere [LM Studio](https://lmstudio.ai/).
2. Lade das Modell **GLM-OCR** (`zai-org/GLM-OCR`) herunter.
3. Tab **Developer** → Modell laden → **Status: Running**.
4. Standard-URL: `http://127.0.0.1:1234`.

### 2. Anwendung installieren

**Windows** — `.msi`-Installer ausführen.

**Android** — `.apk` aufs Gerät kopieren, „Aus unbekannten Quellen installieren“ erlauben und öffnen.

**Chrome / Edge** — `.zip` entpacken, `chrome://extensions` öffnen, **Entwicklermodus** aktivieren und **Entpackte Erweiterung laden** wählen.

### 3. Verbindung prüfen

Öffne **Einstellungen** und klicke auf **Verbindung testen**. Alle geladenen Modelle werden aufgelistet und dein Modell hervorgehoben.

> ### ⚠️ Auf Android die lokale Netzwerk-IP verwenden
>
> `127.0.0.1` verweist auf dem Smartphone **auf das Smartphone selbst**, nicht auf deinen PC.
> Nutze die lokale IP des PCs mit LM Studio, z. B. `http://192.168.1.50:1234`.
>
> Ermittle sie per `ipconfig` (Windows) oder `ip addr` (Linux/macOS) und aktiviere in
> LM Studio **Serve on Local Network**.
>
> Die App weist `127.0.0.1` unter Android ab und erklärt den Grund direkt.

---

## Integritätsprüfung

Mit `.integrity.json` lässt sich später nachweisen, dass eine Markdown-Datei exakt zu einer bestimmten Originaldatei gehört und unverändert blieb.

```jsonc
{
  "version": "1.0",
  "algorithm": "SHA-256",
  "timestamp": "2026-08-09T18:43:21.123Z",
  "original":   { "name": "rechnung.pdf", "size": 124532, "sha256": "abc…" },
  "output":     { "name": "rechnung.md",  "bytes": 4521,  "sha256": "def…" },
  "processing": { "model": "glm-ocr", "mode": "extract_document_text",
                  "temperature": "0.1000", "pageCount": 3, "platform": "tauri" },
  "signature": "ghi…"
}
```

### Schnellprüfung

```bash
# Linux / macOS
sha256sum rechnung.pdf rechnung.md
```
```powershell
# Windows
Get-FileHash rechnung.pdf -Algorithm SHA256
Get-FileHash rechnung.md  -Algorithm SHA256
```

### Vollständige Prüfung

```bash
python scripts/verify_integrity.py rechnung.integrity.json \
       --original rechnung.pdf --markdown rechnung.md
```

Prüft die kanonische JSON-Signatur (`signature: null`, sortierte Schlüssel, keine Leerzeichen), den SHA-256 der Originaldatei und des Markdowns.

> **Wichtiges Detail:** `temperature` wird mit 4 Nachkommastellen als Zeichenkette (`"0.1000"`) gespeichert, damit JavaScript und Python identische Hashes erzeugen (getestet in `scripts/test_integrity.mjs`).

### Was NICHT garantiert wird

Die Signatur ist ein **Hash**, keine Public-Key-Signatur: Sie beweist **Integrität**, nicht **Urheberschaft**.

---

## Aus dem Quellcode kompilieren

> Dieses Projekt nutzt **kein GitHub Actions für Builds**: alle Pakete werden lokal erstellt und hochgeladen.

| Komponente | Zweck | Getestete Version |
|---|---|---|
| Node.js | alle drei Frontends | 22.14 |
| Python | Build-Skripte | 3.13 |
| Rust + MSVC | Windows-MSI | 1.99 / VS 2026 |
| JDK | Android-APK | 17 / 21 (Temurin) |
| Android SDK | Android-APK | build-tools 36.1, platform 35–36 |

```bash
git clone https://github.com/jhonsu01/LOCAL-OCR-LLM.git
cd LOCAL-OCR-LLM

python scripts/generate_icons.py
cd mobile && npm install && npx cap add android && cd ..
python scripts/generate_icons.py --only android
python scripts/setup_keystore.py
python scripts/build_all.py
```

Alle Artefakte landen in `release-artifacts/` samt `SHA256SUMS.txt`.

---

## Architektur

```
shared/                    ← Single Source of Truth
├── core/                  plattformunabhängige Logik (i18n, integrity, lm-client, processor, pdf, config, modes)
├── platform/              Adapter (chrome.js · tauri.js · capacitor.js)
└── ui/                    gemeinsame Oberfläche (HTML · CSS · JS)

extension/  desktop/  mobile/     ← synchronisiert via scripts/sync_shared.mjs
docs/i18n/                        ← übersetzte READMEs (8 Sprachen)
scripts/                          ← Build, Versionierung, Release, Prüfung
```

---

## Datenschutz & Einschränkungen

- **Vollständig lokal.** Keine Telemetrie, kein Tracking, keine Drittanbieter-Aufrufe.
- Der optionale API-Schlüssel wird unverschlüsselt im lokalen Speicher abgelegt (für lokale Server gedacht).
- Verschlüsselte oder DRM-geschützte PDFs werden nicht unterstützt.
- Bilder werden standardmäßig auf max. 2048 px skaliert (konfigurierbar).

## Lizenz

MIT — siehe [LICENSE](../../LICENSE). pdf.js steht unter Apache 2.0 (Mozilla Foundation).

---

## Projekt unterstützen

Local OCR LLM ist **frei und kostenlos**, ohne Werbung und ohne Telemetrie. Wenn es dir hilft:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

Vielen Dank für deine Unterstützung ☕
