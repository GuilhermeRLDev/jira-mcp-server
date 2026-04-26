import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { allTools } from './tools/index.js';
import { createCoreClient, createAgileClient } from './jira/client.js';
import type { AxiosInstance } from 'axios';

export interface Clients {
  core: AxiosInstance;
  agile: AxiosInstance;
}

export function buildServer(): { server: McpServer; clients: Clients } {
  const core = createCoreClient();
  const agile = createAgileClient();
  const clients: Clients = { core, agile };

  const server = new McpServer({
    name: 'jira-mcp-server',
    version: '1.0.0',
  });

  for (const tool of allTools) {
    server.tool(
      tool.name,
      tool.description,
      tool.inputSchema,
      async (args) => tool.handler(args, clients),
    );
  }

  return { server, clients };
}
