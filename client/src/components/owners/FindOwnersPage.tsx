import * as React from 'react';

import { Link } from 'react-router';
import { IOwner, IRouterContext } from '../../types';
import { fetchJson, errorMessageFromBody } from '../../util';
import { t } from '../../i18n';

import ApiErrorMessage from '../ApiErrorMessage';
import OwnersTable, { OwnerSortField } from './OwnersTable';


interface IFindOwnersPageProps {
  location: HistoryModule.Location;
}

interface IFindOwnersPageState {
  owners?: IOwner[];
  filter?: string;
  sort?: string;
  error?: string;
}

const getFilterFromLocation = (location) => {
  return location.query ? (location.query as any).lastName : null;
};

const getSortFromLocation = (location): string | undefined => {
  if (!location.query) {
    return undefined;
  }
  const sort = (location.query as any).sort;
  return typeof sort === 'string' && sort.length > 0 ? sort : undefined;
};

export default class FindOwnersPage extends React.Component<IFindOwnersPageProps, IFindOwnersPageState> {
  context: IRouterContext;

  static contextTypes = {
    router: React.PropTypes.object.isRequired
  };

  constructor(props) {
    super(props);
    this.onFilterChange = this.onFilterChange.bind(this);
    this.submitSearchForm = this.submitSearchForm.bind(this);
    this.onSort = this.onSort.bind(this);

    this.state = {
      filter: getFilterFromLocation(props.location),
      sort: getSortFromLocation(props.location)
    };
  }

  componentDidMount() {
    const { filter, sort } = this.state;
    if (typeof filter === 'string') {
      // only load data on mount (initialy) if filter is specified
      // i.e. lastName query param in uri was set
      this.fetchData(filter, sort);
    }
  }

  componentWillReceiveProps(nextProps: IFindOwnersPageProps) {
    const { location } = nextProps;

    // read the filter from uri
    const filter = getFilterFromLocation(location);
    const sort = getSortFromLocation(location);

    // set state
    this.setState({ filter, sort });

    // load data according to filter
    this.fetchData(filter, sort);
  }

  onFilterChange(event) {
    this.setState({
      filter: event.target.value as string
    });
  }

  onSort(field: OwnerSortField) {
    const { filter, sort } = this.state;
    const [activeField, activeDirection] = (sort || '').split(',');
    const nextDirection = activeField === field && activeDirection === 'asc' ? 'desc' : 'asc';
    const query: any = { lastName: filter || '' };
    query.sort = field + ',' + nextDirection;

    this.context.router.push({
      pathname: '/owners/list',
      query
    });
  }

  /**
   * Invoked when the submit button was pressed.
   * 
   * This method updates the URL with the entered lastName. The change of the URL
   * leads to new properties and thus results in rerending
   */
  submitSearchForm() {
    const { filter, sort } = this.state;
    const query: any = { lastName: filter || '' };
    if (sort) {
      query.sort = sort;
    }

    this.context.router.push({
      pathname: '/owners/list',
      query
    });
  }

  /** 
   * Actually loads data from the server
   */
  fetchData(filter: string, sort?: string) {
    const params: string[] = [];
    if (filter != null && filter !== undefined) {
      params.push('lastName=' + encodeURIComponent(filter));
    }
    if (sort) {
      params.push('sort=' + encodeURIComponent(sort));
    }
    const path = 'api/owners' + (params.length ? '?' + params.join('&') : '');

    fetchJson(path)
      .then(result => {
        if (!result.ok) {
          this.setState({
            owners: [],
            error: errorMessageFromBody(result.body, result.status)
          });
          return;
        }
        const owners = Array.isArray(result.body) ? result.body : [];
        this.setState({ owners, error: undefined });
      })
      .catch(() => this.setState({
        owners: [],
        error: t('飼い主一覧の取得に失敗しました。')
      }));
  }

  render() {
    const { filter, owners, sort, error } = this.state;

    return (
      <span>
        <section>
          <h2>{t('飼い主を探す')}</h2>
          <ApiErrorMessage message={error} />

          <form className='form-horizontal' action='javascript:void(0)'>
            <div className='form-group'>
              <div className='control-group' id='lastName'>
                <label className='col-sm-2 control-label'>{t('姓')}</label>
                <div className='col-sm-10'>
                  <input className='form-control' name='filter' value={filter || ''} onChange={this.onFilterChange} size={30} maxLength={80} />
                  { /* <span className='help-inline'><form:errors path='*'/></span> TODO */}
                </div>
              </div>
            </div>
            <div className='form-group'>
              <div className='col-sm-offset-2 col-sm-10'>
                <button type='button' onClick={this.submitSearchForm} className='btn btn-default'>{t('検索')}</button>
              </div>
            </div>
          </form>
        </section>
        <OwnersTable owners={owners} sort={sort} onSort={this.onSort} />
        <Link className='btn btn-default' to='/owners/new'>{t('飼い主を追加')}</Link>
      </span>
    );
  }
}
