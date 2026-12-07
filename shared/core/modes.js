/**
 * Processing modes: metadata, default prompts, and temperatures.
 * Platform-agnostic and localized via i18n.js.
 */

import { t } from "./i18n.js";

export const MODES = {
  extract_document_text: {
    order: 1,
    defaultTemperature: 0.1
  },
  extract_image_text: {
    order: 2,
    defaultTemperature: 0.1
  },
  describe_image: {
    order: 3,
    defaultTemperature: 0.6
  }
};

export const MODE_KEYS = Object.keys(MODES).sort(
  (a, b) => MODES[a].order - MODES[b].order
);

export function getModeLabel(key, lang = "en") {
  return t(lang, `mode_${key}_label`);
}

export function getModeHint(key, lang = "en") {
  return t(lang, `mode_${key}_hint`);
}

export function getModeDefaultPrompt(key, lang = "en") {
  return t(lang, `mode_${key}_prompt`);
}

export function defaultPrompts(lang = "en") {
  return MODE_KEYS.reduce((acc, k) => {
    acc[k] = getModeDefaultPrompt(k, lang);
    return acc;
  }, {});
}

export function defaultTemperatures() {
  return MODE_KEYS.reduce((acc, k) => {
    acc[k] = MODES[k].defaultTemperature;
    return acc;
  }, {});
}
