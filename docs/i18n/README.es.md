<p align="center">
  <img src="../../assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <strong>Español</strong> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

Convierte **imágenes y PDFs a Markdown** usando un modelo de IA **local**
([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)).
Nada sale de tu máquina.

Cada conversión entrega **dos archivos**:

1. `documento.md` — el texto o la descripción en Markdown.
2. `documento.integrity.json` — SHA-256 del original, SHA-256 del Markdown,
   marca de tiempo ISO 8601 y una firma que hace evidente cualquier
   manipulación posterior.

Disponible en **tres plataformas**, con el mismo núcleo de código y **soporte completo de interfaz y prompts en 9 idiomas** (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어):

| Plataforma | Formato | Tamaño |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3,6 MB |
| Android 6+ | `.apk` (Capacitor) | ~3,7 MB |
| Chrome / Edge | extensión MV3 (panel lateral) | ~0,5 MB |

➡️ **[Descargar la última versión](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## Modos de uso

| Modo | Qué hace | Temperatura |
|---|---|---|
| **Extraer texto del documento** | Transcribe PDFs página a página conservando la estructura (títulos, listas, tablas). | 0.1 |
| **Extraer texto de imagen** | OCR puro: solo el texto visible, sin interpretación. | 0.1 |
| **Describir imagen** | Descripción narrativa del contenido de la imagen. | 0.6 |

Los tres prompts y sus temperaturas son **editables** desde Ajustes. Al cambiar el idioma de la interfaz, los prompts predeterminados se actualizan automáticamente si no los editaste.

---

## Puesta en marcha

### 1. Prepara LM Studio

1. Instala [LM Studio](https://lmstudio.ai/).
2. Descarga el modelo **GLM-OCR** (`zai-org/GLM-OCR`).
3. Pestaña **Developer** → carga el modelo → **Status: Running**.
4. Anota la URL: por defecto `http://127.0.0.1:1234`.

### 2. Instala la aplicación

**Windows** — ejecuta el `.msi`.

**Android** — copia el `.apk` al teléfono, permite «instalar de orígenes desconocidos» y ábrelo.

**Chrome / Edge** — descomprime el `.zip`, entra en `chrome://extensions`, activa **Modo desarrollador** y pulsa **Cargar descomprimida**.

### 3. Configura la conexión

Abre **Ajustes** y pulsa **Probar conexión**. Si todo va bien verás la lista de modelos cargados con el tuyo resaltado.

> ### ⚠️ En Android usa la IP de tu red local
>
> `127.0.0.1` en el móvil apunta **al propio móvil**, no a tu PC. Necesitas la
> IP del ordenador donde corre LM Studio, por ejemplo `http://192.168.1.50:1234`.
>
> Para averiguarla ejecuta `ipconfig` (Windows) o `ip addr` (Linux/macOS) en el PC.
> Además, en LM Studio activa **Serve on Local Network** para que acepte
> conexiones que no vengan de la propia máquina.
>
> La app rechaza `127.0.0.1` en Android y te lo explica.

---

## Verificación de integridad

El archivo `.integrity.json` está pensado para poder demostrar, más adelante, que un Markdown corresponde exactamente a un original concreto y no fue alterado.

```jsonc
{
  "version": "1.0",
  "algorithm": "SHA-256",
  "timestamp": "2026-08-09T18:43:21.123Z",
  "original":   { "name": "factura.pdf", "size": 124532, "sha256": "abc…" },
  "output":     { "name": "factura.md",  "bytes": 4521,  "sha256": "def…" },
  "processing": { "model": "glm-ocr", "mode": "extract_document_text",
                  "temperature": "0.1000", "pageCount": 3, "platform": "tauri" },
  "signature": "ghi…"
}
```

### Comprobación rápida

```bash
# Linux / macOS
sha256sum factura.pdf factura.md
```
```powershell
# Windows
Get-FileHash factura.pdf -Algorithm SHA256
Get-FileHash factura.md  -Algorithm SHA256
```

Compara los valores con `original.sha256` y `output.sha256`.

### Comprobación completa

```bash
python scripts/verify_integrity.py factura.integrity.json \
       --original factura.pdf --markdown factura.md
```

Valida tres cosas y devuelve código de salida `0` o `1`:

1. **La firma del propio JSON.** `signature` es el SHA-256 del registro canonicalizado (claves ordenadas, sin espacios) con `signature: null`. Cambiar cualquier campo —incluida la marca de tiempo— invalida la firma.
2. El SHA-256 del archivo original.
3. El SHA-256 del Markdown.

> **Detalle que importa:** `temperature` se guarda como cadena con 4 decimales (`"0.1000"`). JavaScript serializa `1.0` como `1` y Python como `1.0`, así que sin esa normalización el mismo registro produciría hashes distintos según quién lo verifique. Hay un test de reproducibilidad cruzada en `scripts/test_integrity.mjs`.

### Qué NO garantiza

La firma es un **hash**, no una firma con clave pública: demuestra **integridad** (el contenido no cambió), no **autoría** (que lo generaste tú). Para autoría hace falta firma criptográfica con tu clave privada o un sello de tiempo de un tercero de confianza; el `.integrity.json` sirve como entrada para ambos.

---

## Compilación desde el código fuente

> Este proyecto **no usa GitHub Actions para compilar**: todos los binarios se generan en local y se suben a la release.

### Requisitos

| Componente | Para qué | Versión probada |
|---|---|---|
| Node.js | los tres frontends | 22.14 |
| Python | scripts de build | 3.13 |
| Rust + MSVC | MSI de Windows | 1.99 / VS 2026 |
| JDK | APK de Android | 17 / 21 (Temurin) |
| Android SDK | APK de Android | build-tools 36.1, platform 35–36 |

### Pasos

```bash
git clone https://github.com/jhonsu01/LOCAL-OCR-LLM.git
cd LOCAL-OCR-LLM

# 1. Iconos de las tres plataformas
python scripts/generate_icons.py

# 2. Proyecto Android (generado por Capacitor)
cd mobile && npm install && npx cap add android && cd ..
python scripts/generate_icons.py --only android

# 3. Keystore de firma (se queda fuera del repositorio)
python scripts/setup_keystore.py

# 4. Compilar todo
python scripts/build_all.py
```

Los artefactos quedan en `release-artifacts/` junto a `SHA256SUMS.txt`.

```bash
python scripts/build_all.py --only extension   # solo uno
python scripts/build_all.py --skip android     # todos menos uno
```

### Publicar una release

```bash
python scripts/release.py --bump patch
python scripts/release.py --set 1.2.0 --notes "Soporte multidioma en 9 idiomas"
python scripts/release.py --dry-run            # ensayo sin publicar
```

`release.py` sube la versión, compila, publica la release con los tres artefactos, **verifica que todos los assets se subieron** y solo entonces borra las releases anteriores. Con `--keep-old` se conservan.

---

## Arquitectura

```
shared/                    ← única fuente de verdad
├── core/                  lógica sin dependencias de plataforma
│   ├── i18n.js            traducciones en 9 idiomas y detección automática
│   ├── integrity.js       SHA-256, JSON canónico, firma
│   ├── lm-client.js       cliente compatible con la API de OpenAI
│   ├── processor.js       orquestador del pipeline OCR
│   ├── pdf.js             rasterización con pdf.js
│   ├── config.js          configuración y validación de endpoint
│   └── modes.js           prompts y temperaturas localizados
├── platform/              adaptadores (storage · HTTP · guardado)
│   ├── chrome.js          chrome.storage · chrome.downloads
│   ├── tauri.js           plugin-store · plugin-fs · plugin-dialog · plugin-http
│   └── capacitor.js       Preferences · Filesystem · CapacitorHttp
└── ui/                    interfaz común (HTML · CSS · JS)

extension/  desktop/  mobile/     ← consumen shared/ vía scripts/sync_shared.mjs
docs/i18n/                        ← READMEs traducidos (8 idiomas)
scripts/                          ← build, versionado, release, verificación
```

`scripts/sync_shared.mjs` copia `shared/` a cada proyecto antes de compilar, de modo que un cambio en el núcleo llega a las tres plataformas a la vez.

### Por qué dos frameworks

**Tauri** para Windows: binario de ~3,6 MB frente a ~120 MB de Electron.
**Capacitor** para Android: solo necesita Gradle, JDK y el SDK sin requerir compilación cruzada de Rust con NDK.

---

## Privacidad

- **Todo el procesamiento es local.** Las imágenes y PDFs solo viajan al endpoint de LM Studio que tú configuras.
- Sin telemetría, sin analítica, sin llamadas a terceros.
- La API key (opcional) se guarda **sin cifrar** en el almacenamiento local de la plataforma. Es adecuado para un servidor local; no metas ahí credenciales de servicios de pago.
- El APK permite tráfico HTTP en claro porque LM Studio sirve por HTTP dentro de la red local. Ver `mobile/android/app/src/main/res/xml/network_security_config.xml`.

## Limitaciones conocidas

- Los PDFs cifrados o con DRM no se pueden procesar.
- Cada página de un PDF se procesa por separado: una tabla partida entre dos páginas puede quedar cortada.
- Las imágenes se redimensionan a 2048 px en el lado mayor (configurable).
- La calidad del OCR depende del modelo y de la resolución; sube la escala de render si el resultado no es bueno.

## Licencia

MIT — ver [LICENSE](../../LICENSE).

pdf.js es de Mozilla Foundation, bajo licencia Apache 2.0.

---

## Apoya el proyecto

Local OCR LLM es **libre y gratuito**, sin anuncios, sin telemetría y sin funciones de pago. Si te resulta útil y quieres apoyar su desarrollo:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

Gracias por echar una mano ☕
