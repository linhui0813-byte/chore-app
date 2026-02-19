import { WebSocketServer } from 'ws';

const PORT = 8080;

const wss = new WebSocketServer({ port: PORT });

wss.on('listening', () => {
  console.log(`Chore sync WebSocket server running on ws://localhost:${PORT}`);
});

wss.on('connection', (socket) => {
  console.log(`Client connected. Total: ${wss.clients.size}`);

  socket.on('message', (data, isBinary) => {
    // Relay the message to every other connected client.
    // Preserve the original frame type so browsers receive text frames
    // as strings (not Blobs).
    for (const client of wss.clients) {
      if (client !== socket && client.readyState === 1 /* OPEN */) {
        client.send(data, { binary: isBinary });
      }
    }
  });

  socket.on('close', () => {
    console.log(`Client disconnected. Total: ${wss.clients.size}`);
  });

  socket.on('error', (err) => {
    console.error('WebSocket error:', err.message);
  });
});
