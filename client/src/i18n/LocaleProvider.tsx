import * as React from 'react';

import { getLocale, subscribe } from './index';

/**
 * Re-renders descendants when the active locale changes.
 */
export default class LocaleProvider extends React.Component<any, {}> {
  unsubscribe: () => void;

  componentDidMount() {
    this.unsubscribe = subscribe(() => this.forceUpdate());
  }

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  render() {
    return (
      <div className='locale-root' data-locale={getLocale()}>
        {this.props.children}
      </div>
    );
  }
}
