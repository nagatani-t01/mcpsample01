import { getLocale, setLocale, t } from '../../src/i18n';

describe('i18n', () => {
  afterEach(() => {
    setLocale('ja');
  });

  it('defaults to Japanese messages', () => {
    setLocale('ja');
    expect(getLocale()).toBe('ja');
    expect(t('nav.home')).toBe('ホーム');
    expect(t('welcome.title')).toBe('ようこそ');
  });

  it('switches to English messages', () => {
    setLocale('en');
    expect(getLocale()).toBe('en');
    expect(t('nav.home')).toBe('Home');
    expect(t('welcome.title')).toBe('Welcome');
  });

  it('interpolates params', () => {
    setLocale('ja');
    expect(t('owner.found', { count: 3 })).toBe('3 件の飼い主が見つかりました');
    setLocale('en');
    expect(t('owner.found', { count: 3 })).toBe('3 Owners found');
  });
});
