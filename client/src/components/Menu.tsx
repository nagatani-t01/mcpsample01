import * as React from 'react';
import { Link } from 'react-router';

const MenuItem = ({ active, url, title, children }: { active: boolean, url: string, title: string, children?: any }) => (
  <li className={active ? 'active' : ''}>
    <Link to={url} title={title}>{children}</Link>
  </li>
);

export default ({ name }: { name: string }) => (
  <nav className='navbar navbar-default' role='navigation'>
    <div className='container'>
      <div className='navbar-header'>
        <Link className='navbar-brand' to='/'><span></span></Link>
        <button type='button' className='navbar-toggle' data-toggle='collapse' data-target='#main-navbar'>
          <span className='icon-bar'></span>
          <span className='icon-bar'></span>
          <span className='icon-bar'></span>
        </button>
      </div>
      <div className='navbar-collapse collapse' id='main-navbar'>
        <ul className='nav navbar-nav navbar-right'>
          <MenuItem active={name === '/'} url='/' title='ホーム'>
            <span className='glyphicon glyphicon-home' aria-hidden='true'></span>&nbsp;
            <span>ホーム</span>
          </MenuItem>

          <MenuItem active={name.startsWith('/owners')} url='/owners/list' title='飼い主を探す'>
            <span className='glyphicon glyphicon-search' aria-hidden='true'></span>&nbsp;
            <span>飼い主</span>
          </MenuItem>

          <MenuItem active={name === '/vets'} url='/vets' title='獣医師一覧'>
            <span className='glyphicon glyphicon-th-list' aria-hidden='true'></span>&nbsp;
            <span>獣医師</span>
          </MenuItem>

          <MenuItem active={name === '/error'} url='/error'
            title='エラー画面の確認'>
            <span className='glyphicon glyphicon-warning-sign' aria-hidden='true'></span>&nbsp;
            <span>エラー</span>
          </MenuItem>
        </ul>
      </div>
    </div>
  </nav>
);
