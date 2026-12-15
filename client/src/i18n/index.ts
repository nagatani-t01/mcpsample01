// MessageKey is type-only (erased at compile time). Do not value-reexport it —
// webpack would warn that './MessageKey' has no runtime exports.
// Import the type for `t()` from './MessageKey' when needed outside this module.
import { MessageKey } from './MessageKey';

export type Locale = 'ja' | 'en';

export interface ITranslateOptions {
  context?: string;
  values?: { [key: string]: string | number };
}

const STORAGE_KEY = 'petclinic.locale';

const enCatalog: { [key: string]: string } = require('./locales/en.json');

const catalogs: { [locale: string]: { [key: string]: string } } = {
  en: enCatalog,
  ja: {}
};

let currentLocale: Locale = 'ja';
const listeners: Array<() => void> = [];

const readStoredLocale = (): Locale => {
  try {
    if (typeof localStorage === 'undefined') {
      return 'ja';
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'en' ? 'en' : 'ja';
  } catch (e) {
    return 'ja';
  }
};

currentLocale = readStoredLocale();

const lookupKey = (japanese: string, context?: string): string => {
  return context ? japanese + '|' + context : japanese;
};

const applyValues = (template: string, values?: { [key: string]: string | number }): string => {
  if (!values) {
    return template;
  }
  return Object.keys(values).reduce((text, key) => {
    return text.split('{' + key + '}').join(String(values[key]));
  }, template);
};

export const getLocale = (): Locale => currentLocale;

export const setLocale = (locale: Locale): void => {
  if (locale !== 'ja' && locale !== 'en') {
    return;
  }
  currentLocale = locale;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, locale);
    }
  } catch (e) {
    // ignore storage failures (private mode, etc.)
  }
  listeners.slice().forEach(listener => listener());
};

export const subscribe = (listener: () => void): (() => void) => {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index >= 0) {
      listeners.splice(index, 1);
    }
  };
};

/**
 * Translate by Japanese source key.
 * Opaque ID keys are intentionally not supported as the source of truth.
 * `japanese` must be a key present in en.json (MessageKey) — missing keys are a TypeScript error.
 * Escape hatch for rare dynamic cases: `t(expr as MessageKey)`.
 */
export const t = (japanese: MessageKey, options?: ITranslateOptions): string => {
  const key = lookupKey(japanese, options && options.context);
  const catalog = catalogs[currentLocale] || {};
  const translated = currentLocale === 'ja'
    ? (catalog[key] != null ? catalog[key] : japanese)
    : (catalog[key] != null ? catalog[key] : (catalog[japanese] != null ? catalog[japanese] : japanese));
  return applyValues(translated, options && options.values);
};

export const getEnCatalog = (): { [key: string]: string } => enCatalog;
