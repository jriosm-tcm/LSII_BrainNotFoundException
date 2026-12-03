import axios, { AxiosError, AxiosHeaders } from 'axios';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { api, SESSION_EXPIRED_EVENT } from '../api/client';

const response = (config: InternalAxiosRequestConfig, data: unknown = {}, status = 200) => ({
  config,
  data,
  status,
  statusText: String(status),
  headers: new AxiosHeaders(),
});

describe('cookie session and CSRF transport', () => {
  let originalAdapter: typeof api.defaults.adapter;
  let adapter: jest.MockedFunction<AxiosAdapter>;

  beforeEach(() => {
    originalAdapter = api.defaults.adapter;
    adapter = jest.fn(async (config) =>
      response(config, config.url === '/auth/csrf' ? { token: 'csrf-token', headerName: 'X-CSRF-TOKEN' } : {})
    );
    api.defaults.adapter = adapter;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it('uses cookies for reads without requesting a CSRF token', async () => {
    await api.get('/auth/me');
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].withCredentials).toBe(true);
    expect(adapter.mock.calls[0][0].headers.has('Authorization')).toBe(false);
  });

  it('fetches a fresh CSRF token before each write, including login and logout', async () => {
    await api.post('/auth/login', new URLSearchParams({ email: 'user@example.com', password: 'password' }));
    await api.post('/auth/logout');
    expect(adapter.mock.calls.map(([config]) => config.url)).toEqual([
      '/auth/csrf',
      '/auth/login',
      '/auth/csrf',
      '/auth/logout',
    ]);
    expect(adapter.mock.calls[1][0].headers.get('X-CSRF-TOKEN')).toBe('csrf-token');
    expect(adapter.mock.calls[3][0].headers.get('X-CSRF-TOKEN')).toBe('csrf-token');
  });

  it('shares an in-flight CSRF request for simultaneous writes', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    adapter.mockImplementation(async (config) => {
      if (config.url === '/auth/csrf') {
        await gate;
        return response(config, { token: 'shared-token', headerName: 'X-CSRF-TOKEN' });
      }
      return response(config);
    });
    const requests = Promise.all([api.post('/first'), api.put('/second', {})]);
    // Let both asynchronous request interceptors reach getCsrf before releasing it.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(adapter).toHaveBeenCalledTimes(1);
    release();
    await requests;
    expect(adapter.mock.calls.filter(([config]) => config.url === '/auth/csrf')).toHaveLength(1);
    expect(adapter.mock.calls.slice(1).map(([config]) => config.headers.get('X-CSRF-TOKEN'))).toEqual([
      'shared-token',
      'shared-token',
    ]);
  });

  it('does not send the mutation when retrieving CSRF fails', async () => {
    adapter.mockRejectedValue(new Error('offline'));
    await expect(api.post('/videos/upload', new FormData())).rejects.toThrow('offline');
    expect(adapter.mock.calls.map(([config]) => config.url)).toEqual(['/auth/csrf']);
  });

  it('clears React session state on protected 401s, but not on incorrect login', async () => {
    const expired = jest.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, expired);
    adapter.mockImplementation(async (config) => {
      if (config.url === '/auth/csrf') return response(config, { token: 'token', headerName: 'X-CSRF-TOKEN' });
      throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response(config, {}, 401));
    });
    try {
      await expect(api.post('/auth/login')).rejects.toBeInstanceOf(axios.AxiosError);
      expect(expired).not.toHaveBeenCalled();
      await expect(api.get('/auth/me')).rejects.toBeInstanceOf(axios.AxiosError);
      expect(expired).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener(SESSION_EXPIRED_EVENT, expired);
    }
  });
});
