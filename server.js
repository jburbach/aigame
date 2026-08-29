const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(express.static('public'));

const ARENA_SIZE = 100;
const PLAYER_SPEED = 0.5;
const BULLET_SPEED = 1;
const POWER_UP_RESPAWN = 5000;

let players = {};
let bullets = [];
let powerUps = [];
let gameState = {};

// Spawn initial power-ups
function spawnPowerUps() {
  for (let i = 0; i < 5; i++) {
    powerUps.push({
      id: Math.random(),
      x: Math.random() * ARENA_SIZE - ARENA_SIZE / 2,
      y: Math.random() * ARENA_SIZE - ARENA_SIZE / 2,
      z: 0,
      type: ['health', 'damage', 'speed'][Math.floor(Math.random() * 3)]
    });
  }
}

// Initialize power-ups
spawnPowerUps();

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  // Spawn new player
  const newPlayer = {
    id: socket.id,
    x: Math.random() * 20 - 10,
    y: Math.random() * 20 - 10,
    z: 0,
    vx: 0,
    vy: 0,
    health: 100,
    score: 0,
    name: `Player_${socket.id.substring(0, 5)}`
  };

  players[socket.id] = newPlayer;

  // Send current game state to new player
  socket.emit('init', {
    players: Object.values(players),
    bullets,
    powerUps,
    playerId: socket.id
  });

  // Notify others of new player
  socket.broadcast.emit('playerJoined', newPlayer);

  // Handle player movement
  socket.on('move', (data) => {
    if (players[socket.id]) {
      players[socket.id].vx = data.vx;
      players[socket.id].vy = data.vy;
    }
  });

  // Handle shooting
  socket.on('shoot', (data) => {
    if (players[socket.id]) {
      const player = players[socket.id];
      bullets.push({
        id: Math.random(),
        playerId: socket.id,
        x: player.x,
        y: player.y,
        z: 0,
        vx: data.vx * BULLET_SPEED,
        vy: data.vy * BULLET_SPEED,
        damage: player.damage || 10
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    delete players[socket.id];
    io.emit('playerLeft', socket.id);
  });
});

// Game loop
setInterval(() => {
  // Update player positions
  Object.values(players).forEach(player => {
    player.x += player.vx * PLAYER_SPEED;
    player.y += player.vy * PLAYER_SPEED;

    // Boundary
    player.x = Math.max(-ARENA_SIZE / 2, Math.min(ARENA_SIZE / 2, player.x));
    player.y = Math.max(-ARENA_SIZE / 2, Math.min(ARENA_SIZE / 2, player.y));
  });

  // Update bullet positions
  bullets = bullets.filter(bullet => {
    bullet.x += bullet.vx;
    bullet.y += bullet.vy;

    // Check arena boundaries
    if (Math.abs(bullet.x) > ARENA_SIZE / 2 || Math.abs(bullet.y) > ARENA_SIZE / 2) {
      return false;
    }

    // Check collisions with players
    Object.values(players).forEach(player => {
      if (player.id !== bullet.playerId) {
        const dist = Math.sqrt((bullet.x - player.x) ** 2 + (bullet.y - player.y) ** 2);
        if (dist < 2) {
          player.health -= bullet.damage;
          if (player.health <= 0) {
            player.health = 100;
            player.x = Math.random() * 20 - 10;
            player.y = Math.random() * 20 - 10;
            players[bullet.playerId].score += 10;
            io.emit('playerKilled', {
              killedId: player.id,
              killerId: bullet.playerId,
              killerScore: players[bullet.playerId].score
            });
          }
          return true;
        }
      }
    });

    return true;
  });

  // Check power-up collisions
  powerUps = powerUps.filter(powerUp => {
    let collected = false;
    Object.values(players).forEach(player => {
      const dist = Math.sqrt((powerUp.x - player.x) ** 2 + (powerUp.y - player.y) ** 2);
      if (dist < 2) {
        collected = true;
        if (powerUp.type === 'health') player.health = Math.min(100, player.health + 30);
        if (powerUp.type === 'damage') player.damage = (player.damage || 10) + 5;
        if (powerUp.type === 'speed') player.speed = (player.speed || 1) + 0.2;
      }
    });
    return !collected;
  });

  // Respawn power-ups if depleted
  if (powerUps.length < 5) {
    for (let i = powerUps.length; i < 5; i++) {
      powerUps.push({
        id: Math.random(),
        x: Math.random() * ARENA_SIZE - ARENA_SIZE / 2,
        y: Math.random() * ARENA_SIZE - ARENA_SIZE / 2,
        z: 0,
        type: ['health', 'damage', 'speed'][Math.floor(Math.random() * 3)]
      });
    }
  }

  // Broadcast game state
  io.emit('gameState', {
    players: Object.values(players),
    bullets,
    powerUps
  });
}, 1000 / 60); // 60 FPS

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎮 Arena Shooter running on http://localhost:${PORT}`);
});
