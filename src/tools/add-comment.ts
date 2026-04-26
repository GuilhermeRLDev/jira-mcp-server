import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { addComment } from '../jira/api/comments.js';
import { config } from '../config.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'add_comment';

export const description = 'Add a comment to a Jira issue.';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
  body: z.string().min(1).describe('Comment text (plain text)'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey, body } = z.object(inputSchema).parse(args);

  try {
    const comment = await addComment(clients.core, issueKey, body);
    const url = `${config.jiraBaseUrl}/browse/${issueKey}?focusedCommentId=${comment.id}`;
    return McpTextContent(`Comment added to ${issueKey}.\nID: ${comment.id}\nURL: ${url}`);
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
