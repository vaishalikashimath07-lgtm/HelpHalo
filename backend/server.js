const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Lets your teammates' frontend connect from anywhere
    methods: ["GET", "POST"]
  }
});

// Stores active sessions & last known coordinates in memory
const activeSessions = {};

// Health check route to verify server is running
app.get('/', (req, res) => {
  res.send('HelpHalo GPS Tracking Server is Live!');
});

// API to get last known location if someone opens the map late
app.get('/api/location/:requestId', (req, res) => {
  const session = activeSessions[req.params.requestId];
  if (!session) {
    return res.status(404).json({ message: 'No active tracking for this ID' });
  }
  res.json(session);
});

io.on('connection', (socket) => {
  console.log('Device connected:', socket.id);

  // 1. Emergency contact or customer joins a specific SOS/Booking room
  socket.on('join_tracking', (requestId) => {
    socket.join(requestId);
    console.log(`Viewer joined room: ${requestId}`);
    
    // Send last known location immediately if available
    if (activeSessions[requestId]) {
      socket.emit('receive_location', activeSessions[requestId]);
    }
  });

  // 2. Sender streams live GPS coordinates while status is LIVE
  socket.on('send_location', ({ requestId, lat, lng }) => {
    const locationData = {
      requestId,
      lat,
      lng,
      status: 'LIVE',
      updatedAt: new Date().toISOString()
    };

    // Save latest coordinates in memory
    activeSessions[requestId] = locationData;

    // Broadcast live coordinates to everyone viewing this requestId
    io.to(requestId).emit('receive_location', locationData);
  });

  // 3. Frontend triggers ENDED state -> stop sharing & wipe coordinates
  socket.on('end_tracking', (requestId) => {
    delete activeSessions[requestId]; // Privacy by design: remove location data
    io.to(requestId).emit('tracking_ended', { requestId, status: 'ENDED' });
    io.in(requestId).socketsLeave(requestId); // Close the room
    console.log(`Tracking ended for: ${requestId}`);
  });

  socket.on('disconnect', () => {
    console.log('Device disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

