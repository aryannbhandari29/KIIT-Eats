require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');
const connectDB = require('./db');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001"], // Allow both apps
    methods: ["GET", "POST"]
  }
});

connectDB();

app.use(cors());
app.use(express.json());

// --- Define API Routes ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vendor-auth', require('./routes/vendorAuth'));
app.use('/api/vendors', require('./routes/vendors'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/vendor-profile', require('./routes/vendorProfile'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/orders', require('./routes/orders')(io)); // Pass 'io' to the orders route
app.use('/api/reviews', require('./routes/reviews'));

// --- Socket.IO Connection Logic ---
let onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('A user connected');

  // Listen for a user to identify themselves
  socket.on('addUser', (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User ${userId} connected.`);
  });

  socket.on('disconnect', () => {
    // Remove user from map on disconnect
    for (let [key, value] of onlineUsers.entries()) {
      if (value === socket.id) {
        onlineUsers.delete(key);
        break;
      }
    }
    console.log('A user disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🔥 Server is running on http://localhost:${PORT}`));