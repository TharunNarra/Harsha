// AI Chat UI Component
class AIChatUI {
  constructor() {
    this.isOpen = false;
    this.currentMode = 'chat';
    this.init();
  }

  init() {
    this.createChatInterface();
    this.attachEventListeners();
    window.aiIntegration.initialize();
  }

  createChatInterface() {
    // Create chat button
    const chatButton = document.createElement('button');
    chatButton.id = 'ai-chat-button';
    chatButton.className = 'button-32 ai-chat-button';
    chatButton.innerHTML = '🤖 AI Chat';
    chatButton.onclick = () => this.toggleChat();
    document.querySelector('.nav-items .input').appendChild(chatButton);

    // Create chat panel
    const chatPanel = document.createElement('div');
    chatPanel.id = 'ai-chat-panel';
    chatPanel.className = 'ai-chat-panel';
    chatPanel.innerHTML = `
      <div class="ai-chat-header">
        <h3>AI Assistant</h3>
        <div class="ai-mode-selector">
          <button class="mode-btn active" data-mode="chat">💬 Chat</button>
          <button class="mode-btn" data-mode="health">🏥 Health</button>
          <button class="mode-btn" data-mode="sustainability">🌱 Eco</button>
        </div>
        <button class="close-btn" onclick="window.aiChatUI.toggleChat()">×</button>
      </div>
      <div class="ai-chat-messages" id="ai-chat-messages"></div>
      <div class="ai-chat-input-area">
        <div class="asl-input-hint" id="asl-input-hint">
          <span>💡 Tip: Sign letters to build text, then click ✋ ASL button</span>
        </div>
        <div class="ai-input-wrapper">
          <input type="text" id="ai-chat-input" placeholder="Type or sign your message..." />
          <button id="ai-send-button" class="button-32 small">Send</button>
          <button id="ai-voice-button" class="button-32 small" title="Use ASL text">✋ ASL</button>
        </div>
        <div class="ai-quick-actions">
          <button class="quick-action-btn" data-action="sustainability-tip">🌱 Get Eco Tip</button>
          <button class="quick-action-btn" data-action="carbon-info">📊 Carbon Info</button>
          <button class="quick-action-btn" data-action="health-tip">💊 Health Tip</button>
        </div>
      </div>
      <div class="ai-chat-footer">
        <div id="carbon-display" class="carbon-display-inline"></div>
        <button class="button-32 small" onclick="window.aiChatUI.clearChat()">Clear</button>
        <button class="button-32 small" onclick="window.aiChatUI.openSettings()">⚙️ Settings</button>
      </div>
    `;
    document.body.appendChild(chatPanel);

    // Add welcome message
    const hasAPIKey = window.aiIntegration && window.aiIntegration.apiKey;
    const hasFreeAI = window.freeAI;
    
    if (hasAPIKey) {
      this.addMessage('assistant', 
        '👋 Hello! I\'m your AI assistant with Premium GPT-4 access.\n\n' +
        'I can help you with:\n' +
        '💬 General questions and conversations\n' +
        '🏥 Health information and wellness tips\n' +
        '🌱 Sustainability advice and eco-tips\n\n' +
        '💡 How to use:\n' +
        '• Type your question directly\n' +
        '• Or sign letters with ASL, then click ✋ ASL button\n' +
        '• Use quick action buttons for instant tips\n\n' +
        'How can I help you today?',
        'chat'
      );
    } else if (hasFreeAI) {
      this.addMessage('assistant', 
        '👋 Hello! I\'m your AI assistant.\n\n' +
        '🆓 You\'re using the FREE AI mode - no API key needed!\n\n' +
        'I can help you with:\n' +
        '💬 General questions and conversations\n' +
        '🏥 Health information and wellness tips\n' +
        '🌱 Sustainability advice and eco-tips\n\n' +
        '💡 How to use:\n' +
        '• Type your question directly\n' +
        '• Or sign letters with ASL, then click ✋ ASL button\n' +
        '• Use quick action buttons for instant tips\n\n' +
        '✨ For even more advanced AI features, you can add an OpenAI API key in Settings (optional).\n\n' +
        'How can I help you today?',
        'chat'
      );
    } else {
      this.addMessage('system',
        '👋 Welcome to AI Chat!\n\n' +
        '🆓 Free AI is available - no API key required!\n\n' +
        'The AI service is initializing. Please wait a moment...',
        'chat'
      );
    }
  }

