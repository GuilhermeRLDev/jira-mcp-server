import { z } from 'zod';
import type { AxiosInstance } from 'axios';
import { linkIssues, getIssueLinkTypes } from '../jira/api/issues.js';
import { IssueKeySchema, McpTextContent, McpErrorContent } from './schemas.js';
import { JiraApiError } from '../utils/errors.js';

export const name = 'link_issues';

export const description =
  'Create a link between two Jira issues (e.g. "blocks", "relates to"). Use get_link_types to see available link type names.';

export const inputSchema = {
  outwardIssueKey: IssueKeySchema.describe('The issue on the outward side of the link'),
  inwardIssueKey: IssueKeySchema.describe('The issue on the inward side of the link'),
  linkTypeName: z
    .string()
    .min(1)
    .describe('Link type name, e.g. "Blocks", "Relates to" — use get_link_types to list them'),
  comment: z.string().optional().describe('Optional comment to add with the link'),
};

export async function handler(
  args: unknown,
  clients: { core: AxiosInstance; agile: AxiosInstance },
) {
  const { outwardIssueKey, inwardIssueKey, linkTypeName, comment } =
    z.object(inputSchema).parse(args);

  try {
    const linkTypes = await getIssueLinkTypes(clients.core);
    const linkType = linkTypes.find(
      (lt) => lt.name.toLowerCase() === linkTypeName.toLowerCase(),
    );
    if (!linkType) {
      const available = linkTypes.map((lt) => lt.name).join(', ');
      return McpErrorContent(
        `Link type "${linkTypeName}" not found. Available types: ${available}`,
      );
    }

    await linkIssues(clients.core, outwardIssueKey, inwardIssueKey, linkType.id, comment);
    return McpTextContent(
      `Linked ${outwardIssueKey} → ${inwardIssueKey} as "${linkType.name}".`,
    );
  } catch (err) {
    if (err instanceof JiraApiError) return McpErrorContent(err.toMcpText());
    throw err;
  }
}
