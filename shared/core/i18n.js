/**
 * Internationalization (i18n) module shared across all three platforms
 * (Windows Tauri, Android Capacitor, Chrome/Edge MV3 extension).
 *
 * Supported locales (9):
 *   en · es · pt · fr · de · ru · zh · ja · ko
 */

export const LANGUAGES = [
  { code: "en", label: "English", short: "EN", htmlLang: "en" },
  { code: "es", label: "Español", short: "ES", htmlLang: "es" },
  { code: "pt", label: "Português", short: "PT", htmlLang: "pt" },
  { code: "fr", label: "Français", short: "FR", htmlLang: "fr" },
  { code: "de", label: "Deutsch", short: "DE", htmlLang: "de" },
  { code: "ru", label: "Русский", short: "RU", htmlLang: "ru" },
  { code: "zh", label: "简体中文", short: "中文", htmlLang: "zh-CN" },
  { code: "ja", label: "日本語", short: "日本語", htmlLang: "ja" },
  { code: "ko", label: "한국어", short: "한국어", htmlLang: "ko" }
];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);
const LANGUAGE_SET = new Set(LANGUAGE_CODES);

export const TRANSLATIONS = {
  en: {
    settingsTitle: "Settings",
    langLabel: "Language",
    langAuto: "Auto (system)",
    langCardTitle: "Language",
    langFieldLabel: "Interface language",
    langHint: "Changes the UI language immediately. Default prompts also update if not customized.",
    statusRetryTitle: "Click to retry connection",
    statusChecking: "Checking connection...",
    statusTest: "Test",
    statusDisconnected: "Disconnected: {error}",
    statusConnectedModelOk: "Connected. Model \"{model}\" available.",
    statusConnectedModelMissing: "Connected, but \"{model}\" is not loaded.",
    modeLabel: "Processing mode",
    mode_extract_document_text_label: "Extract document text",
    mode_extract_document_text_hint: "For PDFs or scanned pages: faithful page-by-page transcription.",
    mode_extract_document_text_prompt:
      "This is a page from a document. Extract ALL text while preserving structure " +
      "(headings as `#`/`##`, lists, tables using Markdown syntax, quotes with `>`, code with backticks). " +
      "Keep the reading order. Do not interpret or summarize: transcribe faithfully. " +
      "If the page contains no text, reply with exactly: `(page without text)`.",
    mode_extract_image_text_label: "Extract image text",
    mode_extract_image_text_hint: "Pure OCR: only the text visible in the image.",
    mode_extract_image_text_prompt:
      "Extract ONLY the visible text in the image, preserving the original structure " +
      "(paragraphs, lists, tables, headings) in Markdown format. Do not interpret, add " +
      "descriptions, or summarize. Use Markdown table syntax for tables. " +
      "If there is no text, reply with exactly: `(no text detected)`.",
    mode_describe_image_label: "Describe image",
    mode_describe_image_hint: "Generates a narrative description of the image.",
    mode_describe_image_prompt:
      "Describe this image in detail in English. Include the main elements, " +
      "visible people or objects, colors, composition, context, and any text that appears. " +
      "Return the result in structured Markdown with sections where helpful.",
    dropzoneAria: "Select an image or PDF",
    dropzoneTitle: "Select an image or PDF",
    dropzoneSubDesktop: "You can also drag and drop it here",
    dropzoneSubMobile: "Tap to choose from your device",
    fileLabel: "File",
    typeLabel: "Type",
    sizeLabel: "Size",
    typeUnknown: "(unknown)",
    btnProcess: "Process",
    resultsTitle: "Processed successfully",
    hashOriginal: "Original SHA-256",
    hashMarkdown: "Markdown SHA-256",
    hashTimestamp: "Timestamp",
    btnSave: "Save files",
    btnShare: "Share",
    savedTo: "Saved to: {location}",
    previewSummary: "View generated Markdown",
    btnReset: "Process another file",
    btnClose: "Close",
    btnBack: "← Back",
    connCardTitle: "LM Studio connection",
    endpointLabel: "Endpoint",
    endpointHintDesktop: "Base URL of the LM Studio server, without {code:/v1}.",
    endpointHintMobile:
      "Enter the local network IP of the PC running LM Studio, e.g. {code:http://192.168.1.50:1234}. {bold:Do not use 127.0.0.1}: on mobile it points to the phone itself.",
    modelLabel: "Model identifier",
    modelHint: "Must match the {code:id} returned by {code:/v1/models}.",
    apiKeyLabel: "API key (optional)",
    apiKeyPlaceholder: "Leave empty if no authentication is required",
    btnShow: "Show",
    btnHide: "Hide",
    apiKeyHint: "Sent as {code:Authorization: Bearer}. Stored unencrypted in the app's local storage.",
    btnTestConn: "Test connection",
    testing: "Testing...",
    testConnectedCount: "Connected. {count} model(s).",
    testConnectedMissing: "Connected, \"{model}\" is not loaded.",
    modelsLoadedHint: "Loaded models (click to select):",
    procCardTitle: "Processing",
    maxDimLabel: "Max image side (px)",
    pdfScaleLabel: "PDF render scale",
    maxTokensLabel: "max_tokens",
    procHint: "Higher resolution improves OCR quality but increases time per page.",
    promptsCardTitle: "Prompts by mode",
    tempAria: "Temperature for {mode}",
    btnSaveCfg: "Save settings",
    btnResetCfg: "Reset defaults",
    cfgSaved: "Settings saved.",
    cfgReset: "Defaults restored.",
    footerRepoTitle: "Open repository on GitHub",
    footerRepo: "Free & open-source project",
    footerKofi: "Buy me a coffee",
    errOpenLink: "Could not open browser. Copy this address: {url}",
    errConnectDetail:
      "Could not connect to {endpoint}. Check that LM Studio is running with the server active and the model loaded.",
    errProcess: "Processing error: {error}",
    errSave: "Could not save: {error}",
    errShare: "Could not share: {error}",
    errEndpointEmpty: "Empty endpoint.",
    errEndpointInvalid: "Invalid URL.",
    errEndpointLoopbackMobile:
      "On Android, 127.0.0.1 points to the phone itself. Use your PC's local network IP, e.g. http://192.168.1.50:1234",
    errEndpointNotConfigured: "Endpoint not configured.",
    errTimeout: "Request timed out",
    progHashing: "Calculating original SHA-256...",
    progPdfStart: "Rasterizing PDF...",
    progPdfPage: "Rasterizing page {page}/{total}...",
    progImagePrep: "Preparing image...",
    progPageOcr: "Processing page {page}/{total} with {model}...",
    progImageOcr: "Processing image with {model}...",
    progIntegrity: "Generating integrity file...",
    progDone: "Done.",
    mdHeaderGeneratedBy: "Generated by Local OCR LLM",
    mdHeaderOriginalFile: "Original file",
    mdHeaderMode: "Mode",
    mdHeaderModel: "Model",
    mdHeaderPages: "Pages",
    mdHeaderPlatform: "Platform",
    mdHeaderTimestamp: "Timestamp",
    mdHeaderNotice: "Automatically generated. Verify the signature with the `.integrity.json` file.",
    mdPageComment: "Page {page}/{total}",
    saveDialogTitle: "Save result",
    shareTitle: "OCR Result",
    downloadsFolder: "Downloads folder",
    documentsFolder: "Documents/{dir}"
  },

  es: {
    settingsTitle: "Ajustes",
    langLabel: "Idioma",
    langAuto: "Automático (sistema)",
    langCardTitle: "Idioma",
    langFieldLabel: "Idioma de la interfaz",
    langHint: "Cambia el idioma al instante. Los prompts por defecto también se actualizan si no los editaste.",
    statusRetryTitle: "Pulsa para reintentar la conexión",
    statusChecking: "Comprobando conexión...",
    statusTest: "Probar",
    statusDisconnected: "Sin conexión: {error}",
    statusConnectedModelOk: "Conectado. Modelo \"{model}\" disponible.",
    statusConnectedModelMissing: "Conectado, pero \"{model}\" no está cargado.",
    modeLabel: "Modo de procesamiento",
    mode_extract_document_text_label: "Extraer texto del documento",
    mode_extract_document_text_hint: "Para PDFs o páginas escaneadas: transcripción fiel página a página.",
    mode_extract_document_text_prompt:
      "Esta es una página de un documento. Extrae TODO el texto preservando la estructura " +
      "(títulos como `#`/`##`, listas, tablas con sintaxis Markdown, citas con `>`, código con backticks). " +
      "Mantén el orden de lectura. No interpretes ni resumas: transcribe fielmente. " +
      "Si la página no contiene texto, responde exactamente: `(página sin texto)`.",
    mode_extract_image_text_label: "Extraer texto de imagen",
    mode_extract_image_text_hint: "OCR puro: solo el texto que aparece en la imagen.",
    mode_extract_image_text_prompt:
      "Extrae ÚNICAMENTE el texto visible en la imagen, preservando la estructura original " +
      "(párrafos, listas, tablas, encabezados) en formato Markdown. No interpretes, no añadas " +
      "descripciones, no resumas. Si hay tablas, usa la sintaxis de tabla Markdown. " +
      "Si no hay texto, responde exactamente: `(sin texto detectado)`.",
    mode_describe_image_label: "Describir imagen",
    mode_describe_image_hint: "Genera una descripción narrativa de la imagen.",
    mode_describe_image_prompt:
      "Describe esta imagen con detalle en español. Incluye los elementos principales, " +
      "personas u objetos visibles, colores, composición, contexto y cualquier texto que aparezca. " +
      "Devuelve el resultado en formato Markdown estructurado con secciones cuando aporte claridad.",
    dropzoneAria: "Seleccionar imagen o PDF",
    dropzoneTitle: "Selecciona una imagen o PDF",
    dropzoneSubDesktop: "También puedes arrastrarlo aquí",
    dropzoneSubMobile: "Pulsa para elegir desde tu dispositivo",
    fileLabel: "Archivo",
    typeLabel: "Tipo",
    sizeLabel: "Tamaño",
    typeUnknown: "(desconocido)",
    btnProcess: "Procesar",
    resultsTitle: "Procesado correctamente",
    hashOriginal: "SHA-256 original",
    hashMarkdown: "SHA-256 markdown",
    hashTimestamp: "Marca de tiempo",
    btnSave: "Guardar archivos",
    btnShare: "Compartir",
    savedTo: "Guardado en: {location}",
    previewSummary: "Ver Markdown generado",
    btnReset: "Procesar otro archivo",
    btnClose: "Cerrar",
    btnBack: "← Volver",
    connCardTitle: "Conexión con LM Studio",
    endpointLabel: "Endpoint",
    endpointHintDesktop: "URL base del servidor de LM Studio, sin {code:/v1}.",
    endpointHintMobile:
      "Introduce la IP del PC donde corre LM Studio en tu red local, por ejemplo {code:http://192.168.1.50:1234}. {bold:No uses 127.0.0.1}: en el móvil apunta al propio teléfono.",
    modelLabel: "Identificador del modelo",
    modelHint: "Debe coincidir con el {code:id} devuelto por {code:/v1/models}.",
    apiKeyLabel: "API key (opcional)",
    apiKeyPlaceholder: "Vacío si no requiere autenticación",
    btnShow: "Ver",
    btnHide: "Ocultar",
    apiKeyHint: "Se envía como {code:Authorization: Bearer}. Se guarda sin cifrar en el almacenamiento local de la app.",
    btnTestConn: "Probar conexión",
    testing: "Probando...",
    testConnectedCount: "Conectado. {count} modelo(s).",
    testConnectedMissing: "Conectado, \"{model}\" no está cargado.",
    modelsLoadedHint: "Modelos cargados (pulsa para seleccionar):",
    procCardTitle: "Procesamiento",
    maxDimLabel: "Lado máx. imagen (px)",
    pdfScaleLabel: "Escala render PDF",
    maxTokensLabel: "max_tokens",
    procHint: "Mayor resolución mejora el OCR pero aumenta el tiempo por página.",
    promptsCardTitle: "Prompts por modo",
    tempAria: "Temperatura para {mode}",
    btnSaveCfg: "Guardar ajustes",
    btnResetCfg: "Restaurar valores",
    cfgSaved: "Ajustes guardados.",
    cfgReset: "Valores restaurados.",
    footerRepoTitle: "Abrir el repositorio en GitHub",
    footerRepo: "Proyecto libre y gratuito",
    footerKofi: "Invítame un café",
    errOpenLink: "No se pudo abrir el navegador. Copia esta dirección: {url}",
    errConnectDetail:
      "No se pudo conectar con {endpoint}. Comprueba que LM Studio esté ejecutándose con el servidor activo y el modelo cargado.",
    errProcess: "Error al procesar: {error}",
    errSave: "No se pudo guardar: {error}",
    errShare: "No se pudo compartir: {error}",
    errEndpointEmpty: "Endpoint vacío.",
    errEndpointInvalid: "URL inválida.",
    errEndpointLoopbackMobile:
      "En Android, 127.0.0.1 apunta al propio teléfono. Usa la IP del PC en tu red local, por ejemplo http://192.168.1.50:1234",
    errEndpointNotConfigured: "Endpoint no configurado.",
    errTimeout: "Tiempo de espera agotado",
    progHashing: "Calculando SHA-256 del original...",
    progPdfStart: "Rasterizando PDF...",
    progPdfPage: "Rasterizando página {page}/{total}...",
    progImagePrep: "Preparando imagen...",
    progPageOcr: "Procesando página {page}/{total} con {model}...",
    progImageOcr: "Procesando imagen con {model}...",
    progIntegrity: "Generando archivo de integridad...",
    progDone: "Listo.",
    mdHeaderGeneratedBy: "Generado por Local OCR LLM",
    mdHeaderOriginalFile: "Archivo original",
    mdHeaderMode: "Modo",
    mdHeaderModel: "Modelo",
    mdHeaderPages: "Páginas",
    mdHeaderPlatform: "Plataforma",
    mdHeaderTimestamp: "Timestamp",
    mdHeaderNotice: "Generado automáticamente. Verifica la firma con el archivo `.integrity.json`.",
    mdPageComment: "Página {page}/{total}",
    saveDialogTitle: "Guardar resultado",
    shareTitle: "Resultado OCR",
    downloadsFolder: "Carpeta de descargas",
    documentsFolder: "Documentos/{dir}"
  },

  pt: {
    settingsTitle: "Configurações",
    langLabel: "Idioma",
    langAuto: "Automático (sistema)",
    langCardTitle: "Idioma",
    langFieldLabel: "Idioma da interface",
    langHint: "Altera o idioma da interface imediatamente. Os prompts padrão também são atualizados se não forem personalizados.",
    statusRetryTitle: "Clique para testar a conexão novamente",
    statusChecking: "Verificando conexão...",
    statusTest: "Testar",
    statusDisconnected: "Sem conexão: {error}",
    statusConnectedModelOk: "Conectado. Modelo \"{model}\" disponível.",
    statusConnectedModelMissing: "Conectado, mas \"{model}\" não está carregado.",
    modeLabel: "Modo de processamento",
    mode_extract_document_text_label: "Extrair texto do documento",
    mode_extract_document_text_hint: "Para PDFs ou páginas digitalizadas: transcrição fiel página por página.",
    mode_extract_document_text_prompt:
      "Esta é uma página de um documento. Extraia TODO o texto preservando a estrutura " +
      "(títulos como `#`/`##`, listas, tabelas com sintaxe Markdown, citações com `>`, código com crases). " +
      "Mantenha a ordem de leitura. Não interprete nem resuma: transcreva fielmente. " +
      "Se a página não contiver texto, responda exatamente: `(página sem texto)`.",
    mode_extract_image_text_label: "Extrair texto da imagem",
    mode_extract_image_text_hint: "OCR puro: apenas o texto visível na imagem.",
    mode_extract_image_text_prompt:
      "Extraia APENAS o texto visível na imagem, preservando a estrutura original " +
      "(parágrafos, listas, tabelas, títulos) em formato Markdown. Não interprete, não adicione " +
      "descrições nem resuma. Use a sintaxe de tabela Markdown para tabelas. " +
      "Se não houver texto, responda exatamente: `(nenhum texto detectado)`.",
    mode_describe_image_label: "Descrever imagem",
    mode_describe_image_hint: "Gera uma descrição narrativa da imagem.",
    mode_describe_image_prompt:
      "Descreva esta imagem em detalhes em português. Inclua os elementos principais, " +
      "pessoas ou objetos visíveis, cores, composição, contexto e qualquer texto presente. " +
      "Retorne o resultado em Markdown estruturado com seções quando ajudar na clareza.",
    dropzoneAria: "Selecionar imagem ou PDF",
    dropzoneTitle: "Selecione uma imagem ou PDF",
    dropzoneSubDesktop: "Você também pode arrastar e soltar aqui",
    dropzoneSubMobile: "Toque para escolher no seu dispositivo",
    fileLabel: "Arquivo",
    typeLabel: "Tipo",
    sizeLabel: "Tamanho",
    typeUnknown: "(desconhecido)",
    btnProcess: "Processar",
    resultsTitle: "Processado com sucesso",
    hashOriginal: "SHA-256 original",
    hashMarkdown: "SHA-256 markdown",
    hashTimestamp: "Carimbo de data/hora",
    btnSave: "Salvar arquivos",
    btnShare: "Compartilhar",
    savedTo: "Salvo em: {location}",
    previewSummary: "Ver Markdown gerado",
    btnReset: "Processar outro arquivo",
    btnClose: "Fechar",
    btnBack: "← Voltar",
    connCardTitle: "Conexão com LM Studio",
    endpointLabel: "Endpoint",
    endpointHintDesktop: "URL base do servidor LM Studio, sem {code:/v1}.",
    endpointHintMobile:
      "Informe o IP local do PC onde o LM Studio está rodando, por exemplo {code:http://192.168.1.50:1234}. {bold:Não use 127.0.0.1}: no celular ele aponta para o próprio aparelho.",
    modelLabel: "Identificador do modelo",
    modelHint: "Deve corresponder ao {code:id} retornado por {code:/v1/models}.",
    apiKeyLabel: "Chave de API (opcional)",
    apiKeyPlaceholder: "Deixe vazio se não exigir autenticação",
    btnShow: "Ver",
    btnHide: "Ocultar",
    apiKeyHint: "Enviada como {code:Authorization: Bearer}. Salva sem criptografia no armazenamento local do app.",
    btnTestConn: "Testar conexão",
    testing: "Testando...",
    testConnectedCount: "Conectado. {count} modelo(s).",
    testConnectedMissing: "Conectado, \"{model}\" não está carregado.",
    modelsLoadedHint: "Modelos carregados (clique para selecionar):",
    procCardTitle: "Processamento",
    maxDimLabel: "Lado máx. imagem (px)",
    pdfScaleLabel: "Escala render PDF",
    maxTokensLabel: "max_tokens",
    procHint: "Maior resolução melhora o OCR, mas aumenta o tempo por página.",
    promptsCardTitle: "Prompts por modo",
    tempAria: "Temperatura para {mode}",
    btnSaveCfg: "Salvar configurações",
    btnResetCfg: "Restaurar padrões",
    cfgSaved: "Configurações salvas.",
    cfgReset: "Padrões restaurados.",
    footerRepoTitle: "Abrir repositório no GitHub",
    footerRepo: "Projeto livre e gratuito",
    footerKofi: "Pague-me um café",
    errOpenLink: "Não foi possível abrir o navegador. Copie este endereço: {url}",
    errConnectDetail:
      "Não foi possível conectar a {endpoint}. Verifique se o LM Studio está em execução com o servidor ativo e o modelo carregado.",
    errProcess: "Erro ao processar: {error}",
    errSave: "Não foi possível salvar: {error}",
    errShare: "Não foi possível compartilhar: {error}",
    errEndpointEmpty: "Endpoint vazio.",
    errEndpointInvalid: "URL inválida.",
    errEndpointLoopbackMobile:
      "No Android, 127.0.0.1 aponta para o próprio celular. Use o IP do PC na rede local, ex.: http://192.168.1.50:1234",
    errEndpointNotConfigured: "Endpoint não configurado.",
    errTimeout: "Tempo limite esgotado",
    progHashing: "Calculando SHA-256 do original...",
    progPdfStart: "Rasterizando PDF...",
    progPdfPage: "Rasterizando página {page}/{total}...",
    progImagePrep: "Preparando imagem...",
    progPageOcr: "Processando página {page}/{total} com {model}...",
    progImageOcr: "Processando imagem com {model}...",
    progIntegrity: "Gerando arquivo de integridade...",
    progDone: "Concluído.",
    mdHeaderGeneratedBy: "Gerado por Local OCR LLM",
    mdHeaderOriginalFile: "Arquivo original",
    mdHeaderMode: "Modo",
    mdHeaderModel: "Modelo",
    mdHeaderPages: "Páginas",
    mdHeaderPlatform: "Plataforma",
    mdHeaderTimestamp: "Timestamp",
    mdHeaderNotice: "Gerado automaticamente. Verifique a assinatura com o arquivo `.integrity.json`.",
    mdPageComment: "Página {page}/{total}",
    saveDialogTitle: "Salvar resultado",
    shareTitle: "Resultado OCR",
    downloadsFolder: "Pasta Downloads",
    documentsFolder: "Documentos/{dir}"
  },

  fr: {
    settingsTitle: "Paramètres",
    langLabel: "Langue",
    langAuto: "Automatique (système)",
    langCardTitle: "Langue",
    langFieldLabel: "Langue de l'interface",
    langHint: "Change la langue de l'interface immédiatement. Les prompts par défaut sont aussi mis à jour s'ils n'ont pas été modifiés.",
    statusRetryTitle: "Cliquez pour retester la connexion",
    statusChecking: "Vérification de la connexion...",
    statusTest: "Tester",
    statusDisconnected: "Déconnecté : {error}",
    statusConnectedModelOk: "Connecté. Modèle « {model} » disponible.",
    statusConnectedModelMissing: "Connecté, mais « {model} » n'est pas chargé.",
    modeLabel: "Mode de traitement",
    mode_extract_document_text_label: "Extraire le texte du document",
    mode_extract_document_text_hint: "Pour les PDF ou pages scannées : transcription fidèle page par page.",
    mode_extract_document_text_prompt:
      "Ceci est une page d'un document. Extrais TOUT le texte en préservant la structure " +
      "(titres `#`/`##`, listes, tableaux en syntaxe Markdown, citations `>`, code avec backticks). " +
      "Respecte l'ordre de lecture. N'interprète pas et ne résume pas : transcris fidèlement. " +
      "Si la page ne contient aucun texte, réponds exactement : `(page sans texte)`.",
    mode_extract_image_text_label: "Extraire le texte de l'image",
    mode_extract_image_text_hint: "OCR pur : uniquement le texte visible sur l'image.",
    mode_extract_image_text_prompt:
      "Extrais UNIQUEMENT le texte visible sur l'image en conservant la structure d'origine " +
      "(paragraphes, listes, tableaux, titres) au format Markdown. N'interprète pas, n'ajoute aucune " +
      "description et ne résume pas. Utilise la syntaxe de tableau Markdown pour les tableaux. " +
      "S'il n'y a aucun texte, réponds exactement : `(aucun texte détecté)`.",
    mode_describe_image_label: "Décrire l'image",
    mode_describe_image_hint: "Génère une description narrative de l'image.",
    mode_describe_image_prompt:
      "Décris cette image en détail en français. Inclus les éléments principaux, " +
      "les personnes ou objets visibles, les couleurs, la composition, le contexte et tout texte présent. " +
      "Retourne le résultat en Markdown structuré avec des sections si utile.",
    dropzoneAria: "Sélectionner une image ou un PDF",
    dropzoneTitle: "Sélectionnez une image ou un PDF",
    dropzoneSubDesktop: "Vous pouvez aussi le glisser-déposer ici",
    dropzoneSubMobile: "Appuyez pour choisir sur votre appareil",
    fileLabel: "Fichier",
    typeLabel: "Type",
    sizeLabel: "Taille",
    typeUnknown: "(inconnu)",
    btnProcess: "Traiter",
    resultsTitle: "Traité avec succès",
    hashOriginal: "SHA-256 original",
    hashMarkdown: "SHA-256 markdown",
    hashTimestamp: "Horodatage",
    btnSave: "Enregistrer les fichiers",
    btnShare: "Partager",
    savedTo: "Enregistré dans : {location}",
    previewSummary: "Voir le Markdown généré",
    btnReset: "Traiter un autre fichier",
    btnClose: "Fermer",
    btnBack: "← Retour",
    connCardTitle: "Connexion à LM Studio",
    endpointLabel: "Endpoint",
    endpointHintDesktop: "URL de base du serveur LM Studio, sans {code:/v1}.",
    endpointHintMobile:
      "Saisissez l'IP locale du PC exécutant LM Studio, par ex. {code:http://192.168.1.50:1234}. {bold:N'utilisez pas 127.0.0.1} : sur mobile, cela pointe vers le téléphone lui-même.",
    modelLabel: "Identifiant du modèle",
    modelHint: "Doit correspondre à l'{code:id} renvoyé par {code:/v1/models}.",
    apiKeyLabel: "Clé API (optionnelle)",
    apiKeyPlaceholder: "Laisser vide si aucune authentification n'est requise",
    btnShow: "Afficher",
    btnHide: "Masquer",
    apiKeyHint: "Envoyée via {code:Authorization: Bearer}. Stockée en clair dans le stockage local de l'application.",
    btnTestConn: "Tester la connexion",
    testing: "Test en cours...",
    testConnectedCount: "Connecté. {count} modèle(s).",
    testConnectedMissing: "Connecté, « {model} » n'est pas chargé.",
    modelsLoadedHint: "Modèles chargés (cliquez pour sélectionner) :",
    procCardTitle: "Traitement",
    maxDimLabel: "Côté max image (px)",
    pdfScaleLabel: "Échelle rendu PDF",
    maxTokensLabel: "max_tokens",
    procHint: "Une résolution plus élevée améliore l'OCR mais augmente le temps par page.",
    promptsCardTitle: "Prompts par mode",
    tempAria: "Température pour {mode}",
    btnSaveCfg: "Enregistrer",
    btnResetCfg: "Réinitialiser",
    cfgSaved: "Paramètres enregistrés.",
    cfgReset: "Valeurs par défaut restaurées.",
    footerRepoTitle: "Ouvrir le dépôt sur GitHub",
    footerRepo: "Projet libre et gratuit",
    footerKofi: "Offrez-moi un café",
    errOpenLink: "Impossible d'ouvrir le navigateur. Copiez cette adresse : {url}",
    errConnectDetail:
      "Impossible de se connecter à {endpoint}. Vérifiez que LM Studio est lancé avec le serveur actif et le modèle chargé.",
    errProcess: "Erreur de traitement : {error}",
    errSave: "Impossible d'enregistrer : {error}",
    errShare: "Impossible de partager : {error}",
    errEndpointEmpty: "Endpoint vide.",
    errEndpointInvalid: "URL invalide.",
    errEndpointLoopbackMobile:
      "Sur Android, 127.0.0.1 pointe vers le téléphone lui-même. Utilisez l'IP locale du PC, par ex. http://192.168.1.50:1234",
    errEndpointNotConfigured: "Endpoint non configuré.",
    errTimeout: "Délai d'attente dépassé",
    progHashing: "Calcul du SHA-256 original...",
    progPdfStart: "Rastérisation du PDF...",
    progPdfPage: "Rastérisation de la page {page}/{total}...",
    progImagePrep: "Préparation de l'image...",
    progPageOcr: "Traitement de la page {page}/{total} avec {model}...",
    progImageOcr: "Traitement de l'image avec {model}...",
    progIntegrity: "Génération du fichier d'intégrité...",
    progDone: "Terminé.",
    mdHeaderGeneratedBy: "Généré par Local OCR LLM",
    mdHeaderOriginalFile: "Fichier original",
    mdHeaderMode: "Mode",
    mdHeaderModel: "Modèle",
    mdHeaderPages: "Pages",
    mdHeaderPlatform: "Plateforme",
    mdHeaderTimestamp: "Horodatage",
    mdHeaderNotice: "Généré automatiquement. Vérifiez la signature avec le fichier `.integrity.json`.",
    mdPageComment: "Page {page}/{total}",
    saveDialogTitle: "Enregistrer le résultat",
    shareTitle: "Résultat OCR",
    downloadsFolder: "Dossier Téléchargements",
    documentsFolder: "Documents/{dir}"
  },

  de: {
    settingsTitle: "Einstellungen",
    langLabel: "Sprache",
    langAuto: "Automatisch (System)",
    langCardTitle: "Sprache",
    langFieldLabel: "Sprache der Oberfläche",
    langHint: "Ändert die Oberflächensprache sofort. Standard-Prompts werden ebenfalls aktualisiert, falls nicht angepasst.",
    statusRetryTitle: "Klicken, um die Verbindung erneut zu prüfen",
    statusChecking: "Verbindung wird geprüft...",
    statusTest: "Prüfen",
    statusDisconnected: "Getrennt: {error}",
    statusConnectedModelOk: "Verbunden. Modell „{model}“ verfügbar.",
    statusConnectedModelMissing: "Verbunden, aber „{model}“ ist nicht geladen.",
    modeLabel: "Verarbeitungsmodus",
    mode_extract_document_text_label: "Dokumenttext extrahieren",
    mode_extract_document_text_hint: "Für PDFs oder gescannte Seiten: originalgetreue Transkription Seite für Seite.",
    mode_extract_document_text_prompt:
      "Dies ist eine Seite eines Dokuments. Extrahiere den GESAMTEN Text unter Beibehaltung der Struktur " +
      "(Überschriften als `#`/`##`, Listen, Tabellen in Markdown-Syntax, Zitate mit `>`, Code mit Backticks). " +
      "Behalte die Lesereihenfolge bei. Interpretiere und fasse nicht zusammen: transkribiere originalgetreu. " +
      "Falls die Seite keinen Text enthält, antworte exakt mit: `(Seite ohne Text)`.",
    mode_extract_image_text_label: "Bildtext extrahieren",
    mode_extract_image_text_hint: "Reine OCR: nur der im Bild sichtbare Text.",
    mode_extract_image_text_prompt:
      "Extrahiere AUSSCHLIESSLICH den sichtbaren Text im Bild und bewahre die ursprüngliche Struktur " +
      "(Absätze, Listen, Tabellen, Überschriften) im Markdown-Format. Nicht interpretieren, keine " +
      "Beschreibungen hinzufügen, nicht zusammenfassen. Nutze Markdown-Tabellensyntax für Tabellen. " +
      "Falls kein Text vorhanden ist, antworte exakt mit: `(kein Text erkannt)`.",
    mode_describe_image_label: "Bild beschreiben",
    mode_describe_image_hint: "Erzeugt eine erzählerische Beschreibung des Bildes.",
    mode_describe_image_prompt:
      "Beschreibe dieses Bild ausführlich auf Deutsch. Gehe auf die Hauptelemente, " +
      "sichtbare Personen oder Objekte, Farben, Komposition, Kontext und jeglichen sichtbaren Text ein. " +
      "Gib das Ergebnis in strukturiertem Markdown mit Abschnitten zurück, wenn es der Klarheit dient.",
    dropzoneAria: "Bild oder PDF auswählen",
    dropzoneTitle: "Bild oder PDF auswählen",
    dropzoneSubDesktop: "Du kannst es auch hierher ziehen",
    dropzoneSubMobile: "Tippen, um vom Gerät auszuwählen",
    fileLabel: "Datei",
    typeLabel: "Typ",
    sizeLabel: "Größe",
    typeUnknown: "(unbekannt)",
    btnProcess: "Verarbeiten",
    resultsTitle: "Erfolgreich verarbeitet",
    hashOriginal: "Original SHA-256",
    hashMarkdown: "Markdown SHA-256",
    hashTimestamp: "Zeitstempel",
    btnSave: "Dateien speichern",
    btnShare: "Teilen",
    savedTo: "Gespeichert unter: {location}",
    previewSummary: "Erzeugtes Markdown anzeigen",
    btnReset: "Weitere Datei verarbeiten",
    btnClose: "Schließen",
    btnBack: "← Zurück",
    connCardTitle: "LM-Studio-Verbindung",
    endpointLabel: "Endpunkt",
    endpointHintDesktop: "Basis-URL des LM-Studio-Servers, ohne {code:/v1}.",
    endpointHintMobile:
      "Gib die lokale Netzwerk-IP des PCs mit LM Studio ein, z. B. {code:http://192.168.1.50:1234}. {bold:Verwende nicht 127.0.0.1}: auf dem Handy verweist dies auf das Gerät selbst.",
    modelLabel: "Modellkennung",
    modelHint: "Muss mit der {code:id} von {code:/v1/models} übereinstimmen.",
    apiKeyLabel: "API-Schlüssel (optional)",
    apiKeyPlaceholder: "Leer lassen, falls keine Authentifizierung nötig",
    btnShow: "Zeigen",
    btnHide: "Verbergen",
    apiKeyHint: "Wird als {code:Authorization: Bearer} gesendet. Wird unverschlüsselt im lokalen App-Speicher abgelegt.",
    btnTestConn: "Verbindung testen",
    testing: "Wird getestet...",
    testConnectedCount: "Verbunden. {count} Modell(e).",
    testConnectedMissing: "Verbunden, „{model}“ ist nicht geladen.",
    modelsLoadedHint: "Geladene Modelle (zum Auswählen klicken):",
    procCardTitle: "Verarbeitung",
    maxDimLabel: "Max. Bildseite (px)",
    pdfScaleLabel: "PDF-Render-Skala",
    maxTokensLabel: "max_tokens",
    procHint: "Höhere Auflösung verbessert die OCR, erhöht aber die Zeit pro Seite.",
    promptsCardTitle: "Prompts je Modus",
    tempAria: "Temperatur für {mode}",
    btnSaveCfg: "Speichern",
    btnResetCfg: "Standardwerte",
    cfgSaved: "Einstellungen gespeichert.",
    cfgReset: "Standardwerte wiederhergestellt.",
    footerRepoTitle: "Repository auf GitHub öffnen",
    footerRepo: "Freies & kostenloses Projekt",
    footerKofi: "Spendiere mir einen Kaffee",
    errOpenLink: "Browser konnte nicht geöffnet werden. Kopiere diese Adresse: {url}",
    errConnectDetail:
      "Verbindung zu {endpoint} fehlgeschlagen. Prüfe, ob LM Studio mit aktivem Server und geladenem Modell läuft.",
    errProcess: "Verarbeitungsfehler: {error}",
    errSave: "Speichern fehlgeschlagen: {error}",
    errShare: "Teilen fehlgeschlagen: {error}",
    errEndpointEmpty: "Leerer Endpunkt.",
    errEndpointInvalid: "Ungültige URL.",
    errEndpointLoopbackMobile:
      "Unter Android zeigt 127.0.0.1 auf das Smartphone selbst. Verwende die lokale IP deines PCs, z. B. http://192.168.1.50:1234",
    errEndpointNotConfigured: "Endpunkt nicht konfiguriert.",
    errTimeout: "Zeitüberschreitung",
    progHashing: "SHA-256 des Originals wird berechnet...",
    progPdfStart: "PDF wird gerastert...",
    progPdfPage: "Seite {page}/{total} wird gerastert...",
    progImagePrep: "Bild wird vorbereitet...",
    progPageOcr: "Seite {page}/{total} wird mit {model} verarbeitet...",
    progImageOcr: "Bild wird mit {model} verarbeitet...",
    progIntegrity: "Integritätsdatei wird erstellt...",
    progDone: "Fertig.",
    mdHeaderGeneratedBy: "Erstellt mit Local OCR LLM",
    mdHeaderOriginalFile: "Originaldatei",
    mdHeaderMode: "Modus",
    mdHeaderModel: "Modell",
    mdHeaderPages: "Seiten",
    mdHeaderPlatform: "Plattform",
    mdHeaderTimestamp: "Zeitstempel",
    mdHeaderNotice: "Automatisch erstellt. Prüfe die Signatur mit der `.integrity.json`-Datei.",
    mdPageComment: "Seite {page}/{total}",
    saveDialogTitle: "Ergebnis speichern",
    shareTitle: "OCR-Ergebnis",
    downloadsFolder: "Downloads-Ordner",
    documentsFolder: "Dokumente/{dir}"
  },

  ru: {
    settingsTitle: "Настройки",
    langLabel: "Язык",
    langAuto: "Авто (система)",
    langCardTitle: "Язык",
    langFieldLabel: "Язык интерфейса",
    langHint: "Сразу меняет язык интерфейса. Стандартные промпты также обновятся, если вы их не изменяли.",
    statusRetryTitle: "Нажмите, чтобы проверить подключение",
    statusChecking: "Проверка подключения...",
    statusTest: "Проверить",
    statusDisconnected: "Нет связи: {error}",
    statusConnectedModelOk: "Подключено. Модель «{model}» доступна.",
    statusConnectedModelMissing: "Подключено, но модель «{model}» не загружена.",
    modeLabel: "Режим обработки",
    mode_extract_document_text_label: "Извлечь текст документа",
    mode_extract_document_text_hint: "Для PDF и сканов: точная расшифровка страница за страницей.",
    mode_extract_document_text_prompt:
      "Это страница документа. Извлеки ВЕСЬ текст, сохраняя структуру " +
      "(заголовки `#`/`##`, списки, таблицы в синтаксисе Markdown, цитаты `>`, код в обратных кавычках). " +
      "Сохраняй порядок чтения. Не интерпретируй и не сокращай: перепиши точно. " +
      "Если на странице нет текста, ответь ровно: `(страница без текста)`.",
    mode_extract_image_text_label: "Извлечь текст с изображения",
    mode_extract_image_text_hint: "Чистый OCR: только видимый на изображении текст.",
    mode_extract_image_text_prompt:
      "Извлеки ТОЛЬКО видимый текст на изображении, сохраняя исходную структуру " +
      "(абзацы, списки, таблицы, заголовки) в формате Markdown. Не интерпретируй, не добавляй " +
      "описания и не сокращай. Для таблиц используй синтаксис таблиц Markdown. " +
      "Если текста нет, ответь ровно: `(текст не обнаружен)`.",
    mode_describe_image_label: "Описать изображение",
    mode_describe_image_hint: "Создаёт подробное описание изображения.",
    mode_describe_image_prompt:
      "Подробно опиши это изображение на русском языке. Укажи основные элементы, " +
      "видимых людей или объекты, цвета, композицию, контекст и любой присутствующий текст. " +
      "Верни результат в структурированном Markdown с разделами, где это уместно.",
    dropzoneAria: "Выбрать изображение или PDF",
    dropzoneTitle: "Выберите изображение или PDF",
    dropzoneSubDesktop: "Также можно перетащить файл сюда",
    dropzoneSubMobile: "Нажмите, чтобы выбрать с устройства",
    fileLabel: "Файл",
    typeLabel: "Тип",
    sizeLabel: "Размер",
    typeUnknown: "(неизвестно)",
    btnProcess: "Обработать",
    resultsTitle: "Успешно обработано",
    hashOriginal: "SHA-256 оригинала",
    hashMarkdown: "SHA-256 markdown",
    hashTimestamp: "Метка времени",
    btnSave: "Сохранить файлы",
    btnShare: "Поделиться",
    savedTo: "Сохранено в: {location}",
    previewSummary: "Показать созданный Markdown",
    btnReset: "Обработать другой файл",
    btnClose: "Закрыть",
    btnBack: "← Назад",
    connCardTitle: "Подключение к LM Studio",
    endpointLabel: "Endpoint",
    endpointHintDesktop: "Базовый URL сервера LM Studio, без {code:/v1}.",
    endpointHintMobile:
      "Введите локальный IP компьютера с LM Studio, например {code:http://192.168.1.50:1234}. {bold:Не используйте 127.0.0.1}: на телефоне этот адрес указывает на сам телефон.",
    modelLabel: "Идентификатор модели",
    modelHint: "Должен совпадать с {code:id}, возвращаемым {code:/v1/models}.",
    apiKeyLabel: "API-ключ (необязательно)",
    apiKeyPlaceholder: "Оставьте пустым, если авторизация не нужна",
    btnShow: "Показать",
    btnHide: "Скрыть",
    apiKeyHint: "Отправляется как {code:Authorization: Bearer}. Хранится без шифрования в локальном хранилище приложения.",
    btnTestConn: "Проверить связь",
    testing: "Проверка...",
    testConnectedCount: "Подключено. Моделей: {count}.",
    testConnectedMissing: "Подключено, модель «{model}» не загружена.",
    modelsLoadedHint: "Загруженные модели (нажмите для выбора):",
    procCardTitle: "Обработка",
    maxDimLabel: "Макс. сторона (px)",
    pdfScaleLabel: "Масштаб PDF",
    maxTokensLabel: "max_tokens",
    procHint: "Более высокое разрешение улучшает OCR, но увеличивает время обработки страницы.",
    promptsCardTitle: "Промпты по режимам",
    tempAria: "Температура для режима «{mode}»",
    btnSaveCfg: "Сохранить",
    btnResetCfg: "Сбросить",
    cfgSaved: "Настройки сохранены.",
    cfgReset: "Значения сброшены.",
    footerRepoTitle: "Открыть репозиторий на GitHub",
    footerRepo: "Свободный бесплатный проект",
    footerKofi: "Угостить кофе",
    errOpenLink: "Не удалось открыть браузер. Скопируйте адрес: {url}",
    errConnectDetail:
      "Не удалось подключиться к {endpoint}. Проверьте, что LM Studio запущен, сервер активен и модель загружена.",
    errProcess: "Ошибка обработки: {error}",
    errSave: "Не удалось сохранить: {error}",
    errShare: "Не удалось поделиться: {error}",
    errEndpointEmpty: "Пустой endpoint.",
    errEndpointInvalid: "Некорректный URL.",
    errEndpointLoopbackMobile:
      "На Android адрес 127.0.0.1 указывает на сам телефон. Укажите локальный IP вашего ПК, например http://192.168.1.50:1234",
    errEndpointNotConfigured: "Endpoint не настроен.",
    errTimeout: "Превышено время ожидания",
    progHashing: "Вычисление SHA-256 оригинала...",
    progPdfStart: "Растеризация PDF...",
    progPdfPage: "Растеризация страницы {page}/{total}...",
    progImagePrep: "Подготовка изображения...",
    progPageOcr: "Обработка страницы {page}/{total} моделью {model}...",
    progImageOcr: "Обработка изображения моделью {model}...",
    progIntegrity: "Создание файла целостности...",
    progDone: "Готово.",
    mdHeaderGeneratedBy: "Создано с помощью Local OCR LLM",
    mdHeaderOriginalFile: "Исходный файл",
    mdHeaderMode: "Режим",
    mdHeaderModel: "Модель",
    mdHeaderPages: "Страниц",
    mdHeaderPlatform: "Платформа",
    mdHeaderTimestamp: "Метка времени",
    mdHeaderNotice: "Создано автоматически. Проверьте подпись с помощью файла `.integrity.json`.",
    mdPageComment: "Страница {page}/{total}",
    saveDialogTitle: "Сохранить результат",
    shareTitle: "Результат OCR",
    downloadsFolder: "Папка «Загрузки»",
    documentsFolder: "Documents/{dir}"
  },

  zh: {
    settingsTitle: "设置",
    langLabel: "语言",
    langAuto: "自动（跟随系统）",
    langCardTitle: "语言",
    langFieldLabel: "界面语言",
    langHint: "立即切换界面语言。若未自定义提示词，默认提示词也会同步更新。",
    statusRetryTitle: "点击重新检测连接",
    statusChecking: "正在检测连接...",
    statusTest: "测试",
    statusDisconnected: "未连接：{error}",
    statusConnectedModelOk: "已连接。模型 “{model}” 可用。",
    statusConnectedModelMissing: "已连接，但未加载 “{model}”。",
    modeLabel: "处理模式",
    mode_extract_document_text_label: "提取文档文字",
    mode_extract_document_text_hint: "适用于 PDF 或扫描页：逐页忠实转录。",
    mode_extract_document_text_prompt:
      "这是文档的一页。请提取全部文字并保留原有结构" +
      "（标题用 `#`/`##`，列表、表格使用 Markdown 语法，引用用 `>`，代码用反引号）。" +
      "保持阅读顺序，不要解释或总结，如实转录。" +
      "如果该页没有文字，请仅回复：`(本页无文字)`。",
    mode_extract_image_text_label: "提取图片文字",
    mode_extract_image_text_hint: "纯 OCR：仅输出图片中可见的文字。",
    mode_extract_image_text_prompt:
      "仅提取图片中可见的文字，以 Markdown 格式保留原始结构" +
      "（段落、列表、表格、标题）。不要解释、不要添加描述、不要总结。" +
      "如有表格，请使用 Markdown 表格语法。若无文字，请仅回复：`(未检测到文字)`。",
    mode_describe_image_label: "描述图片",
    mode_describe_image_hint: "生成图片的叙述性描述。",
    mode_describe_image_prompt:
      "请用简体中文详细描述这张图片。包括主要元素、可见的人物或物体、颜色、构图、场景以及出现的任何文字。" +
      "使用结构化 Markdown 返回，并在有助于清晰表达时分节。",
    dropzoneAria: "选择图片或 PDF",
    dropzoneTitle: "选择图片或 PDF",
    dropzoneSubDesktop: "也可以直接拖放到这里",
    dropzoneSubMobile: "点击从设备中选择",
    fileLabel: "文件",
    typeLabel: "类型",
    sizeLabel: "大小",
    typeUnknown: "（未知）",
    btnProcess: "开始处理",
    resultsTitle: "处理完成",
    hashOriginal: "原文件 SHA-256",
    hashMarkdown: "Markdown SHA-256",
    hashTimestamp: "时间戳",
    btnSave: "保存文件",
    btnShare: "分享",
    savedTo: "已保存到：{location}",
    previewSummary: "查看生成的 Markdown",
    btnReset: "处理其他文件",
    btnClose: "关闭",
    btnBack: "← 返回",
    connCardTitle: "LM Studio 连接",
    endpointLabel: "服务地址",
    endpointHintDesktop: "LM Studio 服务器基础 URL，不含 {code:/v1}。",
    endpointHintMobile:
      "请输入运行 LM Studio 的电脑局域网 IP，例如 {code:http://192.168.1.50:1234}。{bold:请勿使用 127.0.0.1}：在手机上它指向手机自身。",
    modelLabel: "模型标识",
    modelHint: "必须与 {code:/v1/models} 返回的 {code:id} 一致。",
    apiKeyLabel: "API 密钥（可选）",
    apiKeyPlaceholder: "无需认证时留空",
    btnShow: "显示",
    btnHide: "隐藏",
    apiKeyHint: "将以 {code:Authorization: Bearer} 发送，并明文保存在应用本地存储中。",
    btnTestConn: "测试连接",
    testing: "测试中...",
    testConnectedCount: "已连接，共 {count} 个模型。",
    testConnectedMissing: "已连接，但未加载 “{model}”。",
    modelsLoadedHint: "已加载的模型（点击选择）：",
    procCardTitle: "处理参数",
    maxDimLabel: "图片最大边长 (px)",
    pdfScaleLabel: "PDF 渲染倍率",
    maxTokensLabel: "max_tokens",
    procHint: "更高分辨率可提升 OCR 效果，但会增加每页处理时间。",
    promptsCardTitle: "各模式提示词",
    tempAria: "{mode} 的温度值",
    btnSaveCfg: "保存设置",
    btnResetCfg: "恢复默认",
    cfgSaved: "设置已保存。",
    cfgReset: "已恢复默认值。",
    footerRepoTitle: "在 GitHub 打开仓库",
    footerRepo: "免费开源项目",
    footerKofi: "请我喝杯咖啡",
    errOpenLink: "无法打开浏览器，请复制此地址：{url}",
    errConnectDetail:
      "无法连接到 {endpoint}。请确认 LM Studio 已运行、本地服务已启动且模型已加载。",
    errProcess: "处理出错：{error}",
    errSave: "保存失败：{error}",
    errShare: "分享失败：{error}",
    errEndpointEmpty: "服务地址为空。",
    errEndpointInvalid: "URL 无效。",
    errEndpointLoopbackMobile:
      "在 Android 上，127.0.0.1 指向手机自身。请使用电脑的局域网 IP，例如 http://192.168.1.50:1234",
    errEndpointNotConfigured: "尚未配置服务地址。",
    errTimeout: "请求超时",
    progHashing: "正在计算原文件 SHA-256...",
    progPdfStart: "正在渲染 PDF...",
    progPdfPage: "正在渲染第 {page}/{total} 页...",
    progImagePrep: "正在准备图片...",
    progPageOcr: "正在使用 {model} 处理第 {page}/{total} 页...",
    progImageOcr: "正在使用 {model} 处理图片...",
    progIntegrity: "正在生成完整性校验文件...",
    progDone: "完成。",
    mdHeaderGeneratedBy: "由 Local OCR LLM 生成",
    mdHeaderOriginalFile: "原始文件",
    mdHeaderMode: "模式",
    mdHeaderModel: "模型",
    mdHeaderPages: "页数",
    mdHeaderPlatform: "平台",
    mdHeaderTimestamp: "时间戳",
    mdHeaderNotice: "自动生成。请使用 `.integrity.json` 文件验证签名。",
    mdPageComment: "第 {page}/{total} 页",
    saveDialogTitle: "保存结果",
    shareTitle: "OCR 结果",
    downloadsFolder: "下载文件夹",
    documentsFolder: "Documents/{dir}"
  },

  ja: {
    settingsTitle: "設定",
    langLabel: "言語",
    langAuto: "自動（システム）",
    langCardTitle: "言語",
    langFieldLabel: "表示言語",
    langHint: "表示言語を即座に切り替えます。未編集のデフォルトプロンプトも同時に更新されます。",
    statusRetryTitle: "クリックして接続を再確認",
    statusChecking: "接続を確認中...",
    statusTest: "テスト",
    statusDisconnected: "未接続: {error}",
    statusConnectedModelOk: "接続済み。モデル「{model}」が利用可能です。",
    statusConnectedModelMissing: "接続済みですが、「{model}」が読み込まれていません。",
    modeLabel: "処理モード",
    mode_extract_document_text_label: "文書テキストを抽出",
    mode_extract_document_text_hint: "PDF やスキャンページ向け：ページごとに忠実に文字起こしします。",
    mode_extract_document_text_prompt:
      "これは文書の1ページです。構造（見出し `#`/`##`、リスト、Markdown の表、引用 `>`、バッククォートのコード）を保ったまま、" +
      "すべてのテキストを抽出してください。読む順序を維持し、解釈や要約はせず忠実に書き起こしてください。" +
      "テキストがない場合は、正確に `(テキストなしのページ)` と返してください。",
    mode_extract_image_text_label: "画像のテキストを抽出",
    mode_extract_image_text_hint: "純粋な OCR：画像内に見える文字のみを抽出します。",
    mode_extract_image_text_prompt:
      "画像内に表示されているテキストのみを抽出し、元の構造（段落、リスト、表、見出し）を Markdown 形式で保持してください。" +
      "解釈、説明の追加、要約はしないでください。表には Markdown の表構文を使用してください。" +
      "テキストがない場合は、正確に `(テキスト未検出)` と返してください。",
    mode_describe_image_label: "画像を説明",
    mode_describe_image_hint: "画像の内容を文章で詳しく説明します。",
    mode_describe_image_prompt:
      "この画像を日本語で詳しく説明してください。主な要素、写っている人物や物体、色、構図、状況、および画像内の文字を含めてください。" +
      "分かりやすいように必要に応じて見出しを付けた構造化 Markdown で出力してください。",
    dropzoneAria: "画像または PDF を選択",
    dropzoneTitle: "画像または PDF を選択",
    dropzoneSubDesktop: "ここにドラッグ＆ドロップもできます",
    dropzoneSubMobile: "タップして端末から選択",
    fileLabel: "ファイル",
    typeLabel: "種類",
    sizeLabel: "サイズ",
    typeUnknown: "（不明）",
    btnProcess: "処理する",
    resultsTitle: "処理が完了しました",
    hashOriginal: "元ファイル SHA-256",
    hashMarkdown: "Markdown SHA-256",
    hashTimestamp: "タイムスタンプ",
    btnSave: "ファイルを保存",
    btnShare: "共有",
    savedTo: "保存先: {location}",
    previewSummary: "生成された Markdown を表示",
    btnReset: "別のファイルを処理",
    btnClose: "閉じる",
    btnBack: "← 戻る",
    connCardTitle: "LM Studio 接続",
    endpointLabel: "エンドポイント",
    endpointHintDesktop: "LM Studio サーバーのベース URL（{code:/v1} は不要）。",
    endpointHintMobile:
      "LM Studio を実行している PC のローカル IP を入力してください（例: {code:http://192.168.1.50:1234}）。{bold:127.0.0.1 は使わないでください}：スマホ上では端末自身を指します。",
    modelLabel: "モデル ID",
    modelHint: "{code:/v1/models} が返す {code:id} と一致する必要があります。",
    apiKeyLabel: "API キー（任意）",
    apiKeyPlaceholder: "認証が不要な場合は空欄",
    btnShow: "表示",
    btnHide: "非表示",
    apiKeyHint: "{code:Authorization: Bearer} として送信されます。アプリのローカルストレージに平文で保存されます。",
    btnTestConn: "接続テスト",
    testing: "テスト中...",
    testConnectedCount: "接続済み。{count} 件のモデル。",
    testConnectedMissing: "接続済みですが、「{model}」は未読み込みです。",
    modelsLoadedHint: "読み込み済みモデル（クリックで選択）：",
    procCardTitle: "処理設定",
    maxDimLabel: "画像最大辺 (px)",
    pdfScaleLabel: "PDF 描画倍率",
    maxTokensLabel: "max_tokens",
    procHint: "解像度が高いほど OCR 精度は上がりますが、1ページあたりの処理時間が増えます。",
    promptsCardTitle: "モード別プロンプト",
    tempAria: "{mode} の温度",
    btnSaveCfg: "設定を保存",
    btnResetCfg: "初期値に戻す",
    cfgSaved: "設定を保存しました。",
    cfgReset: "初期値に戻しました。",
    footerRepoTitle: "GitHub リポジトリを開く",
    footerRepo: "無料・オープンソース",
    footerKofi: "コーヒーをおごる",
    errOpenLink: "ブラウザを開けませんでした。次の URL をコピーしてください: {url}",
    errConnectDetail:
      "{endpoint} に接続できませんでした。LM Studio のサーバーが起動し、モデルが読み込まれているか確認してください。",
    errProcess: "処理エラー: {error}",
    errSave: "保存できませんでした: {error}",
    errShare: "共有できませんでした: {error}",
    errEndpointEmpty: "エンドポイントが空です。",
    errEndpointInvalid: "無効な URL です。",
    errEndpointLoopbackMobile:
      "Android では 127.0.0.1 は端末自身を指します。PC のローカル IP（例: http://192.168.1.50:1234）を使用してください。",
    errEndpointNotConfigured: "エンドポイントが未設定です。",
    errTimeout: "タイムアウトしました",
    progHashing: "元ファイルの SHA-256 を計算中...",
    progPdfStart: "PDF をラスタライズ中...",
    progPdfPage: "ページ {page}/{total} をラスタライズ中...",
    progImagePrep: "画像を準備中...",
    progPageOcr: "{model} でページ {page}/{total} を処理中...",
    progImageOcr: "{model} で画像を処理中...",
    progIntegrity: "整合性ファイルを生成中...",
    progDone: "完了しました。",
    mdHeaderGeneratedBy: "Local OCR LLM により生成",
    mdHeaderOriginalFile: "元ファイル",
    mdHeaderMode: "モード",
    mdHeaderModel: "モデル",
    mdHeaderPages: "ページ数",
    mdHeaderPlatform: "プラットフォーム",
    mdHeaderTimestamp: "タイムスタンプ",
    mdHeaderNotice: "自動生成されました。`.integrity.json` ファイルで署名を検証してください。",
    mdPageComment: "ページ {page}/{total}",
    saveDialogTitle: "結果を保存",
    shareTitle: "OCR 結果",
    downloadsFolder: "ダウンロードフォルダ",
    documentsFolder: "Documents/{dir}"
  },

  ko: {
    settingsTitle: "설정",
    langLabel: "언어",
    langAuto: "자동 (시스템)",
    langCardTitle: "언어",
    langFieldLabel: "인터페이스 언어",
    langHint: "인터페이스 언어를 즉시 변경합니다. 수정하지 않은 기본 프롬프트도 함께 업데이트됩니다.",
    statusRetryTitle: "클릭하여 연결 다시 확인",
    statusChecking: "연결 확인 중...",
    statusTest: "테스트",
    statusDisconnected: "연결 안 됨: {error}",
    statusConnectedModelOk: "연결됨. \"{model}\" 모델을 사용할 수 있습니다.",
    statusConnectedModelMissing: "연결되었지만 \"{model}\" 모델이 로드되지 않았습니다.",
    modeLabel: "처리 모드",
    mode_extract_document_text_label: "문서 텍스트 추출",
    mode_extract_document_text_hint: "PDF 또는 스캔 페이지용: 페이지별로 충실하게 전사합니다.",
    mode_extract_document_text_prompt:
      "이것은 문서의 한 페이지입니다. 구조(제목 `#`/`##`, 목록, Markdown 표, 인용 `>`, 백틱 코드)를 유지하면서 " +
      "모든 텍스트를 추출하세요. 읽기 순서를 유지하고 해석하거나 요약하지 말고 그대로 전사하세요. " +
      "페이지에 텍스트가 없으면 정확히 `(텍스트 없는 페이지)`라고 답하세요.",
    mode_extract_image_text_label: "이미지 텍스트 추출",
    mode_extract_image_text_hint: "순수 OCR: 이미지에 보이는 텍스트만 추출합니다.",
    mode_extract_image_text_prompt:
      "이미지에 보이는 텍스트만 추출하고 원래 구조(문단, 목록, 표, 제목)를 Markdown 형식으로 유지하세요. " +
      "해석하거나 설명을 추가하거나 요약하지 마세요. 표에는 Markdown 표 문법을 사용하세요. " +
      "텍스트가 없으면 정확히 `(감지된 텍스트 없음)`이라고 답하세요.",
    mode_describe_image_label: "이미지 설명",
    mode_describe_image_hint: "이미지의 내용을 서술형으로 설명합니다.",
    mode_describe_image_prompt:
      "이 이미지를 한국어로 자세히 설명하세요. 주요 요소, 보이는 인물이나 사물, 색상, 구도, 맥락 및 표시된 모든 텍스트를 포함하세요. " +
      "명확성을 높이는 데 도움이 되면 섹션을 나눈 구조화된 Markdown 형식으로 반환하세요.",
    dropzoneAria: "이미지 또는 PDF 선택",
    dropzoneTitle: "이미지 또는 PDF 선택",
    dropzoneSubDesktop: "여기로 드래그 앤 드롭할 수도 있습니다",
    dropzoneSubMobile: "탭하여 기기에서 선택",
    fileLabel: "파일",
    typeLabel: "유형",
    sizeLabel: "크기",
    typeUnknown: "(알 수 없음)",
    btnProcess: "처리",
    resultsTitle: "처리 완료",
    hashOriginal: "원본 SHA-256",
    hashMarkdown: "Markdown SHA-256",
    hashTimestamp: "타임스탬프",
    btnSave: "파일 저장",
    btnShare: "공유",
    savedTo: "저장 위치: {location}",
    previewSummary: "생성된 Markdown 보기",
    btnReset: "다른 파일 처리",
    btnClose: "닫기",
    btnBack: "← 뒤로",
    connCardTitle: "LM Studio 연결",
    endpointLabel: "엔드포인트",
    endpointHintDesktop: "LM Studio 서버 기본 URL ({code:/v1} 제외).",
    endpointHintMobile:
      "LM Studio가 실행 중인 PC의 로컬 IP를 입력하세요. 예: {code:http://192.168.1.50:1234}. {bold:127.0.0.1은 사용하지 마세요}: 모바일에서는 기기 자체를 가리킵니다.",
    modelLabel: "모델 식별자",
    modelHint: "{code:/v1/models}에서 반환하는 {code:id}와 일치해야 합니다.",
    apiKeyLabel: "API 키 (선택)",
    apiKeyPlaceholder: "인증이 필요 없으면 비워 두세요",
    btnShow: "보기",
    btnHide: "숨기기",
    apiKeyHint: "{code:Authorization: Bearer} 헤더로 전송됩니다. 앱 로컬 저장소에 암호화되지 않은 상태로 저장됩니다.",
    btnTestConn: "연결 테스트",
    testing: "테스트 중...",
    testConnectedCount: "연결됨. 모델 {count}개.",
    testConnectedMissing: "연결됨, \"{model}\" 모델이 로드되지 않음.",
    modelsLoadedHint: "로드된 모델 (클릭하여 선택):",
    procCardTitle: "처리 설정",
    maxDimLabel: "최대 이미지 변 (px)",
    pdfScaleLabel: "PDF 렌더 배율",
    maxTokensLabel: "max_tokens",
    procHint: "해상도가 높을수록 OCR 품질이 좋아지지만 페이지당 시간이 늘어납니다.",
    promptsCardTitle: "모드별 프롬프트",
    tempAria: "{mode} 온도",
    btnSaveCfg: "설정 저장",
    btnResetCfg: "기본값 복원",
    cfgSaved: "설정이 저장되었습니다.",
    cfgReset: "기본값이 복원되었습니다.",
    footerRepoTitle: "GitHub 저장소 열기",
    footerRepo: "무료 오픈소스 프로젝트",
    footerKofi: "커피 한 잔 후원하기",
    errOpenLink: "브라우저를 열 수 없습니다. 이 주소를 복사하세요: {url}",
    errConnectDetail:
      "{endpoint}에 연결할 수 없습니다. LM Studio 서버가 실행 중이고 모델이 로드되어 있는지 확인하세요.",
    errProcess: "처리 오류: {error}",
    errSave: "저장할 수 없습니다: {error}",
    errShare: "공유할 수 없습니다: {error}",
    errEndpointEmpty: "엔드포인트가 비어 있습니다.",
    errEndpointInvalid: "유효하지 않은 URL입니다.",
    errEndpointLoopbackMobile:
      "Android에서 127.0.0.1은 휴대폰 자체를 가리킵니다. PC의 로컬 네트워크 IP를 사용하세요. 예: http://192.168.1.50:1234",
    errEndpointNotConfigured: "엔드포인트가 설정되지 않았습니다.",
    errTimeout: "요청 시간이 초과되었습니다",
    progHashing: "원본 SHA-256 계산 중...",
    progPdfStart: "PDF 래스터화 중...",
    progPdfPage: "{page}/{total} 페이지 래스터화 중...",
    progImagePrep: "이미지 준비 중...",
    progPageOcr: "{model}로 {page}/{total} 페이지 처리 중...",
    progImageOcr: "{model}로 이미지 처리 중...",
    progIntegrity: "무결성 파일 생성 중...",
    progDone: "완료.",
    mdHeaderGeneratedBy: "Local OCR LLM으로 생성됨",
    mdHeaderOriginalFile: "원본 파일",
    mdHeaderMode: "모드",
    mdHeaderModel: "모델",
    mdHeaderPages: "페이지 수",
    mdHeaderPlatform: "플랫폼",
    mdHeaderTimestamp: "타임스탬프",
    mdHeaderNotice: "자동 생성되었습니다. `.integrity.json` 파일로 서명을 검증하세요.",
    mdPageComment: "페이지 {page}/{total}",
    saveDialogTitle: "결과 저장",
    shareTitle: "OCR 결과",
    downloadsFolder: "다운로드 폴더",
    documentsFolder: "Documents/{dir}"
  }
};

