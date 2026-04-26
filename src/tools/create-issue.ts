import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { createIssue } from '../jira/api/issues.js';
import { config } from '../config.js';
import { IssueKeySchema, IssueTypeSchema, PrioritySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'create_issue';

export const description =
  'Create a new Jira issue (Story, Bug, Task, Epic, Sub-task, or custom type). Returns the created issue key.';

export const inputSchema = {
  projectKey: z.string().min(1).describe('Jira project key, e.g. PROJ'),
  summary: z.string().min(1).max(255).describe('Issue title/summary'),
  issueType: IssueTypeSchema.describe('Issue type name'),
  description: z.string().optional().describe('Issue description (plain text)'),
  priority: PrioritySchema.optional().describe('Priority level'),
  assigneeAccountId: z
    .string()
    .optional()
    .describe('Assignee accountId — use find_users to resolve from name/email'),
  labels: z.array(z.string()).optional().describe('Labels to apply'),
  parentIssueKey: IssueKeySchema.optional().describe(
    'Parent issue key for Sub-tasks or child issues',
  ),
  storyPoints: z.number().int().min(0).optional().describe('Story points estimate'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const parsed = z.object(inputSchema).parse(args);
  const projectKey = parsed.projectKey ?? config.defaultProjectKey;

  if (!projectKey) {
    return McpErrorContent('No project key provided and JIRA_PROJECT_KEY is not set.');
  }

  try {
    const result = await createIssue(clients.core, { ...parsed, projectKey });
    const url = `${config.jiraBaseUrl}/browse/${result.key}`;
    return McpTextContent(`Created ${result.key}\nID: ${result.id}\nURL: ${url}`);
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
