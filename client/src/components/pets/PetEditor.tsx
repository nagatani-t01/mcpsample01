import * as React from 'react';

import { IRouter, Link } from 'react-router';
import { url, submitForm } from '../../util';

import Input from '../form/Input';
import DateInput from '../form/DateInput';
import SelectInput from '../form/SelectInput';
import { NotEmpty } from '../form/Constraints';
import { hasFieldErrors } from '../form/formValidity';

import { IError, IOwner, IEditablePet, IRouterContext, ISelectOption, IFieldError } from '../../types';

interface IPetEditorProps {
  pet: IEditablePet;
  owner: IOwner;
  pettypes: ISelectOption[];
}

interface IPetEditorState {
  editablePet?: IEditablePet;
  error?: IError;
};

export default class PetEditor extends React.Component<IPetEditorProps, IPetEditorState> {

  context: IRouterContext;

  static contextTypes = {
    router: React.PropTypes.object.isRequired
  };

  constructor(props) {
    super(props);
    this.onInputChange = this.onInputChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);

    this.state = { editablePet: Object.assign({}, props.pet ) };
  }

  isSubmitEnabled(): boolean {
    const { editablePet, error } = this.state;
    if (!editablePet || hasFieldErrors(error)) {
      return false;
    }
    const hasName = NotEmpty.validate(editablePet.name);
    const hasBirthDate = !!editablePet.birthDate;
    const hasType = editablePet.typeId !== null && editablePet.typeId !== undefined && String(editablePet.typeId) !== '';
    return hasName && hasBirthDate && hasType;
  }

  onSubmit(event) {
    event.preventDefault();
    if (!this.isSubmitEnabled()) {
      return;
    }

    const { owner, pettypes } = this.props;
    const { editablePet } = this.state;

    const selectedType = pettypes.find(option => String(option.value) === String(editablePet.typeId));
    const request = {
      birthDate: editablePet.birthDate,
      name: editablePet.name,
      type: {
        id: Number(editablePet.typeId),
        name: selectedType ? selectedType.name : ''
      }
    };

    const url = editablePet.isNew ? '/api/owners/' + owner.id + '/pets' :  '/api/owners/' + owner.id + '/pets/' + editablePet.id;
    submitForm(editablePet.isNew ? 'POST' : 'PUT', url, request, (status, response) => {
      if (status === 200 || status === 201 || status === 204) {
        this.context.router.push({
          pathname: '/owners/' + owner.id
        });
      } else {
        console.log('ERROR?!...', response);
        this.setState({ error: response });
      }
    });
  }

  onInputChange(name: string, value: string, fieldError: IFieldError) {
    const { editablePet, error } = this.state;
    const modifiedPet = Object.assign({}, editablePet, { [name]: value });
    const newFieldErrors = error ? Object.assign({}, error.fieldErrors, {[name]: fieldError }) : {[name]: fieldError };

    this.setState({
      editablePet: modifiedPet,
      error: { fieldErrors: newFieldErrors }
    });
  }

  render() {
    const { owner, pettypes } = this.props;
    const { editablePet, error } = this.state;

    const formLabel = editablePet.isNew ? 'ペットの登録' : 'ペットの更新';
    const submitEnabled = this.isSubmitEnabled();

    return (
      <span>
        <h2>{formLabel}</h2>
        <form className='form-horizontal' method='POST' action={url('/api/owner')}>
          <div className='form-group has-feedback'>
            <div className='form-group'>
              <label className='col-sm-2 control-label'>飼い主</label>
              <div className='col-sm-10'>{owner.lastName} {owner.firstName}</div>
            </div>

            <Input object={editablePet} error={error} constraint={NotEmpty} label='名前' name='name' onChange={this.onInputChange} />
            <DateInput object={editablePet} error={error} label='生年月日' name='birthDate' onChange={this.onInputChange} />
            <SelectInput object={editablePet} error={error} label='種別' name='typeId' options={pettypes} onChange={this.onInputChange} />
          </div>
          <div className='form-group'>
            <div className='col-sm-offset-2 col-sm-10'>
              <button className='btn btn-default' type='submit' onClick={this.onSubmit} disabled={!submitEnabled}>{formLabel}</button>
            </div>
          </div>
        </form>
      </span>
    );
  }
}
