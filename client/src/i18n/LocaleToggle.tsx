import * as React from 'react';

import { getLocale, setLocale, t, Locale } from './index';

export default class LocaleToggle extends React.Component<{}, {}> {
  constructor(props) {
    super(props);
    this.onChange = this.onChange.bind(this);
  }

  onChange(event) {
    const next = event.target.value as Locale;
    setLocale(next === 'en' ? 'en' : 'ja');
  }

  render() {
    return (
      <li className='navbar-text' style={{ marginRight: 12 }}>
        <label htmlFor='locale-toggle' style={{ fontWeight: 'normal', marginRight: 6 }}>
          {t('言語')}
        </label>
        <select
          id='locale-toggle'
          value={getLocale()}
          onChange={this.onChange}
          aria-label={t('言語')}
        >
          <option value='ja'>日本語</option>
          <option value='en'>English</option>
        </select>
      </li>
    );
  }
}
