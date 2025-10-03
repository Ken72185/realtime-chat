const express = require('express');
const http = require('http');
const { Server } = require('socket.io'); // <- ini pastikan benar
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

let onlineUsers = {};

io.on('connection', (socket) => {
  console.log('user connected', socket.id);

  socket.on('join', (username) => {
    socket.username = username || 'Anon';
    onlineUsers[socket.id] = socket.username;
    io.emit('users', Object.values(onlineUsers));
    socket.broadcast.emit('message', {
      user: 'System',
      text: `${socket.username} bergabung.`,
      time: Date.now()
    });
  });

  socket.on('message', (msg) => {
    const payload = { user: socket.username || 'Anon', text: msg, time: Date.now() };
    io.emit('message', payload);
  });

  socket.on('disconnect', () => {
    console.log('user disconnected', socket.id);
    if (socket.id in onlineUsers) {
      const name = onlineUsers[socket.id];
      delete onlineUsers[socket.id];
      io.emit('users', Object.values(onlineUsers));
      socket.broadcast.emit('message', { user: 'System', text: `${name} meninggalkan chat.`, time: Date.now() });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
