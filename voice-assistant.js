// Alexa-like Voice Assistant - No API Key Required
class VoiceAssistant {
  constructor() {
    this.isListening = false;
    this.recognition = null;
    this.synthesis = null;
    this.commands = this.loadCommands();
    this.init();
  }

  init() {
    this.initSpeechRecognition();
    this.initSpeechSynthesis();
    this.createUI();
  }

  initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false; // Changed to false for better recognition
      this.recognition.interimResults = true; // Show interim results
      this.recognition.lang = 'en-US';
      this.recognition.maxAlternatives = 3; // Get multiple alternatives
      
      this.recognition.onstart = () => {
        this.isListening = true;
        document.getElementById('assistant-status').textContent = 'Listening... Speak now!';
        document.getElementById('assistant-avatar').classList.add('listening');
        document.getElementById('listening-indicator').style.display = 'block';
      };
      
      this.recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Update status with interim results
        if (interimTranscript) {
          document.getElementById('assistant-status').textContent = `Hearing: "${interimTranscript}"`;
        }
        
        // Process final transcript
        if (finalTranscript.trim()) {
          this.processCommand(finalTranscript.trim());
        }
      };
      
      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        let errorMsg = 'Speech recognition error';
        if (event.error === 'no-speech') {
          errorMsg = 'No speech detected. Please try again.';
        } else if (event.error === 'audio-capture') {
          errorMsg = 'Microphone not found. Please check your microphone.';
        } else if (event.error === 'not-allowed') {
          errorMsg = 'Microphone permission denied. Please allow microphone access.';
        }
        this.showNotification(errorMsg, 'error');
        this.stopListening();
      };
      
      this.recognition.onend = () => {
        if (this.isListening) {
          setTimeout(() => {
            try {
              this.recognition.start();
            } catch (e) {
              this.isListening = false;
              this.stopListening();
              this.showNotification('Restart microphone permission to continue voice mode.', 'warning');
            }
          }, 400);
        }
      };
    } else {
      this.showNotification('Speech recognition not supported. Please use Chrome or Edge browser.', 'error');
    }
  }

  initSpeechSynthesis() {
    if ('speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
    }
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'voice-assistant-panel';
    panel.className = 'feature-panel voice-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>🎤 Voice Assistant</h2>
        <button class="close-panel" onclick="window.voiceAssistant.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="assistant-avatar">
          <div class="avatar-circle" id="assistant-avatar">
            <div class="avatar-icon">🎤</div>
          </div>
          <div class="listening-indicator" id="listening-indicator" style="display: none;">
            <div class="pulse-ring"></div>
            <div class="pulse-ring"></div>
            <div class="pulse-ring"></div>
          </div>
        </div>
        
        <div class="assistant-status" id="assistant-status">
          Click to start listening
        </div>
        
        <div class="voice-controls">
          <button class="voice-btn large" id="listen-btn" onclick="window.voiceAssistant.toggleListening()">
            <span class="btn-icon">🎤</span>
            <span class="btn-text">Start Listening</span>
          </button>
          <button class="voice-btn" onclick="window.voiceAssistant.speak('Hello! How can I help you?')">
            <span class="btn-icon">🔊</span>
            <span>Test Voice</span>
          </button>
        </div>
        
        <div class="command-history" id="command-history"></div>
        
        <div class="available-commands">
          <h4>Available Commands</h4>
          <div class="commands-list" id="commands-list"></div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    this.updateCommandsList();
  }

  toggleListening() {
    if (!this.recognition) {
      this.showNotification('Speech recognition not supported in this browser', 'error');
      return;
    }
    
    if (this.isListening) {
      this.stopListening();
    } else {
      this.startListening();
    }
  }

  startListening() {
    if (!this.recognition) {
      this.showNotification('Speech recognition not available. Please use Chrome or Edge browser.', 'error');
      return;
    }
    
    try {
      this.recognition.start();
      this.isListening = true;
      document.getElementById('listen-btn').innerHTML = `
        <span class="btn-icon">⏹️</span>
        <span class="btn-text">Stop Listening</span>
      `;
      document.getElementById('listening-indicator').style.display = 'block';
      document.getElementById('assistant-status').textContent = 'Listening... Speak your command!';
      document.getElementById('assistant-avatar').classList.add('listening');
      this.showNotification('Voice assistant is listening... Speak clearly!', 'info');
    } catch (error) {
      if (error.message.includes('already started')) {
        // Already listening, ignore
      } else {
        console.error('Error starting recognition:', error);
        this.showNotification('Error starting voice recognition. Please try again.', 'error');
        this.isListening = false;
      }
    }
  }

  stopListening() {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore stop errors
      }
    }
    document.getElementById('listen-btn').innerHTML = `
      <span class="btn-icon">🎤</span>
      <span class="btn-text">Start Listening</span>
    `;
    document.getElementById('listening-indicator').style.display = 'none';
    document.getElementById('assistant-status').textContent = 'Click to start listening';
    document.getElementById('assistant-avatar').classList.remove('listening');
  }

  processCommand(transcript) {
    const command = transcript.toLowerCase().trim();
    this.addToHistory(command, 'user');
    
    let response = this.handleCommand(command);
    this.speak(response);
    this.addToHistory(response, 'assistant');
  }

  handleCommand(command) {
    const lowerCommand = command.toLowerCase().trim();
    
    // Improved command matching with fuzzy matching
    const commands = {
      // Settings
      'settings': () => { window.toggleSettings(); return 'Opening settings panel...'; },
      'setting': () => { window.toggleSettings(); return 'Opening settings panel...'; },
      'options': () => { window.toggleSettings(); return 'Opening settings panel...'; },
      
      // Practice
      'practice': () => { window.togglePracticeMode(); return 'Opening practice mode...'; },
      'practice mode': () => { window.togglePracticeMode(); return 'Opening practice mode...'; },
      
      // Statistics
      'statistics': () => { if (window.advancedFeatures) window.advancedFeatures.toggleStats(); return 'Opening statistics dashboard...'; },
      'stats': () => { if (window.advancedFeatures) window.advancedFeatures.toggleStats(); return 'Opening statistics dashboard...'; },
      'stat': () => { if (window.advancedFeatures) window.advancedFeatures.toggleStats(); return 'Opening statistics dashboard...'; },
      
      // AI Chat
      'ai chat': () => { if (window.aiChatUI) window.aiChatUI.toggleChat(); return 'Opening AI chat...'; },
      'chat': () => { if (window.aiChatUI) window.aiChatUI.toggleChat(); return 'Opening AI chat...'; },
      
      // Resume
      'resume': () => { if (window.resumeAnalyzer) window.resumeAnalyzer.toggle(); return 'Opening resume analyzer...'; },
      'analyze resume': () => { if (window.resumeAnalyzer) window.resumeAnalyzer.toggle(); return 'Opening resume analyzer...'; },
      
      // Interview
      'interview': () => { if (window.mockInterview) window.mockInterview.toggle(); return 'Opening mock interview...'; },
      'mock interview': () => { if (window.mockInterview) window.mockInterview.toggle(); return 'Opening mock interview...'; },
      
      // Test
      'test': () => { if (window.mockTest) window.mockTest.toggle(); return 'Opening mock test...'; },
      'mock test': () => { if (window.mockTest) window.mockTest.toggle(); return 'Opening mock test...'; },
      
      // Translator
      'translator': () => { if (window.translator) window.translator.toggle(); return 'Opening translator...'; },
      'translate': () => { if (window.translator) window.translator.toggle(); return 'Opening translator...'; },
      
      // Complaints
      'complaint': () => { if (window.complaintMgmt) window.complaintMgmt.toggle(); return 'Opening complaint management...'; },
      'complaints': () => { if (window.complaintMgmt) window.complaintMgmt.toggle(); return 'Opening complaint management...'; },
      
      // Flight
      'flight': () => { if (window.flightBooking) window.flightBooking.toggle(); return 'Opening flight booking...'; },
      'book flight': () => { if (window.flightBooking) window.flightBooking.toggle(); return 'Opening flight booking...'; },
    };
    
    // Check for exact or partial matches
    for (const [key, handler] of Object.entries(commands)) {
      if (lowerCommand.includes(key)) {
        try {
          return handler();
        } catch (e) {
          return `Error: ${e.message}`;
        }
      }
    }
    
    // Time and date
    if (lowerCommand.match(/\b(time|what time|current time)\b/)) {
      return `The current time is ${new Date().toLocaleTimeString()}`;
    }
    if (lowerCommand.match(/\b(date|what date|today|current date)\b/)) {
      return `Today's date is ${new Date().toLocaleDateString()}`;
    }
    
    // Calculator - improved pattern matching
    const calcMatch = lowerCommand.match(/(\d+)\s*([+\-*/]|plus|minus|times|divided by)\s*(\d+)/);
    if (calcMatch) {
      try {
        let num1 = parseInt(calcMatch[1]);
        let op = calcMatch[2];
        let num2 = parseInt(calcMatch[3]);
        
        // Convert words to operators
        if (op === 'plus') op = '+';
        else if (op === 'minus') op = '-';
        else if (op === 'times') op = '*';
        else if (op === 'divided by') op = '/';
        
        const result = eval(`${num1} ${op} ${num2}`);
        return `The answer is ${result}`;
      } catch {
        return 'I could not calculate that.';
      }
    }
    
    // Simple math expressions
    const mathMatch = lowerCommand.match(/(\d+)\s*([+\-*/])\s*(\d+)/);
    if (mathMatch) {
      try {
        const result = eval(mathMatch[0]);
        return `The answer is ${result}`;
      } catch {
        return 'I could not calculate that.';
      }
    }
    
    // Greetings
    if (lowerCommand.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/)) {
      return 'Hello! How can I help you today? You can say "open settings", "what time is it", or "help" for more options.';
    }
    
    // Help
    if (lowerCommand.match(/\b(help|what can you do|commands|options)\b/)) {
      return 'I can help you with:\n• Opening features (say "open settings", "open practice")\n• Time and date (say "what time is it")\n• Calculations (say "calculate 5 plus 3")\n• Navigation (say "open statistics")\n\nTry saying "open settings" to get started!';
    }
    
    // Stop/Exit
    if (lowerCommand.match(/\b(stop|exit|quit|close|turn off)\b/)) {
      this.stopListening();
      return 'Voice assistant stopped. Say "start listening" to resume.';
    }
    
    // Clear text
    if (lowerCommand.match(/\b(clear|clear text|delete text)\b/)) {
      if (window.clearText) {
        window.clearText();
        return 'Text cleared.';
      }
    }
    
    // Default response with suggestions
    return `I heard: "${command}". I can help you with:\n• Opening features (settings, practice, statistics)\n• Time and date queries\n• Basic calculations\n• Navigation commands\n\nTry saying "help" for a list of commands.`;
  }

  speak(text) {
    if (!this.synthesis) {
      this.showNotification('Speech synthesis not supported', 'error');
      return;
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    this.synthesis.speak(utterance);
  }

  addToHistory(text, type) {
    const history = document.getElementById('command-history');
    const item = document.createElement('div');
    item.className = `history-item ${type}`;
    item.innerHTML = `
      <div class="history-icon">${type === 'user' ? '👤' : '🤖'}</div>
      <div class="history-text">${text}</div>
    `;
    history.insertBefore(item, history.firstChild);
    
    // Keep only last 10 items
    while (history.children.length > 10) {
      history.removeChild(history.lastChild);
    }
  }

  updateCommandsList() {
    const list = document.getElementById('commands-list');
    const commands = [
      { cmd: 'Open settings', desc: 'Opens the settings panel' },
      { cmd: 'What time is it?', desc: 'Tells you the current time' },
      { cmd: 'What is the date?', desc: 'Tells you today\'s date' },
      { cmd: 'Calculate 5 + 3', desc: 'Performs basic calculations' },
      { cmd: 'Open practice mode', desc: 'Opens practice mode' },
      { cmd: 'Show statistics', desc: 'Opens statistics dashboard' },
      { cmd: 'Stop', desc: 'Stops listening' }
    ];
    
    list.innerHTML = commands.map(c => `
      <div class="command-item">
        <div class="command-cmd">"${c.cmd}"</div>
        <div class="command-desc">${c.desc}</div>
      </div>
    `).join('');
  }

  loadCommands() {
    return [];
  }

  toggle() {
    const panel = document.getElementById('voice-assistant-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.voiceAssistant = new VoiceAssistant();

