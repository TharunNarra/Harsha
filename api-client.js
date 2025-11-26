// Frontend API Client for Backend Communication
class APIClient {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.socket = null;
    this.init();
  }

  init() {
    // Initialize Socket.IO connection if available
    if (typeof io !== 'undefined') {
      this.socket = io('http://localhost:3000');
      this.setupSocketListeners();
    }
  }

  setupSocketListeners() {
    if (!this.socket) return;
    
    this.socket.on('connect', () => {
      console.log('Connected to backend server');
      if (window.advancedFeatures) {
        window.advancedFeatures.showNotification('Connected to server', 'success');
      }
    });
    
    this.socket.on('user-joined', (userId) => {
      console.log('User joined:', userId);
    });
    
    this.socket.on('user-left', (userId) => {
      console.log('User left:', userId);
    });
  }

  // Room API
  async createRoom(userId, userName) {
    try {
      const response = await fetch(`${this.baseURL}/rooms/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, userName })
      });
      return await response.json();
    } catch (error) {
      console.error('Error creating room:', error);
      return { error: 'Failed to create room. Using local mode.' };
    }
  }

  async joinRoom(roomId, userId, userName) {
    try {
      const response = await fetch(`${this.baseURL}/rooms/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, userId, userName })
      });
      return await response.json();
    } catch (error) {
      console.error('Error joining room:', error);
      return { error: 'Failed to join room. Using local mode.' };
    }
  }

  // Resume API
  async analyzeResume(file) {
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      const response = await fetch(`${this.baseURL}/resumes/analyze`, {
        method: 'POST',
        body: formData
      });
      return await response.json();
    } catch (error) {
      console.error('Error analyzing resume:', error);
      return { error: 'Failed to analyze resume. Using local analysis.' };
    }
  }

  // Complaint API
  async submitComplaint(complaint) {
    try {
      const response = await fetch(`${this.baseURL}/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(complaint)
      });
      return await response.json();
    } catch (error) {
      console.error('Error submitting complaint:', error);
      return { error: 'Failed to submit complaint. Saved locally.' };
    }
  }

  async getComplaints() {
    try {
      const response = await fetch(`${this.baseURL}/complaints`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching complaints:', error);
      return [];
    }
  }

  // Flight API
  async searchFlights(from, to, date) {
    try {
      const response = await fetch(`${this.baseURL}/flights/search?from=${from}&to=${to}&date=${date}`);
      return await response.json();
    } catch (error) {
      console.error('Error searching flights:', error);
      return { flights: [], error: 'Using local flight data.' };
    }
  }

  async bookFlight(booking) {
    try {
      const response = await fetch(`${this.baseURL}/flights/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking)
      });
      return await response.json();
    } catch (error) {
      console.error('Error booking flight:', error);
      return { error: 'Failed to book flight. Saved locally.' };
    }
  }

  // Statistics API
  async getStats() {
    try {
      const response = await fetch(`${this.baseURL}/stats`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching stats:', error);
      return null;
    }
  }

  // Socket.IO room management
  joinRoomSocket(roomId) {
    if (this.socket) {
      this.socket.emit('join-room', roomId);
    }
  }

  leaveRoomSocket(roomId) {
    if (this.socket) {
      this.socket.emit('leave-room', roomId);
    }
  }

  sendSignal(roomId, signal) {
    if (this.socket) {
      this.socket.emit('signal', { roomId, ...signal });
    }
  }
}

// Initialize API client
window.apiClient = new APIClient();

