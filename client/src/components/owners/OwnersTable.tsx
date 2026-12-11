import * as React from 'react';

import { IOwner } from '../../types';
import { t } from '../../i18n';

const renderRow = (owner: IOwner) => (
  <tr key={owner.id}>
    <td>
      <a href={`/owners/${owner.id}`}>
        {owner.lastName} {owner.firstName}
      </a>
    </td>
    <td className='hidden-sm hidden-xs'>{owner.address}</td>
    <td>{owner.city}</td>
    <td>{owner.telephone}</td>
    <td className='hidden-xs'>{owner.pets.map(pet => pet.name).join(', ')}</td>
    <td className='hidden-xs'>{owner.pets.map(pet => pet.type && pet.type.name).filter(Boolean).join(', ')}</td>
  </tr>
);

const renderOwners = (owners: IOwner[]) => (
  <section>
    <h2>{t('owner.found', { count: owners.length })}</h2>
    <table className='table table-striped'>
      <thead>
        <tr>
          <th>{t('table.name')}</th>
          <th className='hidden-sm hidden-xs'>{t('table.address')}</th>
          <th>{t('table.city')}</th>
          <th>{t('table.telephone')}</th>
          <th className='hidden-xs'>{t('table.pets')}</th>
          <th className='hidden-xs'>{t('table.petTypes')}</th>
        </tr>
      </thead>
      <tbody>
        {owners.map(renderRow)}
      </tbody>
    </table>
  </section>
);

export default ({ owners }: { owners: IOwner[] }) => owners ? renderOwners(owners) : null;
