require('jest');
import * as React from 'react';
import { shallow } from 'enzyme';
import { Link } from 'react-router';

import OwnersTable from '../../../../src/components/owners/OwnersTable';

describe('OwnersTable', () => {
  const owners = [{
    id: 1,
    firstName: '太郎',
    lastName: '山田',
    address: '千代田区',
    city: '東京',
    telephone: '03011112222',
    pets: []
  }];

  it('uses Link instead of anchor for owner detail', () => {
    const wrapper = shallow(<OwnersTable owners={owners as any} />);
    const link = wrapper.find(Link);

    expect(wrapper.find('a').length).toBe(0);
    expect(link.length).toBe(1);
    expect(link.prop('to')).toBe('/owners/1');
  });

  it('calls onSort with lastName when 氏名 header is clicked', () => {
    const onSort = jest.fn();
    const wrapper = shallow(
      <OwnersTable owners={owners as any} sort='city,asc' onSort={onSort} />
    );

    const nameButton = wrapper.find('button.owners-sort-btn').at(0);
    expect(nameButton.text()).toContain('氏名');
    nameButton.simulate('click');
    expect(onSort).toHaveBeenCalledWith('lastName');
  });

  it('shows descending indicator for active sort column', () => {
    const wrapper = shallow(
      <OwnersTable owners={owners as any} sort='city,desc' onSort={jest.fn()} />
    );

    const cityButton = wrapper.find('button.owners-sort-btn').at(2);
    expect(cityButton.text()).toContain('市区町村');
    expect(cityButton.text()).toContain('▼');
  });
});
