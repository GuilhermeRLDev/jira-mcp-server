import express from 'express';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { buildServer } from './server.js';
import { config } from './config.js';
import { logger } from './utils/logger.js';

const app = express();
app.use(express.json());

const transports = new Map<string, SSEServerTransport>();

app.get('/sse', async (_req, res) => {
  const { server } = buildServer();
  const transport = new SSEServerTransport('/messages', res);
  transports.set(transport.sessionId, transport);

  res.on('close', async () => {
    transports.delete(transport.sessionId);
    try {
      await server.close();
    } catch (err) {
      logger.debug('server.close failed', { err: String(err) });
    }
    logger.debug('SSE session closed', { sessionId: transport.sessionId });
  });

  logger.info('SSE session opened', { sessionId: transport.sessionId });
  try {
    await server.connect(transport);
  } catch (err) {
    logger.error('SSE connect failed', { err: String(err), sessionId: transport.sessionId });
    transports.delete(transport.sessionId);
    if (!res.headersSent) res.status(500).end();
  }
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

  try {
    await transport.handlePostMessage(req, res, req.body);
  } catch (err) {
    logger.error('handlePostMessage failed', { err: String(err), sessionId });
    if (!res.headersSent) res.status(500).end();
  }
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', sessions: transports.size });
});

process.on('unhandledRejection', (err) => {
  logger.error('unhandledRejection', { err: String(err) });
});
process.on('uncaughtException', (err) => {
  logger.error('uncaughtException', { err: String(err) });
});

app.listen(config.port, () => {
  logger.info(`Jira MCP Server listening on port ${config.port}`);
});
