import * as React from 'react';
import { Link } from 'react-router';

import { t } from '../i18n';
import LocaleToggle from '../i18n/LocaleToggle';

const MenuItem = ({ active, url, title, children }: { active: boolean, url: string, title: string, children?: any }) => (
  <li className={active ? 'active' : ''}>
    <Link to={url} title={title}>{children}</Link>
  </li>
);

export default ({ name }: { name: string }) => (
  <nav className='navbar navbar-default' role='navigation'>
    <div className='container'>
      <div className='navbar-header'>
        <Link className='navbar-brand' to='/'><span></span></Link>
        <button type='button' className='navbar-toggle' data-toggle='collapse' data-target='#main-navbar'>
          <span className='icon-bar'></span>
          <span className='icon-bar'></span>
          <span className='icon-bar'></span>
        </button>
      </div>
      <div className='navbar-collapse collapse' id='main-navbar'>
        <ul className='nav navbar-nav navbar-right'>
          <LocaleToggle />
          <MenuItem active={name === '/'} url='/' title={t('ホーム')}>
            <span className='glyphicon glyphicon-home' aria-hidden='true'></span>&nbsp;
            <span>{t('ホーム')}</span>
          </MenuItem>

          <MenuItem active={name.startsWith('/owners')} url='/owners/list' title={t('飼い主を探す')}>
            <span className='glyphicon glyphicon-search' aria-hidden='true'></span>&nbsp;
            <span>{t('飼い主')}</span>
          </MenuItem>

          <MenuItem active={name === '/vets'} url='/vets' title={t('獣医師一覧')}>
            <span className='glyphicon glyphicon-th-list' aria-hidden='true'></span>&nbsp;
            <span>{t('獣医師')}</span>
          </MenuItem>

          <MenuItem active={name === '/error'} url='/error'
            title={t('エラー画面の確認')}>
            <span className='glyphicon glyphicon-warning-sign' aria-hidden='true'></span>&nbsp;
            <span>{t('エラー')}</span>
          </MenuItem>
        </ul>
      </div>
    </div>
  </nav>
);
