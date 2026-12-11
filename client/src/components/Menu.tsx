import * as React from 'react';

import { getLocale, setLocale, t, Locale } from '../i18n';

const MenuItem = ({ active, url, title, children }: { active: boolean, url: string, title: string, children?: any }) => (
  <li className={active ? 'active' : ''}>
    <a href={url} title={title}>{children}</a>
  </li>
);

interface IMenuProps {
  name: string;
}

interface IMenuState {
  locale: Locale;
}

export default class Menu extends React.Component<IMenuProps, IMenuState> {
  constructor(props) {
    super(props);
    this.onLocaleChange = this.onLocaleChange.bind(this);
    this.state = { locale: getLocale() };
  }

  onLocaleChange(event) {
    const locale = event.target.value as Locale;
    setLocale(locale);
    this.setState({ locale });
    // Force a full remount of routed pages so labels refresh.
    window.location.reload();
  }

  render() {
    const { name } = this.props;
    const { locale } = this.state;

    return (
      <nav className='navbar navbar-default' role='navigation'>
        <div className='container'>
          <div className='navbar-header'>
            <a className='navbar-brand' href='/'><span></span></a>
            <button type='button' className='navbar-toggle' data-toggle='collapse' data-target='#main-navbar'>
              <span className='icon-bar'></span>
              <span className='icon-bar'></span>
              <span className='icon-bar'></span>
            </button>
          </div>
          <div className='navbar-collapse collapse' id='main-navbar'>
            <ul className='nav navbar-nav navbar-right'>
              <MenuItem active={name === '/'} url='/' title={t('nav.home')}>
                <span className='glyphicon glyphicon-home' aria-hidden='true'></span>&nbsp;
                <span>{t('nav.home')}</span>
              </MenuItem>

              <MenuItem active={name.startsWith('/owners')} url='/owners/list' title={t('nav.ownersFind')}>
                <span className='glyphicon glyphicon-search' aria-hidden='true'></span>&nbsp;
                <span>{t('nav.owners')}</span>
              </MenuItem>

              <MenuItem active={name === '/vets'} url='/vets' title={t('nav.vetsList')}>
                <span className='glyphicon glyphicon-th-list' aria-hidden='true'></span>&nbsp;
                <span>{t('nav.vets')}</span>
              </MenuItem>

              <MenuItem active={name === '/error'} url='/error'
                title={t('nav.errorTitle')}>
                <span className='glyphicon glyphicon-warning-sign' aria-hidden='true'></span>&nbsp;
                <span>{t('nav.error')}</span>
              </MenuItem>

              <li>
                <select
                  className='form-control'
                  style={{ marginTop: '8px', width: 'auto' }}
                  value={locale}
                  onChange={this.onLocaleChange}
                  aria-label='Language'
                >
                  <option value='ja'>日本語</option>
                  <option value='en'>English</option>
                </select>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    );
  }
}
