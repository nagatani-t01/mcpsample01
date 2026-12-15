import { IPetType, ISelectOption } from '../../types';
import { fetchJson, errorMessageFromBody } from '../../util';

const toSelectOptions = (pettypes: IPetType[]): ISelectOption[] => pettypes.map(pettype => ({ value: pettype.id, name: pettype.name }));

const rejectUnlessOk = (result: { ok: boolean; status: number; body: any }, fallback: string) => {
  if (!result.ok) {
    return Promise.reject(new Error(errorMessageFromBody(result.body, result.status) || fallback));
  }
  return Promise.resolve(result.body);
};

export default (ownerId: string, petLoaderPromise: Promise<any>): Promise<any> => {
  return Promise.all(
    [fetchJson('/api/pettypes')
      .then(result => rejectUnlessOk(result, 'ペット種別の取得に失敗しました。'))
      .then(toSelectOptions),
    fetchJson('/api/owners/' + ownerId)
      .then(result => rejectUnlessOk(result, '飼い主情報の取得に失敗しました。')),
      petLoaderPromise,
    ]
  ).then(results => ({
    pettypes: results[0],
    owner: results[1],
    pet: Object.assign({}, results[2], {
      isNew: !(results[2] && results[2].id),
      typeId: results[2] && (results[2].typeId || (results[2].type && results[2].type.id))
    })
  }));
};
