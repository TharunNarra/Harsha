# WISE Platform Setup Guide

## Quick Start (Frontend Only)

1. **Start the frontend server:**
   ```bash
   python -m http.server 8000
   ```

2. **Open in browser:**
   - Go to `http://localhost:8000`
   - Click "Try it!" or go to `signin.html`

3. **You're ready!** The app works without backend.

## Full Setup (With Backend)

### Step 1: Install Node.js
- Download from https://nodejs.org/
- Install Node.js (v14 or higher)

### Step 2: Install Dependencies
```bash
npm install
```

This installs:
- express (web server)
- socket.io (real-time communication)
- cors (cross-origin support)
- body-parser (request parsing)
- multer (file uploads)

### Step 3: Start Backend Server
```bash
npm start
```

Backend runs on `http://localhost:3000`

### Step 4: Start Frontend Server
Open a new terminal:
```bash
python -m http.server 8000
```

Frontend runs on `http://localhost:8000`

### Step 5: Access the Application
- Open `http://localhost:8000` in your browser
- The frontend will automatically connect to the backend

## Features That Require Backend

- **Room Management**: Server-side room creation/joining
- **Complaint Management**: Server-side storage
- **Flight Booking**: Server-side booking storage
- **Resume Analysis**: Server-side file processing
- **Statistics**: Server-side data aggregation

## Features That Work Without Backend

- **ASL Recognition**: Fully functional
- **Video Chat**: Uses PeerJS (peer-to-peer)
- **AI Chat**: Uses free AI (Hugging Face)
- **Translation**: Uses Google Translate
- **Voice Assistant**: Browser-based
- **Practice Mode**: Fully functional
- **All UI Features**: Fully functional

## Troubleshooting

### Backend won't start
- Check if port 3000 is available
- Run `npm install` again
- Check Node.js version: `node --version`

### Frontend can't connect to backend
- Ensure backend is running on port 3000
- Check browser console for errors
- App will work in "local mode" if backend unavailable

### Camera not working
- Allow camera permissions in browser
- Use HTTPS in production
- Try Chrome or Edge browser

## Production Deployment

### Frontend
- Deploy static files to any web server
- Ensure HTTPS for camera/microphone access

### Backend
- Deploy to Node.js hosting (Heroku, Railway, etc.)
- Set environment variables:
  - `PORT`: Server port (default: 3000)
- Update `api-client.js` baseURL to production URL

## Environment Variables

Create `.env` file (optional):
```
PORT=3000
NODE_ENV=production
```

