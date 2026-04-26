import type { AxiosError } from 'axios';

interface JiraErrorBody {
  errorMessages?: string[];
  errors?: Record<string, string>;
  message?: string;
}

export class JiraApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly jiraMessages: string[],
    public readonly endpoint: string,
  ) {
    super(`Jira API error ${status} on ${endpoint}: ${jiraMessages.join('; ')}`);
    this.name = 'JiraApiError';
  }

  toMcpText(): string {
    return `Jira API error (HTTP ${this.status}) calling ${this.endpoint}:\n${this.jiraMessages.join('\n')}`;
  }
}

export function normalizeAxiosError(err: unknown, endpoint: string): JiraApiError {
  const axiosErr = err as AxiosError<JiraErrorBody>;
  const status = axiosErr.response?.status ?? 0;
  const body = axiosErr.response?.data;

  const messages: string[] = [];
  if (body?.errorMessages?.length) {
    messages.push(...body.errorMessages);
  }
  if (body?.errors) {
    for (const [field, msg] of Object.entries(body.errors)) {
      messages.push(`${field}: ${msg}`);
    }
  }
  if (body?.message) {
    messages.push(body.message);
  }
  if (messages.length === 0) {
    messages.push(axiosErr.message ?? 'Unknown error');
  }

  return new JiraApiError(status, messages, endpoint);
}

export function isAxiosError(err: unknown): err is AxiosError {
  return typeof err === 'object' && err !== null && (err as AxiosError).isAxiosError === true;
}
