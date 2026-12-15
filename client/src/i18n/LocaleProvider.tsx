import * as React from 'react';

import { getLocale, subscribe } from './index';

/**
 * Locale 変更を購読し、配下ツリーを key で再マウントして
 * t() を呼ぶ画面文言をすぐ切り替える。
 * （forceUpdate だけでは親から渡された children が再描画されない）
 */
export default class LocaleProvider extends React.Component<{ children?: React.ReactNode }, {}> {

  private unsubscribe: (() => void) | null = null;

  componentDidMount() {
    this.unsubscribe = subscribe(() => this.forceUpdate());
  }

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  render() {
    const locale = getLocale();
    return (
      <div className='locale-root' data-locale={locale} key={locale}>
        {this.props.children}
      </div>
    );
  }
}
