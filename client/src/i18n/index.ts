import { Locale, MessageKey, messages } from './messages';

const STORAGE_KEY = 'petclinic.locale';

let currentLocale: Locale = 'ja';

function readStoredLocale(): Locale {
  try {
    if (typeof localStorage === 'undefined') {
      return 'ja';
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'ja' || stored === 'en') {
      return stored;
    }
  } catch (e) {
    // ignore
  }
  return 'ja';
}

currentLocale = readStoredLocale();

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, locale);
    }
  } catch (e) {
    // ignore
  }
}

export function t(key: MessageKey, params?: { [name: string]: string | number }): string {
  const catalog = messages[currentLocale] || messages.ja;
  let text = catalog[key] || messages.ja[key] || key;
  if (params) {
    Object.keys(params).forEach((name) => {
      text = text.replace(new RegExp('\\{' + name + '\\}', 'g'), String(params[name]));
    });
  }
  return text;
}

export { Locale, MessageKey };