  attachEventListeners() {
    // Mode selector
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.currentMode = e.target.dataset.mode;
        this.addMessage('system', `Switched to ${this.getModeName(this.currentMode)} mode`, this.currentMode);
      });
    });

    // Send button
    const sendBtn = document.getElementById('ai-send-button');
    const input = document.getElementById('ai-chat-input');
    
    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.sendMessage());
    }

    if (input) {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendMessage();
        }
      });
    }

    // ASL button - uses current text from text output
    const aslBtn = document.getElementById('ai-voice-button');
    if (aslBtn) {
      aslBtn.addEventListener('click', () => {
        const textOutput = document.getElementById('text-output');
        if (textOutput && textOutput.textContent.trim()) {
          const aslText = textOutput.textContent.trim();
          // Clean up ASL text (remove single letters that might be noise)
          const cleanText = aslText.replace(/\b(NA|Hi|i<3u)\b/gi, '').trim();
          if (cleanText && cleanText.length > 0) {
            input.value = cleanText;
            this.sendMessage();
          } else {
            this.addMessage('system', 
              '📝 Your signed text appears empty or contains only special signs.\n\n' +
              '💡 Tips:\n' +
              '• Sign multiple letters to build words\n' +
              '• Make sure your hand is clearly visible\n' +
              '• Check that letters are being detected in the banner above\n' +
              '• Try signing letters like "HELLO" or "HI"', 
              this.currentMode
            );
          }
        } else {
          this.addMessage('system', 
            '✋ No ASL text detected yet!\n\n' +
            '📝 To use ASL with AI:\n' +
            '1. Start signing letters (A-Z or 0-9)\n' +
            '2. Watch the text build in the bottom-left panel\n' +
            '3. Click the ✋ ASL button again\n\n' +
            '💡 Make sure:\n' +
            '• Your camera is on and working\n' +
            '• Your hand is clearly visible\n' +
            '• Letters are being detected (shown in red banner)', 
            this.currentMode
          );
        }
      });
      
      // Update ASL button state based on text availability
      this.updateASLButtonState();
      setInterval(() => this.updateASLButtonState(), 2000);
    }

    // Quick actions
    document.querySelectorAll('.quick-action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.handleQuickAction(e.target.dataset.action);
      });
    });

    // Listen for ASL text updates
    this.setupASLListener();
  }

  setupASLListener() {
    // Watch for text output changes
    const textOutput = document.getElementById('text-output');
    const hintEl = document.getElementById('asl-input-hint');
    
    if (textOutput) {
      const observer = new MutationObserver(() => {
        const aslText = textOutput.textContent.trim();
        const aslBtn = document.getElementById('ai-voice-button');
        
        // Update hint
        if (hintEl) {
          if (aslText.length > 0) {
            hintEl.innerHTML = `<span style="color: #a1e8af;">✅ ASL text ready: "${aslText}" - Click ✋ ASL to use</span>`;
          } else {
            hintEl.innerHTML = `<span>💡 Tip: Sign letters to build text, then click ✋ ASL button</span>`;
          }
        }
        
        // Update ASL button
        if (aslBtn) {
          if (aslText.length > 0) {
            aslBtn.style.background = '#a1e8af';
            aslBtn.style.color = '#000';
            aslBtn.title = `Use ASL text: "${aslText}"`;
          } else {
            aslBtn.style.background = '';
            aslBtn.style.color = '';
            aslBtn.title = 'Sign some letters first';
          }
        }
        
        // Auto-suggest using ASL text if chat is open
        if (this.isOpen && aslText.length > 0) {
          const input = document.getElementById('ai-chat-input');
          if (input && !input.value) {
            input.placeholder = `ASL text ready: "${aslText}" - Click ✋ ASL button to use`;
          }
        }
      });
      observer.observe(textOutput, { childList: true, characterData: true, subtree: true });
    }
  }

  async sendMessage() {
    const input = document.getElementById('ai-chat-input');
    const message = input?.value.trim();
    
    if (!message) return;

    // Determine which AI service to use
    let useFreeAI = !window.aiIntegration || !window.aiIntegration.apiKey;
    let aiService = useFreeAI ? window.freeAI : window.aiIntegration;
    
    if (!aiService) {
      this.addMessage('system', 
        '⚠️ AI service is initializing. Please wait a moment and try again.',
        this.currentMode
      );
      return;
    }

    // Add user message
    this.addMessage('user', message, this.currentMode);
    input.value = '';
    input.placeholder = 'AI is thinking...';

    // Show loading with service indicator
    const hasAPIKey = window.aiIntegration && window.aiIntegration.apiKey;
    const serviceName = hasAPIKey ? '🤖 Premium AI' : '🆓 Free AI';
    const loadingId = this.addMessage('assistant', `🤔 ${serviceName} is thinking...`, this.currentMode, true);

    try {
      // Process with AI (try premium first, fallback to free)
      let response;
      if (!useFreeAI && window.aiIntegration && window.aiIntegration.apiKey) {
        // Try premium AI first
        response = await window.aiIntegration.processASLText(message, this.currentMode);
        
        // If premium fails with quota error or useFreeAI flag, switch to free
        if (response.error && (response.useFreeAI || response.quotaError)) {
          this.addMessage('system', 
            '🔄 Premium AI unavailable. Switching to free AI...',
            this.currentMode
          );
          useFreeAI = true;
          aiService = window.freeAI;
          response = await aiService.processASLText(message, this.currentMode);
        }
      } else {
        // Use free AI directly
        response = await aiService.processASLText(message, this.currentMode);
      }
      
      // Remove loading message
      this.removeMessage(loadingId);

      if (response.error) {
        // If free AI fails, show helpful message
        if (useFreeAI && response.fallback) {
          this.addMessage('assistant', response.message, this.currentMode);
        } else if (response.quotaError) {
          this.addMessage('assistant', response.message, this.currentMode);
          this.addMessage('system', 
            '💡 Your OpenAI API quota has been exceeded. The free AI is now active and working great! You can continue using all features without any API key.',
            this.currentMode
          );
        } else {
          this.addMessage('assistant', `❌ ${response.message}`, this.currentMode);
        }
      } else {
        // Show response with source indicator
        let responseText = response.message;
        if (response.source === 'local') {
          responseText += '\n\n💡 *Using intelligent local responses*';
        } else if (response.source === 'huggingface') {
          responseText += '\n\n🆓 *Powered by free AI*';
        } else if (response.source === 'openai') {
          responseText += '\n\n✨ *Powered by premium AI*';
        }
        this.addMessage('assistant', responseText, this.currentMode);
      }
    } catch (error) {
      this.removeMessage(loadingId);
      
      // Try free AI as fallback
      if (!useFreeAI && window.freeAI) {
        this.addMessage('system', 
          '⚠️ Premium AI error. Switching to free AI...',
          this.currentMode
        );
        try {
          const freeResponse = await window.freeAI.processASLText(message, this.currentMode);
          if (!freeResponse.error) {
            this.addMessage('assistant', freeResponse.message + '\n\n🆓 *Using free AI*', this.currentMode);
            return;
          }
        } catch (freeError) {
          // Fall through to error message
        }
      }
      
      this.addMessage('assistant', `❌ Error: ${error.message}`, this.currentMode);
      this.addMessage('system', 
        '🔧 Troubleshooting:\n' +
        '• Check your internet connection\n' +
        '• The AI service may be temporarily unavailable\n' +
        '• Try again in a moment\n' +
        '• Free AI is always available as backup',
        this.currentMode
      );
    }

    input.placeholder = 'Type or sign your message...';
  }

  async handleQuickAction(action) {
    // Use free AI if no API key
    const useFreeAI = !window.aiIntegration || !window.aiIntegration.apiKey;
    const aiService = useFreeAI ? window.freeAI : window.aiIntegration;

    switch (action) {
      case 'sustainability-tip':
        const tip = window.aiIntegration.getRandomSustainabilityTip();
        this.addMessage('assistant', `🌱 Sustainability Tip:\n\n${tip}\n\n💡 Want more? Ask me about sustainability!`, 'sustainability');
        break;
      
      case 'carbon-info':
        const daily = window.aiIntegration.getDailyCarbonFootprint();
        const weekly = window.aiIntegration.getWeeklyCarbonFootprint();
        this.addMessage('assistant', 
          `📊 Your Carbon Footprint:\n\n` +
          `📅 Today: ${(daily * 1000).toFixed(2)}g CO₂\n` +
          `📆 This Week: ${(weekly * 1000).toFixed(2)}g CO₂\n\n` +
          `💡 Tips to reduce:\n` +
          `• Use public transport or bike\n` +
          `• Reduce energy consumption\n` +
          `• Choose local and seasonal food\n` +
          `• Recycle and reuse items\n` +
          `• Use energy-efficient appliances`, 
          'sustainability'
        );
        break;
      
      case 'health-tip':
        this.addMessage('assistant', '💊 Getting a health tip...', 'health', true);
        const healthResponse = await aiService.healthBotQuery('Give me a general health tip');
        const loadingMsg = document.querySelector('.ai-message.loading');
        if (loadingMsg) loadingMsg.remove();
        
        if (!healthResponse.error) {
          let tipText = healthResponse.message;
          if (healthResponse.source === 'local') {
            tipText += '\n\n💡 *Using local health information*';
          }
          this.addMessage('assistant', tipText, 'health');
        } else {
          this.addMessage('assistant', `❌ ${healthResponse.message}`, 'health');
        }
        break;
    }
  }

  updateASLButtonState() {
    const aslBtn = document.getElementById('ai-voice-button');
    const textOutput = document.getElementById('text-output');
    if (aslBtn && textOutput) {
      const hasText = textOutput.textContent.trim().length > 0;
      if (hasText) {
        aslBtn.title = `Use ASL text: "${textOutput.textContent.trim()}"`;
        aslBtn.style.opacity = '1';
        aslBtn.style.cursor = 'pointer';
      } else {
        aslBtn.title = 'Sign some letters first to build text';
        aslBtn.style.opacity = '0.6';
      }
    }
  }

  addMessage(role, content, mode, isLoading = false) {
    const messagesContainer = document.getElementById('ai-chat-messages');
    if (!messagesContainer) return null;

    const messageId = `msg-${Date.now()}-${Math.random()}`;
    const messageDiv = document.createElement('div');
    messageDiv.id = messageId;
    messageDiv.className = `ai-message ai-message-${role} ${isLoading ? 'loading' : ''}`;
    
    const modeIcon = this.getModeIcon(mode);
    messageDiv.innerHTML = `
      <div class="ai-message-header">
        <span class="ai-message-role">${role === 'user' ? 'You' : role === 'assistant' ? `${modeIcon} AI Assistant` : 'ℹ️ System'}</span>
        <span class="ai-message-time">${new Date().toLocaleTimeString()}</span>
      </div>
      <div class="ai-message-content">${this.formatMessage(content)}</div>
    `;

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    return messageId;
  }

  removeMessage(messageId) {
    const message = document.getElementById(messageId);
    if (message) {
      message.remove();
    }
  }

  formatMessage(content) {
    // Convert markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>')
      .replace(/`(.*?)`/g, '<code>$1</code>');
  }

  getModeIcon(mode) {
    const icons = {
      chat: '💬',
      health: '🏥',
      sustainability: '🌱'
    };
    return icons[mode] || '💬';
  }

  getModeName(mode) {
    const names = {
      chat: 'General Chat',
      health: 'Health Assistant',
      sustainability: 'Sustainability Expert'
    };
    return names[mode] || 'Chat';
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    const panel = document.getElementById('ai-chat-panel');
    if (panel) {
      panel.style.display = this.isOpen ? 'flex' : 'none';
    }
  }

  clearChat() {
    const messagesContainer = document.getElementById('ai-chat-messages');
    if (messagesContainer) {
      messagesContainer.innerHTML = '';
      window.aiIntegration.clearHistory();
      this.addMessage('assistant', 'Chat cleared. How can I help you?', this.currentMode);
    }
  }

  openSettings() {
    // Open main settings and focus on API key
    const settingsPanel = document.getElementById('settings-panel');
    if (settingsPanel) {
      window.toggleSettings();
      setTimeout(() => {
        const apiKeyInput = document.getElementById('api-key-input');
        if (apiKeyInput) {
          apiKeyInput.focus();
        }
      }, 100);
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (window.aiIntegration) {
      window.aiChatUI = new AIChatUI();
    } else {
      // Wait for ai-integration.js to load
      setTimeout(() => {
        if (window.aiIntegration) {
          window.aiChatUI = new AIChatUI();
        }
      }, 100);
    }
  });
} else {
  // DOM already loaded
  if (window.aiIntegration) {
    window.aiChatUI = new AIChatUI();
  } else {
    setTimeout(() => {
      if (window.aiIntegration) {
        window.aiChatUI = new AIChatUI();
      }
    }, 100);
  }
}

