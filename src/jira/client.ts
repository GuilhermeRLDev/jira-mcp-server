import axios, { type AxiosInstance } from 'axios';
import { config } from '../config.js';
import { normalizeAxiosError, isAxiosError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

function buildAuthHeader(): string {
  const token = Buffer.from(`${config.jiraEmail}:${config.jiraApiToken}`).toString('base64');
  return `Basic ${token}`;
}

function createAxiosInstance(baseURL: string): AxiosInstance {
  const instance = axios.create({
    baseURL,
    timeout: 30_000,
    headers: {
      Authorization: buildAuthHeader(),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  instance.interceptors.request.use((req) => {
    logger.debug('Jira request', { method: req.method?.toUpperCase(), url: req.url });
    return req;
  });

  instance.interceptors.response.use(
    (res) => res,
    (err: unknown) => {
      if (isAxiosError(err)) {
        const endpoint = (err.config?.url ?? 'unknown');
        throw normalizeAxiosError(err, endpoint);
      }
      throw err;
    },
  );

  return instance;
}

export function createCoreClient(): AxiosInstance {
  return createAxiosInstance(`${config.jiraBaseUrl}/rest/api/3`);
}

export function createAgileClient(): AxiosInstance {
  return createAxiosInstance(`${config.jiraBaseUrl}/rest/agile/1.0`);
}
