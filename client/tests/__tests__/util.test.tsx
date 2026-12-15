require('jest');

import { url, submitForm, fetchJson, errorMessageFromBody } from '../../src/util';

import * as React from 'react';

fetch = require('./fetch-mock');
const fetchMock: any = fetch;

describe('util', () => {
  describe('url', () => {
    it('returns url with full path', () => {
      expect(url('xxx')).toBe('http://localhost:9966/petclinic/xxx');
    });
  });

  describe('errorMessageFromBody', () => {
    it('prefers exMessage then message', () => {
      expect(errorMessageFromBody({ exMessage: 'boom', message: 'other' })).toBe('boom');
      expect(errorMessageFromBody({ message: 'hello' })).toBe('hello');
      expect(errorMessageFromBody({}, 500)).toBe('リクエストに失敗しました (HTTP 500)');
    });
  });

  describe('fetchJson', () => {
    beforeEach(() => fetchMock.mockClear());

    it('parses JSON ok responses', () => {
      fetchMock.mockResponse(JSON.stringify([{ id: 1 }]), { status: 200 });
      return fetchJson('api/owners').then(result => {
        expect(result.ok).toBe(true);
        expect(result.status).toBe(200);
        expect(result.body).toEqual([{ id: 1 }]);
      });
    });

    it('does not throw on non-JSON error bodies', () => {
      fetchMock.mockResponse('<html>oops</html>', { status: 500 });
      return fetchJson('api/oops').then(result => {
        expect(result.ok).toBe(false);
        expect(result.status).toBe(500);
        expect(result.body.message).toBe('<html>oops</html>');
      });
    });

    it('surfaces JSON server errors', () => {
      fetchMock.mockResponse(
        JSON.stringify({ className: 'java.lang.RuntimeException', exMessage: 'Expected failure' }),
        { status: 500 }
      );
      return fetchJson('api/oops').then(result => {
        expect(result.ok).toBe(false);
        expect(result.status).toBe(500);
        expect(result.body.exMessage).toBe('Expected failure');
        expect(errorMessageFromBody(result.body, result.status)).toBe('Expected failure');
      });
    });

    it('routes network failures through the common error path', () => {
      fetchMock.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
      return fetchJson('api/owners').then(result => {
        expect(result.ok).toBe(false);
        expect(result.status).toBe(0);
        expect(result.body.message).toBe('ネットワークエラーが発生しました。');
        expect(errorMessageFromBody(result.body, result.status)).toBe('ネットワークエラーが発生しました。');
      });
    });
  });

  describe('submitForm', () => {
    beforeEach(() => fetchMock.mockClear());

    it('submits all data', () => {
      fetchMock.mockResponse(JSON.stringify({ 'x': 'y' }), { status: 200 });
      return submitForm('POST', '/some-enzyme', { name: 'Test' }, (status, response) => {
        // make sure request data is passed to fetch as expected 
        expect(fetchMock.mock.calls.length).toBe(1);
        expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:9966/petclinic/some-enzyme');
        expect(fetchMock.mock.calls[0][1].method).toBe('POST');
        expect(fetchMock.mock.calls[0][1].body).toEqual(JSON.stringify({ name: 'Test' }));

        // make sure response from fetch ist corrently passed to the onSuccess callback
        expect(status).toBe(200);
        expect(response).toEqual({ 'x': 'y' });
      });
    });

    it('works with No Content (204) responses', () => {
      fetchMock.mockResponse('', { status: 204 });
      return submitForm('PUT', '/somewhere', { name: 'Test' }, (status, response) => {
        expect(fetchMock.mock.calls.length).toBe(1);
        expect(status).toBe(204);
        expect(response).toEqual({});
      });
    });

    it('surfaces network failures via the common fetchJson path', () => {
      fetchMock.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
      return submitForm('POST', '/api/owners', { name: 'Test' }, (status, response) => {
        expect(status).toBe(0);
        expect(response.message).toBe('ネットワークエラーが発生しました。');
        expect(errorMessageFromBody(response, status)).toBe('ネットワークエラーが発生しました。');
      });
    });
  });
});
