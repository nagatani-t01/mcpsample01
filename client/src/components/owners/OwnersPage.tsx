import * as React from 'react';

import { IOwner } from '../../types';
import { fetchJson, errorMessageFromBody } from '../../util';
import { t } from '../../i18n';

import ApiErrorMessage from '../ApiErrorMessage';
import OwnerInformation from './OwnerInformation';
import PetsTable from './PetsTable';

interface IOwnersPageProps {
  params?: { ownerId?: string };
}

interface IOwnerPageState {
  owner?: IOwner;
  error?: string;
}

export default class OwnersPage extends React.Component<IOwnersPageProps, IOwnerPageState> {

  constructor() {
    super();

    this.state = {};
  }

  componentDidMount() {
    const { params } = this.props;

    if (params && params.ownerId) {
      fetchJson(`/api/owners/${params.ownerId}`)
        .then(result => {
          if (!result.ok) {
            this.setState({ error: errorMessageFromBody(result.body, result.status) });
            return;
          }
          this.setState({ owner: result.body, error: undefined });
        })
        .catch(() => this.setState({ error: t('飼い主情報の取得に失敗しました。') }));
    }
  }

  render() {
    const { owner, error } = this.state;

    if (error) {
      return (
        <span>
          <h2>{t('飼い主情報')}</h2>
          <ApiErrorMessage message={error} />
        </span>
      );
    }

    if (!owner) {
      return <h2>{t('飼い主情報を読み込み中…')}</h2>;
    }

    return (
      <span>
        <OwnerInformation owner={owner} />
        <PetsTable owner={owner} />
      </span>
    );
  }
}
