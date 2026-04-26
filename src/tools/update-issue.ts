import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { updateIssue } from '../jira/api/issues.js';
import { IssueKeySchema, PrioritySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'update_issue';

export const description =
  'Update fields of an existing Jira issue. Only provided fields are changed.';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
  summary: z.string().min(1).max(255).optional().describe('New summary'),
  description: z.string().optional().describe('New description (plain text)'),
  priority: PrioritySchema.optional().describe('New priority'),
  assigneeAccountId: z
    .string()
    .nullable()
    .optional()
    .describe('New assignee accountId, or null to unassign'),
  labels: z.array(z.string()).optional().describe('New labels (replaces existing labels)'),
  storyPoints: z.number().int().min(0).optional().describe('New story points estimate'),
  customFields: z
    .record(z.unknown())
    .optional()
    .describe('Arbitrary custom field updates keyed by customfield_XXXXX'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey, ...fields } = z.object(inputSchema).parse(args);

  try {
    await updateIssue(clients.core, issueKey, fields);
    return McpTextContent(`Updated ${issueKey} successfully.`);
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
