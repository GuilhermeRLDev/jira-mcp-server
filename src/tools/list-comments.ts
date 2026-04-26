import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { listComments } from '../jira/api/comments.js';
import { adfToText } from '../jira/adf.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'list_comments';

export const description = 'List comments on a Jira issue.';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
  maxResults: z.number().int().min(1).max(100).default(20).describe('Max comments to return'),
  startAt: z.number().int().min(0).default(0).describe('Pagination offset'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey, maxResults, startAt } = z.object(inputSchema).parse(args);

  try {
    const result = await listComments(clients.core, issueKey, startAt, maxResults);

    if (result.comments.length === 0) {
      return McpTextContent(`No comments on ${issueKey}.`);
    }

    const lines = [
      `Comments on ${issueKey} (${result.total} total, showing ${result.comments.length}):`,
      '',
      ...result.comments.flatMap((c) => [
        `--- ${c.author.displayName} on ${c.created} (ID: ${c.id}) ---`,
        adfToText(c.body),
        '',
      ]),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
