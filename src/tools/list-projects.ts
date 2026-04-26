import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { listProjects } from '../jira/api/projects.js';
import { config } from '../config.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'list_projects';

export const description = 'List Jira projects accessible to the configured service account.';

export const inputSchema = {
  query: z.string().optional().describe('Filter projects by name or key'),
  maxResults: z.number().int().min(1).max(50).default(20).describe('Max projects to return'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { query, maxResults } = z.object(inputSchema).parse(args);

  try {
    const result = await listProjects(clients.core, query, maxResults);

    if (result.values.length === 0) {
      return McpTextContent('No projects found.');
    }

    const lines = [
      `Projects (${result.total} total, showing ${result.values.length}):`,
      '',
      ...result.values.map(
        (p) => `${p.key}  ${p.name}  [${p.projectTypeKey}]  ${config.jiraBaseUrl}/browse/${p.key}`,
      ),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
