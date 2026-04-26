import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { getIssue } from '../jira/api/issues.js';
import { adfToText } from '../jira/adf.js';
import { config } from '../config.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'get_issue';

export const description = 'Get full details of a Jira issue by its key (e.g. PROJ-123).';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
  fields: z
    .array(z.string())
    .optional()
    .describe('Specific fields to return (omit for all default fields)'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey, fields } = z.object(inputSchema).parse(args);

  try {
    const issue = await getIssue(clients.core, issueKey, fields);
    const f = issue.fields;
    const url = `${config.jiraBaseUrl}/browse/${issue.key}`;

    const lines = [
      `Key: ${issue.key}`,
      `Summary: ${f.summary}`,
      `Type: ${f.issuetype.name}`,
      `Status: ${f.status.name}`,
      `Priority: ${f.priority?.name ?? 'None'}`,
      `Assignee: ${f.assignee ? `${f.assignee.displayName} (${f.assignee.accountId})` : 'Unassigned'}`,
      `Reporter: ${f.reporter?.displayName ?? 'Unknown'}`,
      `Labels: ${f.labels.length ? f.labels.join(', ') : 'None'}`,
      `Story Points: ${f.customfield_10016 ?? 'None'}`,
      `Created: ${f.created}`,
      `Updated: ${f.updated}`,
      `URL: ${url}`,
      '',
      'Description:',
      adfToText(f.description) || '(no description)',
    ];

    if (f.parent) {
      lines.splice(1, 0, `Parent: ${f.parent.key} — ${f.parent.fields?.summary ?? ''}`);
    }

    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
