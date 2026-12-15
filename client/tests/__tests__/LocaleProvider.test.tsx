/**
 * @jest-environment jsdom
 */
require('jest');

import * as React from 'react';
import { mount } from 'enzyme';

import LocaleProvider from '../../src/i18n/LocaleProvider';
import { getLocale, setLocale, t } from '../../src/i18n';

const Sample = () => <span className='sample'>{t('ようこそ')}</span>;

describe('LocaleProvider', () => {
  afterEach(() => {
    setLocale('ja');
  });

  it('remounts children so translated text updates without reload', () => {
    const wrapper = mount(
      <LocaleProvider>
        <Sample />
      </LocaleProvider>
    );

    expect(wrapper.find('.sample').text()).toBe('ようこそ');
    expect(wrapper.find('.locale-root').prop('data-locale')).toBe('ja');

    setLocale('en');
    wrapper.update();

    expect(getLocale()).toBe('en');
    expect(wrapper.find('.locale-root').prop('data-locale')).toBe('en');
    expect(wrapper.find('.sample').text()).toBe('Welcome');

    wrapper.unmount();
  });
});
