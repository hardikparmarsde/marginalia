#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Marginalia sync server — y-websocket relay.
 *
 * For production multiplayer, run this behind a long-lived connection (Fly.io,
 * Railway, Render, Hetzner — anywhere that allows persistent WS). Then set
 * NEXT_PUBLIC_YWS_URL on your Vercel project to point at this server's wss:// URL
 * (e.g. wss://marginalia-sync.fly.dev). The frontend will prefer WebSocket over
 * WebRTC signaling automatically.
 *
 * Deploy quickstart (Fly.io):
 *   fly launch   # answer "N" to Postgres; it's stateless
 *   fly deploy
 *
 * Deploy quickstart (Railway):
 *   railway init && railway up
 *
 * Local test:
 *   PORT=1234 node server/sync-server.js
 *   NEXT_PUBLIC_YWS_URL=ws://localhost:1234 npm run dev
 */
const http = require('http');
const { WebSocketServer } = require('ws');
const { setupWSConnection } = require('y-websocket/bin/utils');

const PORT = Number(process.env.PORT || 1234);
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Marginalia sync server · OK\n');
});

const wss = new WebSocketServer({ noServer: true });

wss.on('connection', (conn, req) => {
  setupWSConnection(conn, req, { gc: true });
});

server.on('upgrade', (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req);
  });
});

server.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`[marginalia-sync] listening on ${HOST}:${PORT}`);
});
