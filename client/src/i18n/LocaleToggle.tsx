import * as React from 'react';

import { getLocale, setLocale, t } from './index';
import { Locale } from './locales';

/** Locale 切替 UI。変更は setLocale → LocaleProvider が配下を再マウント。 */
const LocaleToggle = () => {
  const locale = getLocale();
  const onChange = (event: React.FormEvent<HTMLSelectElement>) => {
    const next = (event.target as HTMLSelectElement).value as Locale;
    setLocale(next);
  };

  return (
    <li className='navbar-text' style={{ marginRight: 12 }}>
      <label htmlFor='locale-toggle' style={{ fontWeight: 'normal', marginRight: 6 }}>
        {t('言語')}
      </label>
      <select
        id='locale-toggle'
        value={locale}
        onChange={onChange}
        aria-label={t('言語')}
      >
        <option value='ja'>{t('日本語')}</option>
        <option value='en'>{t('English')}</option>
      </select>
    </li>
  );
};

export default LocaleToggle;
