import * as React from 'react';

import { IOwner, IPet, IPetType, IVisit, IError, IRouterContext, IFieldError } from '../../types';

import { url, submitForm } from '../../util';
import { NotEmpty } from '../form/Constraints';
import { hasFieldErrors } from '../form/formValidity';

import DateInput from '../form/DateInput';
import Input from '../form/Input';
import PetDetails from './PetDetails';


interface IVisitsPageProps {
  params: {
    ownerId: string,
    petId: string
  };
}

interface IVisitsPageState {
  visit?: IVisit;
  owner?: IOwner;
  error?: IError;
}

export default class VisitsPage extends React.Component<IVisitsPageProps, IVisitsPageState> {

  context: IRouterContext;

  static contextTypes = {
    router: React.PropTypes.object.isRequired
  };


  constructor(props) {
    super(props);

    this.onInputChange = this.onInputChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    const { params } = this.props;

    if (params && params.ownerId) {
      fetch(url(`/api/owners/${params.ownerId}`))
        .then(response => response.json())
        .then(owner => this.setState(
          {
            owner: owner,
            visit: { id: null, isNew: true, date: null, description: '' }
          })
        );
    }
  }

  isSubmitEnabled(): boolean {
    const { visit, error } = this.state || {} as IVisitsPageState;
    if (!visit || hasFieldErrors(error)) {
      return false;
    }
    return !!visit.date && NotEmpty.validate(visit.description);
  }

  onSubmit(event) {
    event.preventDefault();
    if (!this.isSubmitEnabled()) {
      return;
    }

    const petId = this.props.params.petId;
    const { owner, visit } = this.state;

    const request = {
      date: visit.date,
      description: visit.description
    };

    const url = '/api/owners/' + owner.id + '/pets/' + petId + '/visits';
    submitForm('POST', url, request, (status, response) => {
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
    const { visit, error } = this.state;
    const newFieldErrors = error ? Object.assign({}, error.fieldErrors, {[name]: fieldError }) : {[name]: fieldError };

    this.setState(
      {
        visit: Object.assign({}, visit, { [name]: value }),
        error: { fieldErrors: newFieldErrors }
      }
    );
  }

  render() {
    if (!this.state) {
      return <h2>読み込み中…</h2>;
    }

    const { owner, error, visit } = this.state;
    const petId = this.props.params.petId;

    const pet = owner.pets.find(candidate => candidate.id.toString() === petId);
    const submitEnabled = this.isSubmitEnabled();

    return (
      <div>
        <h2>来院の登録</h2>
        <b>ペット</b>
        <PetDetails owner={owner} pet={pet} />

        <form className='form-horizontal' method='POST' action={url('/api/owner')}>
          <div className='form-group has-feedback'>
            <DateInput object={visit} error={error} label='来院日' name='date' onChange={this.onInputChange} />
            <Input object={visit} error={error} constraint={NotEmpty} label='来院内容' name='description' onChange={this.onInputChange} />
          </div>
          <div className='form-group'>
            <div className='col-sm-offset-2 col-sm-10'>
              <button className='btn btn-default' type='submit' onClick={this.onSubmit} disabled={!submitEnabled}>来院を追加</button>
            </div>
          </div>
        </form>
      </div>
    );
  }
}
