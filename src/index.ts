import express from 'express';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { buildServer } from './server.js';
import { config } from './config.js';
import { logger } from './utils/logger.js';

const app = express();
app.use(express.json());

const { server } = buildServer();

const transports = new Map<string, SSEServerTransport>();

app.get('/sse', async (_req, res) => {
  const transport = new SSEServerTransport('/messages', res);
  transports.set(transport.sessionId, transport);

  res.on('close', () => {
    transports.delete(transport.sessionId);
    logger.debug('SSE session closed', { sessionId: transport.sessionId });
  });

  logger.info('SSE session opened', { sessionId: transport.sessionId });
  await server.connect(transport);
});

app.post('/messages', async (req, res) => {
  const sessionId = req.query['sessionId'] as string | undefined;
  if (!sessionId) {
    res.status(400).json({ error: 'Missing sessionId query parameter' });
    return;
  }

  const transport = transports.get(sessionId);
  if (!transport) {
    res.status(404).json({ error: 'Session not found or expired' });
    return;
  }

  await transport.handlePostMessage(req, res, req.body);
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', sessions: transports.size });
});

app.listen(config.port, () => {
  logger.info(`Jira MCP Server listening on port ${config.port}`);
});
