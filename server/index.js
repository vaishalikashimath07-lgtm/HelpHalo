import http from 'node:http';
import { createRequestHandler } from './app.js';
import { createDatabase } from './db.js';

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');

const db = createDatabase();
const handler = createRequestHandler(db);
const server = http.createServer(handler);

server.listen(PORT, HOST, () => {
  console.log(`HelpHalo API listening on http://${HOST}:${PORT}`);
});