/**
 * Resolves a stored preference ("auto" or explicit code) into a supported locale code.
 */
export function resolveLanguage(pref) {
  if (pref && pref !== "auto" && LANGUAGE_SET.has(pref)) return pref;
  const candidates =
    typeof navigator !== "undefined"
      ? [...(navigator.languages || []), navigator.language].filter(Boolean)
      : [];
  for (const raw of candidates) {
    const lower = String(raw).toLowerCase();
    if (LANGUAGE_SET.has(lower)) return lower;
    const prefix = lower.split("-")[0];
    if (LANGUAGE_SET.has(prefix)) return prefix;
  }
  return "en";
}

/**
 * Returns the HTML lang attribute for a resolved language code.
 */
export function getHtmlLang(code) {
  const found = LANGUAGES.find((l) => l.code === code);
  return found ? found.htmlLang : "en";
}

/**
 * Translates a key in the given language, interpolating `{placeholder}` tokens.
 */
export function t(lang, key, vars = null) {
  const resolved = LANGUAGE_SET.has(lang) ? lang : "en";
  let str = TRANSLATIONS[resolved]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.split(`{${k}}`).join(String(v));
    }
  }
  return str;
}

/**
 * Checks whether a prompt string matches ANY language's unmodified default prompt
 * for the given mode key (including legacy v1.1.2 unaccented Spanish defaults).
 */
