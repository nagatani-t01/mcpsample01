require('jest');

import { hasFieldErrors } from '../../../../src/components/form/formValidity';

describe('formValidity', () => {
  describe('hasFieldErrors', () => {
    it('returns false when error is missing', () => {
      expect(hasFieldErrors(undefined)).toBe(false);
      expect(hasFieldErrors(null)).toBe(false);
    });

    it('returns false when all field errors are cleared', () => {
      expect(hasFieldErrors({ fieldErrors: { firstName: null } })).toBe(false);
    });

    it('returns true when at least one field error exists', () => {
      expect(hasFieldErrors({
        fieldErrors: {
          firstName: null,
          telephone: { field: 'telephone', message: '11桁以内の数字で入力してください' }
        }
      })).toBe(true);
    });
  });
});
