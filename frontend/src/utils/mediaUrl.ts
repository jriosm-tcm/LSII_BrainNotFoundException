import { getEnv } from './Env';

export const mediaUrl = (path: string) =>
  path ? new URL(path, new URL(getEnv().MEDIA_BASE_URL + '/', window.location.origin)).toString() : '';