const LEGACY_DEFAULT_PROMPTS = {
  extract_document_text: new Set([
    "Esta es una pagina de un documento. Extrae TODO el texto preservando la estructura " +
      "(titulos como `#`/`##`, listas, tablas con sintaxis Markdown, citas con `>`, codigo con backticks). " +
      "Mantiene el orden de lectura. No interpretes ni resumas: transcribe fielmente. " +
      "Si la pagina no contiene texto, responde exactamente: `(pagina sin texto)`."
  ]),
  extract_image_text: new Set([
    "Extrae UNICAMENTE el texto visible en la imagen, preservando la estructura original " +
      "(parrafos, listas, tablas, encabezados) en formato Markdown. No interpretes, no anadas " +
      "descripciones, no resumas. Si hay tablas, usa la sintaxis de tabla Markdown. " +
      "Si no hay texto, responde exactamente: `(sin texto detectado)`."
  ]),
  describe_image: new Set([
    "Describe esta imagen con detalle en espanol. Incluye los elementos principales, " +
      "personas u objetos visibles, colores, composicion, contexto y cualquier texto que aparezca. " +
      "Devuelve el resultado en formato Markdown estructurado con secciones cuando aporte claridad."
  ])
};

export function isDefaultPrompt(modeKey, value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return true;
  if (LEGACY_DEFAULT_PROMPTS[modeKey]?.has(trimmed)) return true;
  for (const code of LANGUAGE_CODES) {
    const def = TRANSLATIONS[code][`mode_${modeKey}_prompt`];
    if (def && def.trim() === trimmed) return true;
  }
  return false;
}
