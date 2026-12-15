import * as React from 'react';
import OwnerEditor from './OwnerEditor';

import { IOwner } from '../../types';
import { fetchJson, errorMessageFromBody } from '../../util';
import { t } from '../../i18n';
import ApiErrorMessage from '../ApiErrorMessage';

interface IEditOwnerPageProps {
  params?: { ownerId?: string };
}

interface IEditOwnerPageState {
  owner?: IOwner;
  error?: string;
}

export default class EditOwnerPage extends React.Component<IEditOwnerPageProps, IEditOwnerPageState> {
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
          <h2>{t('飼い主の編集')}</h2>
          <ApiErrorMessage message={error} />
        </span>
      );
    }
    if (owner) {
      return <OwnerEditor initialOwner={owner} />;
    }
    return null;
  }
}
