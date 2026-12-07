<p align="center">
  <img src="../../assets/banner.png" alt="Local OCR LLM" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <strong>Português</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

# Local OCR LLM

Converta **imagens e PDFs para Markdown** usando um modelo de IA **local**
([LM Studio](https://lmstudio.ai/) + [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR)).
Nada sai da sua máquina.

Cada conversão gera **dois arquivos**:

1. `documento.md` — o texto extraído ou a descrição em Markdown.
2. `documento.integrity.json` — SHA-256 do original, SHA-256 do Markdown,
   carimbo de data/hora ISO 8601 e uma assinatura canônica que evidencia qualquer
   alteração posterior.

Disponível em **três plataformas**, compartilhando o mesmo núcleo de código e com **suporte completo de interface e prompts em 9 idiomas** (English, Español, Português, Français, Deutsch, Русский, 简体中文, 日本語, 한국어):

| Plataforma | Formato | Tamanho |
|---|---|---|
| Windows 10/11 | `.msi` (Tauri) | ~3,6 MB |
| Android 6+ | `.apk` (Capacitor) | ~3,7 MB |
| Chrome / Edge | extensão MV3 (painel lateral) | ~0,5 MB |

➡️ **[Baixar a última versão](https://github.com/jhonsu01/LOCAL-OCR-LLM/releases/latest)**

---

## Modos de uso

| Modo | O que faz | Temperatura |
|---|---|---|
| **Extrair texto do documento** | Transcreve PDFs página por página preservando a estrutura (títulos, listas, tabelas). | 0.1 |
| **Extrair texto da imagem** | OCR puro: apenas o texto visível, sem interpretação. | 0.1 |
| **Descrever imagem** | Descrição narrativa do conteúdo da imagem. | 0.6 |

Os três prompts e suas temperaturas são **editáveis** em Configurações. Ao trocar o idioma da interface, os prompts padrão são atualizados automaticamente caso não tenham sido personalizados.

---

## Primeiros passos

### 1. Prepare o LM Studio

1. Instale o [LM Studio](https://lmstudio.ai/).
2. Baixe o modelo **GLM-OCR** (`zai-org/GLM-OCR`).
3. Na aba **Developer** → carregue o modelo → **Status: Running**.
4. Anote a URL do servidor: `http://127.0.0.1:1234` por padrão.

### 2. Instale o aplicativo

**Windows** — execute o instalador `.msi`.

**Android** — copie o `.apk` para o celular, permita «instalar apps de fontes desconhecidas» e abra-o.

**Chrome / Edge** — extraia o `.zip`, acesse `chrome://extensions`, ative o **Modo do desenvolvedor** e clique em **Carregar sem compactação**.

### 3. Configure a conexão

Abra **Configurações** e clique em **Testar conexão**. Se tudo estiver correto, você verá a lista de modelos carregados com o seu destacado.

> ### ⚠️ No Android, use o IP da sua rede local
>
> `127.0.0.1` no celular aponta **para o próprio celular**, não para o seu PC. Use o
> IP local do computador onde o LM Studio está rodando, por exemplo `http://192.168.1.50:1234`.
>
> Para descobrir o IP, execute `ipconfig` (Windows) ou `ip addr` (Linux/macOS) no PC.
> Ative também **Serve on Local Network** no LM Studio para aceitar conexões da rede local.
>
> O app bloqueia `127.0.0.1` no Android e orienta você automaticamente.

---

## Verificação de integridade

O arquivo `.integrity.json` permite provar posteriormente que um Markdown corresponde exatamente a um arquivo original específico e não foi modificado.

```jsonc
{
  "version": "1.0",
  "algorithm": "SHA-256",
  "timestamp": "2026-08-09T18:43:21.123Z",
  "original":   { "name": "fatura.pdf", "size": 124532, "sha256": "abc…" },
  "output":     { "name": "fatura.md",  "bytes": 4521,  "sha256": "def…" },
  "processing": { "model": "glm-ocr", "mode": "extract_document_text",
                  "temperature": "0.1000", "pageCount": 3, "platform": "tauri" },
  "signature": "ghi…"
}
```

### Verificação rápida

```bash
# Linux / macOS
sha256sum fatura.pdf fatura.md
```
```powershell
# Windows
Get-FileHash fatura.pdf -Algorithm SHA256
Get-FileHash fatura.md  -Algorithm SHA256
```

Compare os hashes com `original.sha256` e `output.sha256`.

### Verificação completa

```bash
python scripts/verify_integrity.py fatura.integrity.json \
       --original fatura.pdf --markdown fatura.md
```

Valida três itens e retorna código de saída `0` ou `1`:

1. **A assinatura do próprio JSON.** `signature` é o SHA-256 do registro canonicalizado (chaves ordenadas, sem espaços) com `signature: null`. Alterar qualquer campo — inclusive o carimbo de data/hora — invalida a assinatura.
2. O SHA-256 do arquivo original.
3. O SHA-256 do Markdown.

> **Detalhe importante:** `temperature` é armazenada como string com 4 casas decimais (`"0.1000"`). JavaScript serializa `1.0` como `1` e Python como `1.0`; sem essa normalização, o mesmo registro geraria hashes diferentes entre linguagens. Há um teste cruzado em `scripts/test_integrity.mjs`.

### O que NÃO garante

A assinatura é um **hash**, não uma assinatura de chave pública: comprova **integridade** (o conteúdo não mudou), não **autoria** (quem gerou o arquivo). Para autoria, assine o `.integrity.json` com uma chave privada ou utilize um carimbo de tempo confiável.

---

## Compilação a partir do código-fonte

> Este projeto **não usa GitHub Actions para compilar**: todos os binários são compilados localmente e enviados à release.

### Requisitos

| Componente | Finalidade | Versão testada |
|---|---|---|
| Node.js | os três frontends | 22.14 |
| Python | scripts de build | 3.13 |
| Rust + MSVC | MSI do Windows | 1.99 / VS 2026 |
| JDK | APK do Android | 17 / 21 (Temurin) |
| Android SDK | APK do Android | build-tools 36.1, platform 35–36 |

### Passos

```bash
git clone https://github.com/jhonsu01/LOCAL-OCR-LLM.git
cd LOCAL-OCR-LLM

# 1. Ícones das três plataformas
python scripts/generate_icons.py

# 2. Projeto Android (gerado pelo Capacitor)
cd mobile && npm install && npx cap add android && cd ..
python scripts/generate_icons.py --only android

# 3. Keystore de assinatura (fora do repositório)
python scripts/setup_keystore.py

# 4. Compilar tudo
python scripts/build_all.py
```

Os artefatos ficam em `release-artifacts/` junto com `SHA256SUMS.txt`.

```bash
python scripts/build_all.py --only extension   # apenas um alvo
python scripts/build_all.py --skip android     # todos exceto um
```

### Publicar uma release

```bash
python scripts/release.py --bump patch
python scripts/release.py --set 1.2.0 --notes "Suporte multilíngue em 9 idiomas"
python scripts/release.py --dry-run            # simulação sem publicar
```

---

## Arquitetura

```
shared/                    ← fonte única de verdade
├── core/                  lógica independente de plataforma
│   ├── i18n.js            traduções em 9 idiomas e detecção automática
│   ├── integrity.js       SHA-256, JSON canônico, assinatura
│   ├── lm-client.js       cliente compatível com a API OpenAI
│   ├── processor.js       orquestrador do pipeline OCR
│   ├── pdf.js             rasterização com pdf.js
│   ├── config.js          configuração e validação de endpoint
│   └── modes.js           prompts e temperaturas localizados
├── platform/              adaptadores (storage · HTTP · salvamento)
│   ├── chrome.js          chrome.storage · chrome.downloads
│   ├── tauri.js           plugin-store · plugin-fs · plugin-dialog · plugin-http
│   └── capacitor.js       Preferences · Filesystem · CapacitorHttp
└── ui/                    interface compartilhada (HTML · CSS · JS)

extension/  desktop/  mobile/     ← consomem shared/ via scripts/sync_shared.mjs
docs/i18n/                        ← READMEs traduzidos (8 idiomas)
scripts/                          ← build, versionamento, release, verificação
```

---

## Privacidade

- **Todo o processamento é local.** Imagens e PDFs são enviados apenas para o endpoint do LM Studio configurado por você.
- Sem telemetria, sem analytics e sem chamadas a terceiros.
- A chave de API (opcional) é salva **sem criptografia** no armazenamento local da plataforma.
- O APK permite tráfego HTTP em texto claro porque o LM Studio opera via HTTP na rede local. Veja `mobile/android/app/src/main/res/xml/network_security_config.xml`.

## Limitações conhecidas

- PDFs criptografados ou com DRM não podem ser processados.
- Cada página de um PDF é processada separadamente: tabelas divididas entre páginas podem ficar separadas.
- As imagens são redimensionadas para 2048 px no maior lado por padrão (configurável).
- A qualidade do OCR depende do modelo e da resolução; aumente a escala de renderização se necessário.

## Licença

MIT — veja [LICENSE](../../LICENSE).

pdf.js pertence à Mozilla Foundation, sob licença Apache 2.0.

---

## Apoie o projeto

Local OCR LLM é **livre e gratuito**, sem anúncios, sem telemetria e sem recursos pagos. Se ele for útil para você e quiser apoiar o desenvolvimento:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V81LV7GX)

Obrigado pelo apoio ☕
