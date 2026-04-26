import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { searchIssues } from '../jira/api/search.js';
import { config } from '../config.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'search_issues';

export const description =
  'Search Jira issues using JQL (Jira Query Language). Returns issue keys, summaries, statuses and assignees.';

export const inputSchema = {
  jql: z.string().min(1).describe('JQL query, e.g. "project = PROJ AND status = \\"In Progress\\""'),
  maxResults: z.number().int().min(1).max(100).default(20).describe('Max results to return'),
  startAt: z.number().int().min(0).default(0).describe('Pagination offset'),
  fields: z
    .array(z.string())
    .optional()
    .describe('Specific fields to include (omit for defaults)'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { jql, maxResults, startAt, fields } = z.object(inputSchema).parse(args);

  try {
    const result = await searchIssues(clients.core, jql, fields, startAt, maxResults);

    if (result.issues.length === 0) {
      return McpTextContent(`No issues found for JQL: ${jql}`);
    }

    const lines = [
      `Found ${result.total} issue(s) (showing ${result.issues.length}, offset ${result.startAt}):`,
      '',
      ...result.issues.map((issue) => {
        const f = issue.fields;
        const assignee = f.assignee?.displayName ?? 'Unassigned';
        const url = `${config.jiraBaseUrl}/browse/${issue.key}`;
        return `${issue.key}  [${f.status.name}]  ${f.summary}\n  Type: ${f.issuetype.name}  Priority: ${f.priority?.name ?? 'None'}  Assignee: ${assignee}\n  ${url}`;
      }),
    ];

    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
