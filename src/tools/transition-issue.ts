import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { transitionIssue } from '../jira/api/issues.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'transition_issue';

export const description =
  'Move a Jira issue to a new status using a transition. Use list_transitions first to get valid transition IDs for the issue — IDs are not stable across projects or Jira instances.';

export const inputSchema = {
  issueKey: IssueKeySchema.describe('Jira issue key, e.g. PROJ-123'),
  transitionId: z
    .string()
    .min(1)
    .describe('Transition ID from list_transitions (not the status name)'),
  comment: z.string().optional().describe('Optional comment to add when transitioning'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { issueKey, transitionId, comment } = z.object(inputSchema).parse(args);

  try {
    await transitionIssue(clients.core, issueKey, transitionId, comment);
    return McpTextContent(`Transitioned ${issueKey} using transition ${transitionId}.`);
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
