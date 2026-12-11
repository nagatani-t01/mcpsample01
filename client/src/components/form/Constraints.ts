import { IConstraint } from '../../types';
import { t } from '../../i18n';

export const NotEmpty: IConstraint = {
  get message() {
    return t('validation.notEmpty');
  },
  validate: (value) => {
    return !!value && value.length > 0;
  }
};

export const Digits = (digits: number): IConstraint => {
  const reg = new RegExp('^\\d{1,' + digits + '}$');
  return {
    get message() {
      return t('validation.digits', { digits });
    },
    validate: (value) => {
      return !!value && value.match(reg) !== null;
    }
  };
};
