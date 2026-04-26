import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { getIssueLinkTypes } from '../jira/api/issues.js';
import { McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'get_link_types';

export const description =
  'List all available issue link types in Jira (e.g. Blocks, Relates to, Clones). Use with link_issues.';

export const inputSchema = {};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  void args;
  try {
    const types = await getIssueLinkTypes(clients.core);
    const lines = [
      'Available link types:',
      '',
      ...types.map((lt) => `  ${lt.name}  (inward: "${lt.inward}" / outward: "${lt.outward}")`),
    ];
    return McpTextContent(lines.join('\n'));
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
