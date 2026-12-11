import * as React from 'react';

import { IRouter, Link } from 'react-router';
import { url } from '../../util';
import { t } from '../../i18n';

import { IVet } from '../../types';

interface IVetsPageState {
  vets: IVet[];
}

export default class VetsPage extends React.Component<void, IVetsPageState> {
  constructor() {
    super();

    this.state = { vets: [] };
  }

  componentDidMount() {
    const requestUrl = url('api/vets');

    fetch(requestUrl)
      .then(response => response.json())
      .then(vets => { console.log('vets', vets); this.setState({ vets }); });
  }

  render() {
    const { vets } = this.state;

    if (!vets) {
      return <h2>{t('vets.title')}</h2>;
    }

    return (
      <span>
        <h2>{t('vets.title')}</h2>
        <table className='table table-striped'>
          <thead>
            <tr>
              <th>{t('vets.name')}</th>
              <th>{t('vets.specialties')}</th>
            </tr>
          </thead>
          <tbody>

            {vets.map(vet => (
              <tr key={vet.id}>
                <td>{vet.lastName} {vet.firstName}</td>
                <td>{vet.specialties.length > 0 ? vet.specialties.map(specialty => specialty.name).join('、') : t('vets.none')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </span>
    );
  }
}
