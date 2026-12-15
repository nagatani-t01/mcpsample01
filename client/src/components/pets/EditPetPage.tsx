import * as React from 'react';

import { IOwner, IEditablePet, ISelectOption } from '../../types';

import { fetchJson, errorMessageFromBody } from '../../util';

import ApiErrorMessage from '../ApiErrorMessage';
import LoadingPanel from './LoadingPanel';
import PetEditor from './PetEditor';

import createPetEditorModel from './createPetEditorModel';

interface IEditPetPageProps {
  params: {
    ownerId: string,
    petId: string
  };
}

interface IEditPetPageState {
  pet?: IEditablePet;
  owner?: IOwner;
  pettypes?: ISelectOption[];
  error?: string;
};

export default class EditPetPage extends React.Component<IEditPetPageProps, IEditPetPageState> {

  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {
    const { params } = this.props;

    const loadPetPromise = fetchJson(`/api/owners/${params.ownerId}/pets/${params.petId}`)
      .then(result => {
        if (!result.ok) {
          return Promise.reject(new Error(errorMessageFromBody(result.body, result.status)));
        }
        return result.body;
      });

    createPetEditorModel(this.props.params.ownerId, loadPetPromise)
      .then(model => this.setState(Object.assign({}, model, { error: undefined })))
      .catch(err => this.setState({
        error: (err && err.message) ? err.message : 'ペット情報の取得に失敗しました。'
      }));
  }

  render() {
    const { error } = this.state || {} as IEditPetPageState;
    if (error) {
      return (
        <span>
          <h2>ペットの編集</h2>
          <ApiErrorMessage message={error} />
        </span>
      );
    }

    if (!this.state || !this.state.pet) {
      return <LoadingPanel />;
    }

    return <PetEditor {...this.state} />;
  }
}
