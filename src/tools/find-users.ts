import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { findUsers } from '../jira/api/users.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'find_users';

export const description =
  'Search for Jira users by name or email. Returns accountId values needed by assign_issue and create_issue.';

export const inputSchema = {
  query: z.string().min(1).describe('Name or email fragment to search for'),
  maxResults: z.number().int().min(1).max(20).default(10).describe('Max users to return'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { query, maxResults } = z.object(inputSchema).parse(args);

  try {
    const users = await findUsers(clients.core, query, maxResults);

    if (users.length === 0) {
      return McpTextContent(`No users found matching "${query}".`);
    }

    const lines = [
      `Users matching "${query}":`,
      '',
      ...users.map(
        (u) =>
          `accountId: ${u.accountId}  Name: ${u.displayName}  Email: ${u.emailAddress ?? 'N/A'}  Active: ${u.active}`,
      ),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
