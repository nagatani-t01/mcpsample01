import { IError } from '../../types';

/** true if any field currently has a client/server field error object */
export const hasFieldErrors = (error?: IError): boolean => {
  if (!error || !error.fieldErrors) {
    return false;
  }
  return Object.keys(error.fieldErrors).some(key => !!error.fieldErrors[key]);
};
