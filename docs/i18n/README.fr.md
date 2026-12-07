<p align="center">
  <img src="../../assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <strong>Français</strong> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

Convertissez des **images et PDF en Markdown** grâce à un modèle d'IA **local**
([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)).
Rien ne quitte votre machine.

Chaque conversion produit **deux fichiers** :

1. `document.md` — le texte extrait ou la description en Markdown.
2. `document.integrity.json` — SHA-256 de l'original, SHA-256 du Markdown,
   horodatage ISO 8601 et signature canonique révélant toute altération ultérieure.

Disponible sur **trois plateformes** partageant le même cœur de code, avec **prise en charge complète de l'interface et des prompts en 9 langues** (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어) :

| Plateforme | Format | Taille |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3,6 Mo |
| Android 6+ | `.apk` (Capacitor) | ~3,7 Mo |
| Chrome / Edge | extension MV3 (panneau latéral) | ~0,5 Mo |

➡️ **[Télécharger la dernière version](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## Modes de traitement

| Mode | Action | Température |
|---|---|---|
| **Extraire le texte du document** | Transcrit les PDF page par page en préservant la structure (titres, listes, tableaux). | 0.1 |
| **Extraire le texte de l'image** | OCR pur : uniquement le texte visible, sans interprétation. | 0.1 |
| **Décrire l'image** | Description narrative du contenu de l'image. | 0.6 |

Les trois prompts et températures sont **modifiables** dans Paramètres. Changer la langue de l'interface met automatiquement à jour les prompts par défaut non modifiés tout en conservant vos prompts personnalisés.

---

## Démarrage rapide

### 1. Préparer LM Studio

1. Installez [LM Studio](https://lmstudio.ai/).
2. Téléchargez le modèle **GLM-OCR** (`zai-org/GLM-OCR`).
3. Onglet **Developer** → chargez le modèle → **Status: Running**.
4. Notez l'URL du serveur : `http://127.0.0.1:1234` par défaut.

### 2. Installer l'application

**Windows** — exécutez l'installeur `.msi`.

**Android** — copiez l'`.apk` sur le téléphone, autorisez les « sources inconnues » et ouvrez-le.

**Chrome / Edge** — décompressez le `.zip`, ouvrez `chrome://extensions`, activez le **Mode développeur** et cliquez sur **Charger l'extension non empaquetée**.

### 3. Configurer la connexion

Ouvrez **Paramètres** et cliquez sur **Tester la connexion**. La liste des modèles chargés s'affiche avec le vôtre mis en évidence.

> ### ⚠️ Sur Android, utilisez l'IP de votre réseau local
>
> Sur mobile, `127.0.0.1` pointe **vers le téléphone lui-même**, pas vers votre PC.
> Saisissez l'IP locale du PC exécutant LM Studio, par exemple `http://192.168.1.50:1234`.
>
> Trouvez-la via `ipconfig` (Windows) ou `ip addr` (Linux/macOS), puis activez
> **Serve on Local Network** dans LM Studio.
>
> L'application rejette `127.0.0.1` sur Android et vous guide automatiquement.

---

## Vérification d'intégrité

Le fichier `.integrity.json` permet de prouver ultérieurement qu'un Markdown correspond exactement à un fichier original précis et n'a pas été modifié.

```jsonc
{
  "version": "1.0",
  "algorithm": "SHA-256",
  "timestamp": "2026-08-09T18:43:21.123Z",
  "original":   { "name": "facture.pdf", "size": 124532, "sha256": "abc…" },
  "output":     { "name": "facture.md",  "bytes": 4521,  "sha256": "def…" },
  "processing": { "model": "glm-ocr", "mode": "extract_document_text",
                  "temperature": "0.1000", "pageCount": 3, "platform": "tauri" },
  "signature": "ghi…"
}
```

### Vérification rapide

```bash
# Linux / macOS
sha256sum facture.pdf facture.md
```
```powershell
# Windows
Get-FileHash facture.pdf -Algorithm SHA256
Get-FileHash facture.md  -Algorithm SHA256
```

### Vérification complète

```bash
python scripts/verify_integrity.py facture.integrity.json \
       --original facture.pdf --markdown facture.md
```

Vérifie la signature canonique du JSON (`signature: null`, clés triées, sans espaces), le SHA-256 du fichier original et celui du Markdown.

> **Détail important :** `temperature` est enregistrée en chaîne à 4 décimales (`"0.1000"`) afin de garantir un hash identique entre JavaScript et Python (testé dans `scripts/test_integrity.mjs`).

### Ce qui n'est PAS garanti

La signature est un **hash** : elle prouve l'**intégrité**, pas l'**authenticité/paternité**. Pour certifier l'auteur, signez `.integrity.json` avec une clé privée ou un horodatage qualifié.

---

## Compilation depuis les sources

> Ce projet **n'utilise pas GitHub Actions** : tous les binaires sont compilés en local puis publiés sur la release.

| Composant | Rôle | Version testée |
|---|---|---|
| Node.js | les trois frontends | 22.14 |
| Python | scripts de build | 3.13 |
| Rust + MSVC | MSI Windows | 1.99 / VS 2026 |
| JDK | APK Android | 17 / 21 (Temurin) |
| Android SDK | APK Android | build-tools 36.1, platform 35–36 |

```bash
git clone https://github.com/jhonsu01/LOCAL-OCR-LLM.git
cd LOCAL-OCR-LLM

python scripts/generate_icons.py
cd mobile && npm install && npx cap add android && cd ..
python scripts/generate_icons.py --only android
python scripts/setup_keystore.py
python scripts/build_all.py
```

Les artefacts sont générés dans `release-artifacts/` avec `SHA256SUMS.txt`.

---

## Architecture

```
shared/                    ← source unique de vérité
├── core/                  logique indépendante de la plateforme (i18n, integrity, lm-client, processor, pdf, config, modes)
├── platform/              adaptateurs (chrome.js · tauri.js · capacitor.js)
└── ui/                    interface commune (HTML · CSS · JS)

extension/  desktop/  mobile/     ← synchronisés via scripts/sync_shared.mjs
docs/i18n/                        ← READMEs traduits (8 langues)
scripts/                          ← build, versionnage, release, vérification
```

---

## Confidentialité & Limites

- **Tout le traitement est local.** Aucune télémétrie, aucune analytique, aucun appel tiers.
- La clé API optionnelle est stockée en clair localement (destinée à un serveur local).
- Les PDF chiffrés ou protégés par DRM ne sont pas pris en charge.
- Les images sont redimensionnées à 2048 px par défaut (configurable).

## Licence

MIT — voir [LICENSE](../../LICENSE). pdf.js est sous licence Apache 2.0 (Mozilla Foundation).

---

## Soutenir le projet

Local OCR LLM est **libre et gratuit**, sans publicité ni télémétrie. Si vous l'appréciez :

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

Merci pour votre soutien ☕
