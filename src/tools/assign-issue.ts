import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { assignIssue } from '../jira/api/issues.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'assign_issue';

export const description =
  'Assign or unassign a Jira issue. Use find_users to resolve an accountId from a name or email. Pass null to unassign.';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
  accountId: z
    .string()
    .nullable()
    .describe('Assignee accountId from find_users, or null to unassign'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey, accountId } = z.object(inputSchema).parse(args);

  try {
    await assignIssue(clients.core, issueKey, accountId);
    const msg = accountId
      ? `Assigned ${issueKey} to accountId ${accountId}.`
      : `Unassigned ${issueKey}.`;
    return McpTextContent(msg);
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
