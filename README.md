# 🎮 3D Arena Shooter

A real-time multiplayer 3D shooter game for you and your friends!

## Features

- **Real-time 3D gameplay** with Three.js
- **Multiplayer support** via WebSockets (Socket.io)
- **Collectible power-ups**: Health, Damage boost, Speed boost
- **Leaderboard** with live scoring
- **Smooth networking** at 60 FPS
- **Easy Docker deployment**

## Controls

- **WASD** or **Arrow Keys** - Move around the arena
- **Mouse** - Aim at enemies
- **Left Click** - Shoot
- **Space** - Reload (future feature)

## Local Development

### Prerequisites
- Node.js 16+
- npm

### Setup & Run

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Open `http://localhost:3000` in your browser (or give the URL to friends on your network).

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Build and run
docker-compose up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f
```

### Using Docker directly

```bash
# Build
docker build -t arena-shooter .

# Run
docker run -p 3000:3000 arena-shooter
```

## Hosting on a Server

1. **Clone/push to server:**
   ```bash
   git clone <your-repo-url>
   cd aigame
   ```

2. **Start with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

3. **Share the URL** with friends:
   ```
   http://<your-server-ip>:3000
   ```

## Game Mechanics

- **Players**: Spawn as red cones; green cone is you
- **Bullets**: Yellow spheres that deal damage
- **Power-ups**:
  - 🟢 **Green octahedron** = Health (+30 HP)
  - 🔴 **Red octahedron** = Damage boost (+5 DMG)
  - 🔵 **Blue octahedron** = Speed boost (+0.2 SPD)
- **Scoring**: +10 points per player elimination
- **Respawn**: When health reaches 0, respawn at random location with full health

## Performance Notes

- Optimized for 10-20 players
- 60 FPS game loop
- Smooth network updates via Socket.io
- Works on desktop browsers (Chrome, Firefox, Edge)

## Future Enhancements

- Ability system (dash, shield, etc.)
- Map variations
- Team deathmatch mode
- Replay system
- Mobile support (touch controls)
- Sound effects & music

## Troubleshooting

**Can't connect from another device?**
- Make sure your firewall allows port 3000
- Use the server's IP address, not localhost

**Lag/stuttering?**
- Check network latency
- Reduce player count
- Lower graphics settings if needed

**Container won't start?**
- Check Docker is running: `docker ps`
- View logs: `docker-compose logs`

Enjoy! 🎯
