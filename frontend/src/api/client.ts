import axios from 'axios';
import { getEnv } from '../utils/Env';

export const SESSION_EXPIRED_EVENT = 'protube:session-expired';

type CsrfResponse = {
  token: string;
  headerName: string;
};

export const api = axios.create({
  baseURL: getEnv().API_BASE_URL,
  withCredentials: true,
});

export const videoPath = (id: string) => '/videos/' + encodeURIComponent(id);

let pendingCsrf: Promise<CsrfResponse> | null = null;

function getCsrf(): Promise<CsrfResponse> {
  if (!pendingCsrf) {
    pendingCsrf = api
      .get<CsrfResponse>('/auth/csrf')
      .then((response) => response.data)
      .finally(() => {
        pendingCsrf = null;
      });
  }

  return pendingCsrf;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method ?? 'get').toLowerCase();

  if (!['get', 'head', 'options'].includes(method)) {
    const csrf = await getCsrf();

    config.headers.set(csrf.headerName, csrf.token);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== '/auth/login') {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    return Promise.reject(error);
  }
);
