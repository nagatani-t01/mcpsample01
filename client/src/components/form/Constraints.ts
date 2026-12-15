import { IConstraint } from '../../types';
import { t } from '../../i18n';

export const NotEmpty: IConstraint = {
  get message() {
    return t('1文字以上入力してください');
  },
  validate: (value) => {
    return !!value && value.length > 0;
  }
};

export const Digits = (digits: number): IConstraint => {
  const reg = new RegExp('^\\d{1,' + digits + '}$');
  return {
    get message() {
      return t('{digits}桁以内の数字で入力してください', { values: { digits: digits } });
    },
    validate: (value) => {
      return !!value && value.match(reg) !== null;
    }
  };
};
