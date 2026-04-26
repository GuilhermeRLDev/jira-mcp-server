import { z } from 'zod';

export const IssueKeySchema = z
  .string()
  .regex(/^[A-Z][A-Z0-9]+-\d+$/, 'Must be a valid Jira issue key (e.g. PROJ-123)');

export const PrioritySchema = z.enum(['Highest', 'High', 'Medium', 'Low', 'Lowest']);

export const IssueTypeSchema = z
  .enum(['Story', 'Bug', 'Task', 'Epic', 'Sub-task', 'Improvement', 'Spike'])
  .or(z.string().min(1));

export const AccountIdSchema = z.string().min(1);

export const McpTextContent = (text: string) => ({
  content: [{ type: 'text' as const, text }],
});

export const McpErrorContent = (text: string) => ({
  isError: true,
  content: [{ type: 'text' as const, text }],
});
