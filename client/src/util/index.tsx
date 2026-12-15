import { IHttpMethod } from '../types';

declare var __API_SERVER_URL__;
const BACKEND_URL = (typeof __API_SERVER_URL__ === 'undefined' ? 'http://localhost:9966/petclinic' : __API_SERVER_URL__);

export const url = (path: string): string => {
  const base = BACKEND_URL.replace(/\/+$/, '');
  const relative = path.replace(/^\/+/, '');
  return `${base}/${relative}`;
};

const fieldErrorsFromHeader = (response: Response) => {
  if (!response.headers || !response.headers.get) {
    return null;
  }
  const header = response.headers.get('errors');
  if (!header) {
    return null;
  }
  try {
    const parsed = JSON.parse(header);
    if (!Array.isArray(parsed)) {
      return null;
    }
    const fieldErrors = {};
    parsed.forEach(item => {
      if (item && item.fieldName) {
        fieldErrors[item.fieldName] = { field: item.fieldName, message: item.errorMessage };
      }
    });
    return { fieldErrors };
  } catch (e) {
    return null;
  }
};

export interface IFetchJsonResult {
  status: number;
  ok: boolean;
  body: any;
}

/** Extract a human-readable message from an API error body. */
export const errorMessageFromBody = (body: any, status?: number): string => {
  if (body == null) {
    return status ? 'リクエストに失敗しました (HTTP ' + status + ')' : 'リクエストに失敗しました。';
  }
  if (typeof body === 'string') {
    return body;
  }
  if (body.exMessage) {
    return body.exMessage;
  }
  if (body.message) {
    return body.message;
  }
  return status ? 'リクエストに失敗しました (HTTP ' + status + ')' : 'リクエストに失敗しました。';
};

/**
 * GET/任意メソッド向けの最小ヘルパ。非 JSON でも落ちず、ok / status / body を返す。
 * fetch 全面集約は T-007 の範囲。
 */
export const fetchJson = (path: string, init?: RequestInit): Promise<IFetchJsonResult> => {
  const requestUrl = url(path);
  return fetch(requestUrl, init)
    .then(response => response.text().then(text => {
      let body: any = {};
      if (text) {
        try {
          body = JSON.parse(text);
        } catch (e) {
          body = { message: text };
        }
      }
      if (!response.ok && !body.message && !body.exMessage) {
        body = Object.assign({}, body, {
          message: 'リクエストに失敗しました (HTTP ' + response.status + ')'
        });
      }
      return { status: response.status, ok: response.ok, body };
    }));
};

/**
 * path: relative PATH without host and port (i.e. '/api/123')
 * data: object that will be passed as request body
 * onSuccess: callback handler if request succeeded. Succeeded means it could technically be handled (i.e. valid json is returned)
 * regardless of the HTTP status code.
 */
export const submitForm = (method: IHttpMethod, path: string, data: any, onSuccess: (status: number, response: any) => void) => {
  const requestUrl = url(path);

  const fetchParams = {
    method: method,
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  };

  console.log('Submitting to ' + method + ' ' + requestUrl);
  return fetch(requestUrl, fetchParams)
    .then(response => {
      if (response.status === 204) {
        onSuccess(response.status, fieldErrorsFromHeader(response) || {});
        return;
      }
      return response.text().then(text => {
        let body = {};
        if (text) {
          try {
            body = JSON.parse(text);
          } catch (e) {
            body = { message: text };
          }
        }
        onSuccess(response.status, fieldErrorsFromHeader(response) || body);
      });
    });
};
