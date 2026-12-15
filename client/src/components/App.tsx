import * as React from 'react';
import Menu from './Menu';
import LocaleProvider from '../i18n/LocaleProvider';
import { t } from '../i18n';

export default ({location, children}) => (
  <LocaleProvider>
    <div>
      <Menu name={location.pathname} />
      <div className='container-fluid'>
        <div className='container xd-container'>

          {children}

          <div className='container'>
            <div className='row'>
              <div className='col-12 text-center'>
                <img src='/images/spring-pivotal-logo.png' alt={t('Pivotal 提供')} /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </LocaleProvider>
);
