import * as React from 'react';

import { fetchJson, errorMessageFromBody } from '../../util';
import { t } from '../../i18n';

import ApiErrorMessage from '../ApiErrorMessage';
import { IVet } from '../../types';

interface IVetsPageState {
  vets: IVet[];
  error?: string;
}

export default class VetsPage extends React.Component<void, IVetsPageState> {
  constructor() {
    super();

    this.state = { vets: [] };
  }

  componentDidMount() {
    fetchJson('api/vets')
      .then(result => {
        if (!result.ok) {
          this.setState({
            vets: [],
            error: errorMessageFromBody(result.body, result.status)
          });
          return;
        }
        console.log('vets', result.body);
        this.setState({ vets: result.body, error: undefined });
      })
      .catch(() => this.setState({
        vets: [],
        error: t('獣医師一覧の取得に失敗しました。')
      }));
  }

  render() {
    const { vets, error } = this.state;

    if (!vets) {
      return <h2>{t('獣医師')}</h2>;
    }

    return (
      <span>
        <h2>{t('獣医師')}</h2>
        <ApiErrorMessage message={error} />
        <table className='table table-striped'>
          <thead>
            <tr>
              <th>{t('氏名')}</th>
              <th>{t('専門')}</th>
            </tr>
          </thead>
          <tbody>

            {vets.map(vet => (
              <tr key={vet.id}>
                <td>{vet.lastName} {vet.firstName}</td>
                <td>{vet.specialties.length > 0 ? vet.specialties.map(specialty => specialty.name).join('、') : t('なし')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </span>
    );
  }
}
