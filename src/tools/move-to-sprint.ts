import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { moveIssuesToSprint } from '../jira/api/boards.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'move_to_sprint';

export const description =
  'Move one or more Jira issues into a sprint. Use get_sprints to find the sprint ID.';

export const inputSchema = {
  sprintId: z.number().int().positive().describe('Sprint ID from get_sprints'),
  issueKeys: z
    .array(IssueKeySchema)
    .min(1)
    .max(50)
    .describe('List of issue keys to move into the sprint'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { sprintId, issueKeys } = z.object(inputSchema).parse(args);

  try {
    await moveIssuesToSprint(clients.agile, sprintId, issueKeys);
    return McpTextContent(
      `Moved ${issueKeys.join(', ')} to sprint ${sprintId}.`,
    );
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
