import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { getTransitions } from '../jira/api/issues.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'list_transitions';

export const description =
  'List all available status transitions for a Jira issue. Returns transition IDs and names — use these IDs with transition_issue.';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey } = z.object(inputSchema).parse(args);

  try {
    const transitions = await getTransitions(clients.core, issueKey);
    if (transitions.length === 0) {
      return McpTextContent(`No transitions available for ${issueKey}.`);
    }

    const lines = [
      `Available transitions for ${issueKey}:`,
      ...transitions.map((t) => `  ID: ${t.id}  →  ${t.name} (status: ${t.to.name})`),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
