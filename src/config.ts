import { z } from 'zod';

const ConfigSchema = z.object({
  jiraBaseUrl: z
    .string()
    .url()
    .transform((url) => url.replace(/\/$/, '')),
  jiraEmail: z.string().email(),
  jiraApiToken: z.string().min(1),
  defaultProjectKey: z.string().optional(),
  port: z.coerce.number().int().positive().default(8080),
  logLevel: z.enum(['debug', 'info', 'error']).default('info'),
});

export type Config = z.infer<typeof ConfigSchema>;

function loadConfig(): Config {
  const result = ConfigSchema.safeParse({
    jiraBaseUrl: process.env['JIRA_BASE_URL'],
    jiraEmail: process.env['JIRA_EMAIL'],
    jiraApiToken: process.env['JIRA_API_TOKEN'],
    defaultProjectKey: process.env['JIRA_PROJECT_KEY'],
    port: process.env['PORT'],
    logLevel: process.env['LOG_LEVEL'],
  });

  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid configuration:\n${issues}\n\nSee .env.example for required variables.`);
  }

  return result.data;
}

export const config = loadConfig();
