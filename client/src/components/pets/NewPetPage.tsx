import * as React from 'react';

import { IOwner, IEditablePet, ISelectOption } from '../../types';

import ApiErrorMessage from '../ApiErrorMessage';
import LoadingPanel from './LoadingPanel';
import PetEditor from './PetEditor';

import createPetEditorModel from './createPetEditorModel';

interface INewPetPageProps {
  params: { ownerId: string };
}

interface INewPetPageState {
  pet?: IEditablePet;
  owner?: IOwner;
  pettypes?: ISelectOption[];
  error?: string;
};

const NEW_PET: IEditablePet = {
  id: null,
  isNew: true,
  name: '',
  birthDate: null,
  typeId: null
};

export default class NewPetPage extends React.Component<INewPetPageProps, INewPetPageState> {

  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {
    createPetEditorModel(this.props.params.ownerId, Promise.resolve(NEW_PET))
      .then(model => this.setState(Object.assign({}, model, { error: undefined })))
      .catch(err => this.setState({
        error: (err && err.message) ? err.message : 'ペット登録画面の読み込みに失敗しました。'
      }));
  }

  render() {
    const { error } = this.state || {} as INewPetPageState;
    if (error) {
      return (
        <span>
          <h2>ペットの登録</h2>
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
