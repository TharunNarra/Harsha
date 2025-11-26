// Backend Server - Node.js/Express Implementation
// This file provides the backend structure. Run with: node backend-server.js

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// File upload configuration
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// In-memory storage (in production, use database)
const rooms = new Map();
const users = new Map();
const complaints = [];
const bookings = [];
const resumes = [];

// API Routes

// Room Management
app.post('/api/rooms/create', (req, res) => {
  const { userId, userName } = req.body;
  const roomId = generateRoomId();
  
  rooms.set(roomId, {
    id: roomId,
    host: userId,
    participants: [userId],
    createdAt: new Date(),
    status: 'active'
  });
  
  res.json({ roomId, success: true });
});

app.post('/api/rooms/join', (req, res) => {
  const { roomId, userId, userName } = req.body;
  
  if (!rooms.has(roomId)) {
    return res.status(404).json({ error: 'Room not found' });
  }
  
  const room = rooms.get(roomId);
  if (!room.participants.includes(userId)) {
    room.participants.push(userId);
  }
  
  res.json({ success: true, room });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = rooms.get(roomId);
  
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  
  res.json(room);
});

// Resume Analyzer
app.post('/api/resumes/analyze', upload.single('resume'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    // Analyze resume (simplified - in production use proper parsing)
    const analysis = {
      filename: file.originalname,
      score: Math.floor(Math.random() * 40) + 60, // Mock score
      completeness: Math.floor(Math.random() * 30) + 70,
      keywords: Math.floor(Math.random() * 30) + 70,
      format: Math.floor(Math.random() * 20) + 80,
      skills: ['JavaScript', 'Python', 'React', 'Node.js'],
      suggestions: [
        'Add more technical skills',
        'Include quantifiable achievements',
        'Improve formatting'
      ]
    };
    
    res.json({ analysis, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complaint Management
app.post('/api/complaints', (req, res) => {
  const complaint = {
    id: Date.now().toString(),
    ...req.body,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  
  complaints.push(complaint);
  res.json({ complaint, success: true });
});

app.get('/api/complaints', (req, res) => {
  res.json(complaints);
});

app.put('/api/complaints/:id', (req, res) => {
  const { id } = req.params;
  const complaint = complaints.find(c => c.id === id);
  
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }
  
  Object.assign(complaint, req.body);
  res.json({ complaint, success: true });
});

// Flight Booking
app.get('/api/flights/search', (req, res) => {
  const { from, to, date } = req.query;
  
  // Mock flight data
  const flights = generateMockFlights(from, to, date);
  res.json({ flights, success: true });
});

app.post('/api/flights/book', (req, res) => {
  const booking = {
    id: `BK${Date.now()}`,
    ...req.body,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };
  
  bookings.push(booking);
  res.json({ booking, success: true });
});

// Statistics
app.get('/api/stats', (req, res) => {
  res.json({
    totalRooms: rooms.size,
    activeRooms: Array.from(rooms.values()).filter(r => r.status === 'active').length,
    totalComplaints: complaints.length,
    totalBookings: bookings.length
  });
});

// WebSocket for real-time communication
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', socket.id);
  });
  
  socket.on('leave-room', (roomId) => {
    socket.leave(roomId);
    socket.to(roomId).emit('user-left', socket.id);
  });
  
  socket.on('signal', (data) => {
    socket.to(data.roomId).emit('signal', {
      ...data,
      from: socket.id
    });
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Helper functions
function generateRoomId() {
  return Math.random().toString(36).substring(2, 9).toUpperCase();
}

function generateMockFlights(from, to, date) {
  return [
    {
      id: 'FL001',
      from,
      to,
      date,
      time: '10:00',
      duration: '2h 30m',
      price: 299,
      airline: 'Airline A',
      stops: 0
    }
  ];
}

// Start server
server.listen(PORT, () => {
  console.log(`WISE Backend Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

module.exports = app;

