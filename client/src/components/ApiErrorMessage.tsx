import * as React from 'react';

/** Minimal shared error display (no UI redesign). */
export default ({ message }: { message?: string }) => {
  if (!message) {
    return null;
  }
  return <div className='alert alert-danger' role='alert'>{message}</div>;
};
