import * as React from 'react';

import { IRouter, Link } from 'react-router';
import { url, submitForm } from '../../util';
import { t } from '../../i18n';

import Input from '../form/Input';

import { Digits, NotEmpty } from '../form/Constraints';
import { hasFieldErrors } from '../form/formValidity';

import { IInputChangeHandler, IFieldError, IError, IOwner, IRouterContext } from '../../types';

interface IOwnerEditorProps {
  initialOwner?: IOwner;
}

interface IOwnerEditorState {
  owner?: IOwner;
  error?: IError;
};

export default class OwnerEditor extends React.Component<IOwnerEditorProps, IOwnerEditorState> {

  context: IRouterContext;

  static contextTypes = {
    router: React.PropTypes.object.isRequired
  };

  constructor(props) {
    super(props);
    this.onInputChange = this.onInputChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);

    this.state = {
      owner: Object.assign({}, props.initialOwner)
    };
  }

  isSubmitEnabled(): boolean {
    const { owner, error } = this.state;
    if (!owner || hasFieldErrors(error)) {
      return false;
    }
    return NotEmpty.validate(owner.firstName)
      && NotEmpty.validate(owner.lastName)
      && NotEmpty.validate(owner.address)
      && NotEmpty.validate(owner.city)
      && Digits(11).validate(owner.telephone);
  }

  onSubmit(event) {
    event.preventDefault();
    if (!this.isSubmitEnabled()) {
      return;
    }

    const { owner } = this.state;

    const url = owner.isNew ? '/api/owners' : '/api/owners/' + owner.id;
    submitForm(owner.isNew ? 'POST' : 'PUT', url, owner, (status, response) => {
      if (status === 200 || status === 201 || status === 204) {
        const savedId = response && response.id ? response.id : owner.id;
        this.context.router.push({
          pathname: '/owners/' + savedId
        });
      } else {
        console.log('ERROR?!...', response);
        this.setState({ error: response });
      }
    });
  }

  onInputChange(name: string, value: string, fieldError: IFieldError) {
    const { owner, error } = this.state;
    const modifiedOwner = Object.assign({}, owner, { [name]: value });
    const newFieldErrors = error ? Object.assign({}, error.fieldErrors, {[name]: fieldError }) : {[name]: fieldError };
    this.setState({
      owner: modifiedOwner,
      error: { fieldErrors: newFieldErrors }
    });
  }

  render() {
    const { owner, error } = this.state;
    const submitEnabled = this.isSubmitEnabled();
    return (
      <span>
        <h2>{owner.isNew ? t('飼い主の新規登録') : t('飼い主の編集')}</h2>
        <form className='form-horizontal' method='POST' action={url('/api/owner')}>
          <div className='form-group has-feedback'>
            <Input object={owner} error={error} constraint={NotEmpty} label={t('名')} name='firstName' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={NotEmpty} label={t('姓')} name='lastName' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={NotEmpty} label={t('住所')} name='address' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={NotEmpty} label={t('市区町村')} name='city' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={Digits(11)} label={t('電話番号')} name='telephone' onChange={this.onInputChange} />
          </div>
          <div className='form-group'>
            <div className='col-sm-offset-2 col-sm-10'>
              <button className='btn btn-default' type='submit' onClick={this.onSubmit} disabled={!submitEnabled}>{owner.isNew ? t('登録') : t('更新')}</button>
            </div>
          </div>
        </form>
      </span>
    );
  }
}
