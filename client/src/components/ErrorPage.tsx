import * as React from 'react';

import { fetchJson, errorMessageFromBody } from '../util';
import { t } from '../i18n';

interface IShownError {
  status?: string;
  message?: string;
  className?: string;
  exMessage?: string;
}

interface IErrorPageState {
  error?: IShownError;
}

export default class ErrorPage extends React.Component<void, IErrorPageState> {
  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {
    fetchJson('api/oops')
      .then(result => this.setState({
        error: {
          status: String(result.status),
          message: result.body.message,
          className: result.body.className,
          exMessage: result.body.exMessage || errorMessageFromBody(result.body, result.status)
        }
      }))
      .catch(() => this.setState({ error: { message: t('エラー情報の取得に失敗しました。') } }));
  }

  render() {
    const { error } = this.state;

    return <span>
      <img src='/images/pets.png' alt={t('ペット')} />

      <h2>{t('エラーが発生しました')}</h2>
      { error ?
        <span>
          <p><b>{t('ステータス:')}</b> {error.status}</p>
          <p><b>{t('メッセージ:')}</b> {error.exMessage || error.message}</p>
          {error.className ? <p><b>{t('種別:')}</b> {error.className}</p> : null}
        </span>
        :
        <p><b>{t('不明なエラー')}</b></p>
      }
    </span>;
  }
};
