// Enhanced Room Management System
class RoomManager {
  constructor() {
    this.rooms = this.loadRooms();
    this.currentRoom = null;
    this.init();
  }

  init() {
    this.createRoomUI();
    this.setupEventListeners();
  }

  createRoomUI() {
    // Enhanced room creation/joining UI
    const roomSection = document.querySelector('.input');
    if (roomSection) {
      const roomInput = document.getElementById('room-input');
      if (roomInput) {
        roomInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            this.quickJoin();
          }
        });
      }
      
      // Add room info display
      const roomInfo = document.createElement('div');
      roomInfo.id = 'room-info';
      roomInfo.className = 'room-info';
      roomInfo.style.display = 'none';
      roomInfo.innerHTML = `
        <div class="room-info-content">
          <div class="room-id-display">
            <span class="room-label">Room ID:</span>
            <span class="room-id-value" id="room-id-display"></span>
            <button class="copy-room-id" onclick="window.roomManager.copyRoomId()" title="Copy Room ID">📋</button>
          </div>
          <div class="room-status">
            <span class="status-indicator" id="room-status-indicator"></span>
            <span id="room-status-text">Connecting...</span>
          </div>
          <div class="room-participants">
            <span id="participant-count">1</span> participant(s)
          </div>
        </div>
      `;
      roomSection.parentElement.insertBefore(roomInfo, roomSection.nextSibling);
    }
  }

  setupEventListeners() {
    // Store original functions
    this.originalCreateRoom = window.createRoom;
    this.originalJoinRoom = window.joinRoom;
    
    // Note: We'll enhance the functions in script.js instead
    // This allows both to work together
  }

  enhancedCreateRoom() {
    const roomInput = document.getElementById('room-input');
    const createBtn = document.getElementById('create-button');
    const joinBtn = document.getElementById('join-button');
    
    if (!roomInput) return;
    
    // Generate room ID if not set
    if (!roomInput.value || roomInput.value.trim() === '') {
      const roomId = this.generateRoomId();
      roomInput.value = roomId;
    }
    
    const roomId = roomInput.value.trim();
    
    // Show room info
    this.showRoomInfo(roomId, 'Creating...');
    
    // Call original createRoom from script.js
    if (typeof window.createRoom === 'function') {
      window.createRoom();
    }
    
    // Save room
    this.saveRoom(roomId, 'host');
    this.showNotification(`Room created: ${roomId}`, 'success');
  }

  enhancedJoinRoom() {
    const roomInput = document.getElementById('room-input');
    const roomId = roomInput.value.trim();
    
    if (!roomId) {
      this.showNotification('Please enter a room ID', 'warning');
      roomInput.focus();
      return;
    }
    
    this.showRoomInfo(roomId, 'Joining...');
    
    // Call original joinRoom from script.js
    if (typeof window.joinRoom === 'function') {
      window.joinRoom();
    }
    
    this.saveRoom(roomId, 'guest');
    this.showNotification(`Joining room: ${roomId}`, 'info');
  }

  quickJoin() {
    const roomInput = document.getElementById('room-input');
    const roomId = roomInput.value.trim();
    
    if (roomId) {
      this.enhancedJoinRoom();
    } else {
      this.enhancedCreateRoom();
    }
  }

  generateRoomId() {
    // Generate readable room ID
    const adjectives = ['Happy', 'Smart', 'Quick', 'Bright', 'Cool', 'Fast', 'Wise'];
    const nouns = ['Room', 'Space', 'Zone', 'Hub', 'Place'];
    const num = Math.floor(Math.random() * 1000);
    
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    
    return `${adj}${noun}${num}`;
  }

  showRoomInfo(roomId, status) {
    const roomInfo = document.getElementById('room-info');
    const roomIdDisplay = document.getElementById('room-id-display');
    const statusText = document.getElementById('room-status-text');
    const statusIndicator = document.getElementById('room-status-indicator');
    
    if (roomInfo && roomIdDisplay) {
      roomInfo.style.display = 'block';
      roomIdDisplay.textContent = roomId;
      statusText.textContent = status;
      
      if (status.includes('Creating') || status.includes('Joining')) {
        statusIndicator.className = 'status-indicator connecting';
      } else if (status.includes('Connected')) {
        statusIndicator.className = 'status-indicator connected';
      } else {
        statusIndicator.className = 'status-indicator disconnected';
      }
    }
  }

  copyRoomId() {
    const roomId = document.getElementById('room-id-display')?.textContent;
    if (roomId) {
      navigator.clipboard.writeText(roomId).then(() => {
        this.showNotification('Room ID copied!', 'success');
      });
    }
  }

  saveRoom(roomId, role) {
    this.rooms.push({
      roomId,
      role,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('wise_rooms', JSON.stringify(this.rooms));
  }

  loadRooms() {
    try {
      return JSON.parse(localStorage.getItem('wise_rooms')) || [];
    } catch {
      return [];
    }
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.roomManager = new RoomManager();

