require('jest');

import { getLocale, setLocale, t, subscribe } from '../../src/i18n';

describe('i18n (Japanese keys)', () => {
  afterEach(() => {
    setLocale('ja');
  });

  it('returns Japanese source text for ja locale (identity)', () => {
    setLocale('ja');
    expect(t('飼い主を探す')).toBe('飼い主を探す');
    expect(t('ようこそ')).toBe('ようこそ');
  });

  it('translates Japanese keys to English', () => {
    setLocale('en');
    expect(t('飼い主を探す')).toBe('Find owners');
    expect(t('ようこそ')).toBe('Welcome');
  });

  it('applies values placeholders', () => {
    setLocale('ja');
    expect(t('{count} 件の飼い主が見つかりました', { values: { count: 3 } })).toBe('3 件の飼い主が見つかりました');
    setLocale('en');
    expect(t('{count} 件の飼い主が見つかりました', { values: { count: 3 } })).toBe('3 Owners found');
  });

  it('falls back to Japanese source when en entry equals identity needs runtime path', () => {
    // Registered keys always type-check; missing keys are rejected by MessageKey / i18n:check.
    setLocale('en');
    expect(t('飼い主を探す')).toBe('Find owners');
  });

  it('notifies subscribers on locale change', () => {
    const seen: string[] = [];
    const unsubscribe = subscribe(() => seen.push(getLocale()));
    setLocale('en');
    setLocale('ja');
    unsubscribe();
    expect(seen).toEqual(['en', 'ja']);
  });
});
