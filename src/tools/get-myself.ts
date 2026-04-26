import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { getMyself } from '../jira/api/users.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'get_myself';

export const description =
  'Get the profile of the currently authenticated Jira user (the configured service account).';

export const inputSchema = {};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  void args;
  try {
    const user = await getMyself(clients.core);
    const lines = [
      'Authenticated Jira user:',
      `  accountId: ${user.accountId}`,
      `  displayName: ${user.displayName}`,
      `  emailAddress: ${user.emailAddress ?? 'N/A'}`,
      `  active: ${user.active}`,
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
