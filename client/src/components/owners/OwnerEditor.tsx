import * as React from 'react';

import { IRouter, Link } from 'react-router';
import { url, submitForm } from '../../util';

import Input from '../form/Input';

import { Digits, NotEmpty } from '../form/Constraints';
import { t } from '../../i18n';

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

  onSubmit(event) {
    event.preventDefault();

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
    return (
      <span>
        <h2>{owner.isNew ? t('owner.new') : t('owner.edit')}</h2>
        <form className='form-horizontal' method='POST' action={url('/api/owner')}>
          <div className='form-group has-feedback'>
            <Input object={owner} error={error} constraint={NotEmpty} label={t('owner.firstName')} name='firstName' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={NotEmpty} label={t('owner.lastName')} name='lastName' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={NotEmpty} label={t('owner.address')} name='address' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={NotEmpty} label={t('owner.city')} name='city' onChange={this.onInputChange} />
            <Input object={owner} error={error} constraint={Digits(11)} label={t('owner.telephone')} name='telephone' onChange={this.onInputChange} />
          </div>
          <div className='form-group'>
            <div className='col-sm-offset-2 col-sm-10'>
              <button className='btn btn-default' type='submit' onClick={this.onSubmit}>{owner.isNew ? t('owner.register') : t('owner.update')}</button>
            </div>
          </div>
        </form>
      </span>
    );
  }
}
