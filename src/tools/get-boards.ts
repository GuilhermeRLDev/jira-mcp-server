import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { getBoards } from '../jira/api/boards.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'get_boards';

export const description =
  'List Jira Software boards (Scrum and Kanban). Filter by project key to find boards for a specific project.';

export const inputSchema = {
  projectKey: z.string().optional().describe('Filter boards by project key'),
  maxResults: z.number().int().min(1).max(50).default(10).describe('Max boards to return'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { projectKey, maxResults } = z.object(inputSchema).parse(args);

  try {
    const result = await getBoards(clients.agile, projectKey, maxResults);

    if (result.values.length === 0) {
      return McpTextContent('No boards found.');
    }

    const lines = [
      `Boards (${result.total} total, showing ${result.values.length}):`,
      '',
      ...result.values.map(
        (b) =>
          `ID: ${b.id}  Name: ${b.name}  Type: ${b.type}  Project: ${b.location?.projectKey ?? 'N/A'}`,
      ),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
