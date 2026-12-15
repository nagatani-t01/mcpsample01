import * as React from 'react';

import { t } from '../i18n';

export default () => (
  <span>
    <h2>{t('ようこそ')}</h2>
    <div className='row'>
      <div className='col-md-12'>
        <img className='img-responsive' src='/images/pets.png' alt={t('ペット')} />
      </div>
    </div>
  </span>
);
