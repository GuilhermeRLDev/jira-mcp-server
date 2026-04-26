import { config } from '../config.js';

type LogLevel = 'debug' | 'info' | 'error';

const LEVELS: Record<LogLevel, number> = { debug: 0, info: 1, error: 2 };

function log(level: LogLevel, msg: string, meta?: object): void {
  if (LEVELS[level] < LEVELS[config.logLevel]) return;
  const entry = JSON.stringify({ level, msg, ts: new Date().toISOString(), ...meta });
  process.stderr.write(entry + '\n');
}

export const logger = {
  debug: (msg: string, meta?: object) => log('debug', msg, meta),
  info: (msg: string, meta?: object) => log('info', msg, meta),
  error: (msg: string, meta?: object) => log('error', msg, meta),
};
