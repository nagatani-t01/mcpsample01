import * as React from 'react';

import { url } from '../util';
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
    fetch(url('api/oops'))
      .then(response => response.json().then(body => ({ status: response.status, body })))
      .then(result => this.setState({
        error: {
          status: String(result.status),
          message: result.body.message,
          className: result.body.className,
          exMessage: result.body.exMessage
        }
      }))
      .catch(() => this.setState({ error: { message: t('error.fetchFailed') } }));
  }

  render() {
    const { error } = this.state;

    return <span>
      <img src='/images/pets.png' alt={t('welcome.petsAlt')} />

      <h2>{t('error.title')}</h2>
      { error ?
        <span>
          <p><b>{t('error.status')}:</b> {error.status}</p>
          <p><b>{t('error.message')}:</b> {error.exMessage || error.message}</p>
          {error.className ? <p><b>{t('error.type')}:</b> {error.className}</p> : null}
        </span>
        :
        <p><b>{t('error.unknown')}</b></p>
      }
    </span>;
  }
};
