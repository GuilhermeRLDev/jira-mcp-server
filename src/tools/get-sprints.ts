import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { getSprints } from '../jira/api/boards.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'get_sprints';

export const description =
  'List sprints for a Jira Software board. Use get_boards to find the board ID. Filter by state: active, closed, or future.';

export const inputSchema = {
  boardId: z.number().int().positive().describe('Board ID from get_boards'),
  state: z
    .enum(['active', 'closed', 'future'])
    .optional()
    .describe('Filter sprints by state (omit for all)'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { boardId, state } = z.object(inputSchema).parse(args);

  try {
    const result = await getSprints(clients.agile, boardId, state);

    if (result.values.length === 0) {
      return McpTextContent(`No sprints found for board ${boardId}.`);
    }

    const lines = [
      `Sprints for board ${boardId} (${result.total} total, showing ${result.values.length}):`,
      '',
      ...result.values.map((s) => {
        const dates =
          s.startDate && s.endDate
            ? `  ${s.startDate.slice(0, 10)} → ${s.endDate.slice(0, 10)}`
            : '';
        return `ID: ${s.id}  [${s.state.toUpperCase()}]  ${s.name}${dates}`;
      }),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
