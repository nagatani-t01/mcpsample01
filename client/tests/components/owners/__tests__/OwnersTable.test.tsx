require('jest');
import * as React from 'react';
import { shallow } from 'enzyme';
import { Link } from 'react-router';

import OwnersTable from '../../../../src/components/owners/OwnersTable';

describe('OwnersTable', () => {
  it('uses Link instead of anchor for owner detail', () => {
    const owners = [{
      id: 1,
      firstName: '太郎',
      lastName: '山田',
      address: '千代田区',
      city: '東京',
      telephone: '03011112222',
      pets: []
    }];

    const wrapper = shallow(<OwnersTable owners={owners as any} />);
    const link = wrapper.find(Link);

    expect(wrapper.find('a').length).toBe(0);
    expect(link.length).toBe(1);
    expect(link.prop('to')).toBe('/owners/1');
  });
});
