# WISE – Well-being Inclusion Sign-language Education

A comprehensive platform for American Sign Language (ASL) recognition, education, and communication with advanced AI features, real-time video chat, and accessibility tools.

## 🌟 Features

### Core Features
- **Real-time ASL Recognition**: Hand tracking and letter/number detection using MediaPipe
- **Video Communication**: Peer-to-peer video chat for sign language practice
- **Text Output**: Convert ASL signs to text with formatting and export options
- **Practice Mode**: Interactive learning with scoring and progress tracking
- **Multi-language Support**: Translation to 17+ languages with text-to-speech

### Advanced Features
- **AI Chat Integration**: ChatGPT-like conversations using ASL text
- **Health Bot**: AI-powered health assistance
- **Sustainability Advisor**: Environmental guidance and tips
- **Voice Assistant**: Alexa-like voice commands (no API key required)
- **Resume Analyzer**: AI-powered resume analysis and feedback
- **Mock Interview**: Practice interviews with AI
- **Mock Test**: Subject-based testing system
- **Complaint Management**: Submit and track complaints
- **Flight Booking**: Search and book flights
- **Statistics Dashboard**: Track your progress and usage

### Backend Features
- **RESTful API**: Full backend server with Express.js
- **WebSocket Support**: Real-time communication via Socket.IO
- **Room Management**: Server-side room creation and joining
- **Data Persistence**: Complaint, booking, and resume storage

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher) - for backend server
- Modern web browser (Chrome, Edge, Firefox) with camera access
- Python 3 (optional, for simple frontend server)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ASL-Sign-Language-
   ```

2. **Install backend dependencies** (optional, for full backend features)
   ```bash
   npm install
   ```

3. **Start the backend server** (optional)
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```
   The backend will run on `http://localhost:3000`

4. **Start the frontend server**
   
   Option A: Using Python (simple)
   ```bash
   python -m http.server 8000
   ```
   
   Option B: Using Node.js (if you have http-server installed)
   ```bash
   npx http-server -p 8000
   ```

5. **Open in browser**
   - Navigate to `http://localhost:8000`
   - Start with the sign-in page or go directly to `app.html`

## 📁 Project Structure

```
WISE-Platform/
├── app.html              # Main application page
├── index.html            # Landing page
├── signin.html           # Sign in page
├── signout.html          # Sign out confirmation page
├── script.js             # Peer-to-peer video connection
├── app-enhanced.js       # ASL recognition and core features
├── ai-integration.js     # OpenAI API integration
├── free-ai-integration.js # Free AI (Hugging Face) integration
├── ai-chat-ui.js         # AI chat interface
├── voice-assistant.js    # Voice command system
├── translator-integration.js # Multi-language translation
├── room-manager.js       # Enhanced room management
├── api-client.js         # Frontend API client
├── backend-server.js     # Backend server (Node.js)
├── package.json          # Node.js dependencies
├── styles.css            # Main stylesheet
├── login.css             # Login page styles
└── ...                   # Other feature modules
```

## 🎯 Usage

### Basic ASL Recognition
1. Allow camera access when prompted
2. Sign letters/numbers in front of the camera
3. Detected text appears in the "Detected Text" panel
4. Use Format, Translate, or Speak buttons for text actions

### Video Chat (Create/Join Room)
1. Click "Create Room" to generate a room ID
2. Share the room ID with others
3. Others can join using "Join Room" with the room ID
4. Real-time video communication for ASL practice

### AI Features
1. Sign text using ASL
2. Click "Send to AI" or use the AI Chat panel
3. Get AI responses for chat, health, or sustainability queries
4. No API key required (uses free AI by default)

### Voice Assistant
1. Click "⚡ Features" → "🎤 Voice Assistant"
2. Click "Start Listening"
3. Speak commands like:
   - "Open settings"
   - "What time is it?"
   - "Calculate 5 plus 3"
   - "Open practice mode"

## 🔧 Configuration

### API Keys (Optional)
- **OpenAI API Key**: For premium AI features
  - Get one at https://platform.openai.com/api-keys
  - Set in Settings panel
  - If not set, free AI is used automatically

### Backend Configuration
Edit `backend-server.js` to configure:
- Port number (default: 3000)
- CORS settings
- File upload limits
- Database connection (if using database)

## 🌐 Browser Support

- **Chrome/Edge**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Limited support (some features may not work)
- **Mobile**: Limited support (camera access required)

## 📝 Notes

- **Camera Access**: Required for ASL recognition and video chat
- **Microphone**: Required for video chat audio
- **Internet**: Required for AI features, translation, and backend features
- **HTTPS**: Some features (camera, microphone) require HTTPS in production

## 🐛 Troubleshooting

### Camera not working
- Check browser permissions
- Ensure HTTPS in production
- Try a different browser

### Voice Assistant not recognizing commands
- Use Chrome or Edge browser
- Speak clearly and wait for "Listening..." status
- Check microphone permissions

### Translation speak button not working
- Ensure browser supports speech synthesis
- Check if text is translated first
- Try a different browser

### Room connection issues
- Check internet connection
- Verify room ID is correct
- Try creating a new room
- Check if backend server is running (if using backend)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License

## 🙏 Acknowledgments

- MediaPipe for hand tracking
- PeerJS for WebRTC
- OpenAI for AI capabilities
- Hugging Face for free AI models

---

**WISE** - Empowering communication through sign language education and technology.
