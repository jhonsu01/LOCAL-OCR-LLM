/**
 * Modos de procesamiento: prompts y temperaturas.
 * Agnostico de plataforma.
 */

export const MODES = {
  extract_document_text: {
    label: "Extraer texto del documento",
    order: 1,
    defaultPrompt:
      "Esta es una pagina de un documento. Extrae TODO el texto preservando la estructura " +
      "(titulos como `#`/`##`, listas, tablas con sintaxis Markdown, citas con `>`, codigo con backticks). " +
      "Mantiene el orden de lectura. No interpretes ni resumas: transcribe fielmente. " +
      "Si la pagina no contiene texto, responde exactamente: `(pagina sin texto)`.",
    defaultTemperature: 0.1,
    hint: "Para PDFs o paginas escaneadas: transcripcion fiel pagina a pagina."
  },
  extract_image_text: {
    label: "Extraer texto de imagen",
    order: 2,
    defaultPrompt:
      "Extrae UNICAMENTE el texto visible en la imagen, preservando la estructura original " +
      "(parrafos, listas, tablas, encabezados) en formato Markdown. No interpretes, no anadas " +
      "descripciones, no resumas. Si hay tablas, usa la sintaxis de tabla Markdown. " +
      "Si no hay texto, responde exactamente: `(sin texto detectado)`.",
    defaultTemperature: 0.1,
    hint: "OCR puro: solo el texto que aparece en la imagen."
  },
  describe_image: {
    label: "Describir imagen",
    order: 3,
    defaultPrompt:
      "Describe esta imagen con detalle en espanol. Incluye los elementos principales, " +
      "personas u objetos visibles, colores, composicion, contexto y cualquier texto que aparezca. " +
      "Devuelve el resultado en formato Markdown estructurado con secciones cuando aporte claridad.",
    defaultTemperature: 0.6,
    hint: "Genera una descripcion narrativa de la imagen."
  }
};

export const MODE_KEYS = Object.keys(MODES).sort(
  (a, b) => MODES[a].order - MODES[b].order
);

export function defaultPrompts() {
  return MODE_KEYS.reduce((acc, k) => {
    acc[k] = MODES[k].defaultPrompt;
    return acc;
  }, {});
}

export function defaultTemperatures() {
  return MODE_KEYS.reduce((acc, k) => {
    acc[k] = MODES[k].defaultTemperature;
    return acc;
  }, {});
}
