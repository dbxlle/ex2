const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { nanoid } = require('nanoid');
const Game = require('./game/engine');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET','POST'] } });

const PORT = process.env.PORT || 4000;

let rooms = {}; // roomId -> room object

io.on('connection', (socket) => {
  console.log('connect', socket.id);

  socket.on('lobby.list', () => {
    socket.emit('lobby.rooms', Object.values(rooms).map(r => ({ id: r.id, name: r.name, players: r.players, capacity: r.capacity, started: r.started })));
  });

  socket.on('lobby.create', ({ name, playerName }) => {
    const id = nanoid(8);
    const room = { id, name, players: [], capacity: 8, started: false, game: null };
    rooms[id] = room;
    room.players.push({ id: socket.id, name: playerName || 'Host' });
    socket.join(id);
    io.emit('lobby.rooms', Object.values(rooms));
    io.to(socket.id).emit('room.joined', room);
  });

  socket.on('lobby.join', ({ roomId, playerName }) => {
    const room = rooms[roomId];
    if (!room) return socket.emit('error', 'room-not-found');
    if (room.players.length >= room.capacity) return socket.emit('error', 'room-full');
    room.players.push({ id: socket.id, name: playerName || 'Player' });
    socket.join(roomId);
    io.emit('lobby.rooms', Object.values(rooms));
    io.to(roomId).emit('room.joined', room);
    io.to(roomId).emit('room.updated', room);
  });

  socket.on('room.leave', ({ roomId }) => {
    const room = rooms[roomId]; if (!room) return;
    room.players = room.players.filter(p=>p.id !== socket.id);
    socket.leave(roomId);
    io.emit('lobby.rooms', Object.values(rooms));
    if (room.players.length === 0) delete rooms[roomId];
    else io.to(roomId).emit('room.updated', room);
  });

  socket.on('room.chat.send', ({ roomId, text, from }) => {
    const msg = { from, text, ts: Date.now() };
    io.to(roomId).emit('room.chat', msg);
  });

  socket.on('room.start', ({ roomId }) => {
    const room = rooms[roomId]; if (!room) return;
    if (room.started) return;
    room.started = true;
    room.game = new Game(room);
    room.game.start();
    // send initial game state
    io.to(roomId).emit('game.state', room);
  });

  socket.on('room.play_card', ({ roomId, card }) => {
    const room = rooms[roomId]; if (!room || !room.game) return;
    const result = room.game.playCard(socket.id, card);
    // emit updated state to room
    io.to(roomId).emit('game.state', room);
    if (result?.event) io.to(roomId).emit('game.event', result);
  });

  socket.on('disconnect', () => {
    // remove player from rooms
    for (const id of Object.keys(rooms)) {
      const room = rooms[id];
      const before = room.players.length;
      room.players = room.players.filter(p => p.id !== socket.id);
      if (room.players.length === 0) delete rooms[id];
      else io.to(id).emit('room.updated', room);
      if (room.players.length !== before) io.emit('lobby.rooms', Object.values(rooms));
    }
    console.log('disconnect', socket.id);
  });
});

server.listen(PORT, () => console.log('Server listening on port', PORT));
