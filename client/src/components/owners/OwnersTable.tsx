import * as React from 'react';
import { Link } from 'react-router';

import { IOwner } from '../../types';
import { t } from '../../i18n';

export type OwnerSortField = 'lastName' | 'address' | 'city';

interface IOwnersTableProps {
  owners: IOwner[];
  sort?: string;
  onSort?: (field: OwnerSortField) => void;
}

const parseSort = (sort?: string): { field?: string; direction?: 'asc' | 'desc' } => {
  if (!sort) {
    return {};
  }
  const [field, direction] = sort.split(',');
  if (direction !== 'asc' && direction !== 'desc') {
    return { field };
  }
  return { field, direction };
};

const sortIndicator = (active: boolean, direction?: 'asc' | 'desc') => {
  if (!active || !direction) {
    return null;
  }
  return <span className='owners-sort-indicator'> {direction === 'asc' ? '▲' : '▼'}</span>;
};

const renderRow = (owner: IOwner) => (
  <tr key={owner.id}>
    <td>
      <Link to={`/owners/${owner.id}`}>
        {owner.lastName} {owner.firstName}
      </Link>
    </td>
    <td className='hidden-sm hidden-xs'>{owner.address}</td>
    <td>{owner.city}</td>
    <td>{owner.telephone}</td>
    <td className='hidden-xs'>{owner.pets.map(pet => pet.name).join(', ')}</td>
    <td className='hidden-xs'>{owner.pets.map(pet => pet.type && pet.type.name).filter(Boolean).join(', ')}</td>
  </tr>
);

const renderOwners = (owners: IOwner[], sort: string | undefined, onSort: ((field: OwnerSortField) => void) | undefined) => {
  const { field: activeField, direction } = parseSort(sort);
  const header = (label: string, field: OwnerSortField, className?: string) => {
    const active = activeField === field;
    if (!onSort) {
      return <th className={className}>{label}</th>;
    }
    return (
      <th className={className}>
        <button
          type='button'
          className='btn btn-link owners-sort-btn'
          onClick={() => onSort(field)}
          style={{ padding: 0, verticalAlign: 'baseline' }}
        >
          {label}
          {sortIndicator(active, direction)}
        </button>
      </th>
    );
  };

  return (
    <section>
      <h2>{t('{count} 件の飼い主が見つかりました', { values: { count: owners.length } })}</h2>
      <table className='table table-striped'>
        <thead>
          <tr>
            {header(t('氏名'), 'lastName')}
            {header(t('住所'), 'address', 'hidden-sm hidden-xs')}
            {header(t('市区町村'), 'city')}
            <th>{t('電話番号')}</th>
            <th className='hidden-xs'>{t('ペット')}</th>
            <th className='hidden-xs'>{t('ペットの種類')}</th>
          </tr>
        </thead>
        <tbody>
          {owners.map(renderRow)}
        </tbody>
      </table>
    </section>
  );
};

export default ({ owners, sort, onSort }: IOwnersTableProps) => owners ? renderOwners(owners, sort, onSort) : null;
