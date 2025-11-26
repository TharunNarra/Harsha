// AI Integration Module - ChatGPT, Health Bot, and Sustainability Features
class AIIntegration {
  constructor() {
    this.apiKey = localStorage.getItem('openai_api_key') || '';
    this.currentMode = 'chat'; // 'chat', 'health', 'sustainability'
    this.conversationHistory = [];
    this.carbonFootprint = this.loadCarbonFootprint();
    this.healthData = this.loadHealthData();
    this.sustainabilityTips = [];
  }

  // Initialize AI services
  async initialize() {
    this.loadSustainabilityTips();
    this.updateCarbonDisplay();
  }

  // ChatGPT Integration
  async chatWithGPT(message, mode = 'chat') {
    if (!this.apiKey) {
      return {
        error: true,
        message: 'No API key set. Using free AI instead.',
        useFreeAI: true
      };
    }

    try {
      const systemPrompt = this.getSystemPrompt(mode);
      const messages = [
        { role: 'system', content: systemPrompt },
        ...this.conversationHistory.slice(-10), // Last 10 messages for context
        { role: 'user', content: message }
      ];

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: messages,
          temperature: 0.7,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || 'API request failed';
        
        // Check for quota/billing errors
        if (errorMessage.includes('quota') || errorMessage.includes('billing') || errorMessage.includes('exceeded')) {
          return {
            error: true,
            message: 'API quota exceeded. Automatically switching to free AI.',
            useFreeAI: true,
            quotaError: true
          };
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      // Save to conversation history
      this.conversationHistory.push(
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      );

      // Track carbon footprint for API calls
      this.addCarbonFootprint('api_call', 0.001); // ~1g CO2 per API call

      return {
        error: false,
        message: aiResponse,
        mode: mode,
        source: 'openai'
      };
    } catch (error) {
      console.error('ChatGPT Error:', error);
      return {
        error: true,
        message: 'Premium AI unavailable. Using free AI instead.',
        useFreeAI: true
      };
    }
  }

  // Health Bot - Specialized medical assistant
  async healthBotQuery(query) {
    const healthPrompt = `You are a helpful health assistant. Provide general health information, but always remind users to consult healthcare professionals for medical advice. Be empathetic and clear.`;
    
    const enhancedQuery = `[HEALTH QUERY] ${query}\n\nPlease provide helpful health information, but remind the user to consult a healthcare professional for medical advice.`;
    
    return await this.chatWithGPT(enhancedQuery, 'health');
  }

  // Sustainability Bot
  async sustainabilityQuery(query) {
    const sustainabilityPrompt = `You are a sustainability expert. Provide eco-friendly tips, carbon footprint information, and environmental advice. Help users make more sustainable choices.`;
    
    const enhancedQuery = `[SUSTAINABILITY QUERY] ${query}\n\nProvide practical sustainability advice and eco-friendly tips.`;
    
    const response = await this.chatWithGPT(enhancedQuery, 'sustainability');
    
    // Extract and save sustainability tips
    if (!response.error) {
      this.extractSustainabilityTips(response.message);
    }
    
    return response;
  }

  // Get system prompts for different modes
  getSystemPrompt(mode) {
    const prompts = {
      chat: 'You are a helpful AI assistant integrated with WISE (Well-being Inclusion Sign-language Education), an ASL recognition and education platform. Be friendly, concise, and helpful.',
      health: 'You are a health assistant. Provide general health information but always remind users to consult healthcare professionals for medical advice. Be empathetic, clear, and never provide diagnoses.',
      sustainability: 'You are a sustainability expert. Provide eco-friendly tips, carbon footprint information, and environmental advice. Help users make more sustainable choices. Be practical and actionable.'
    };
    return prompts[mode] || prompts.chat;
  }

  // Carbon Footprint Tracking
  addCarbonFootprint(activity, co2Kg) {
    const today = new Date().toISOString().split('T')[0];
    if (!this.carbonFootprint[today]) {
      this.carbonFootprint[today] = { total: 0, activities: [] };
    }
    this.carbonFootprint[today].total += co2Kg;
    this.carbonFootprint[today].activities.push({
      activity,
      co2: co2Kg,
      timestamp: new Date().toISOString()
    });
    this.saveCarbonFootprint();
    this.updateCarbonDisplay();
  }

  getDailyCarbonFootprint() {
    const today = new Date().toISOString().split('T')[0];
    return this.carbonFootprint[today]?.total || 0;
  }

  getWeeklyCarbonFootprint() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    let total = 0;
    for (const [date, data] of Object.entries(this.carbonFootprint)) {
      if (new Date(date) >= weekAgo) {
        total += data.total;
      }
    }
    return total;
  }

  loadCarbonFootprint() {
    try {
      const saved = localStorage.getItem('carbon_footprint');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }

  saveCarbonFootprint() {
    localStorage.setItem('carbon_footprint', JSON.stringify(this.carbonFootprint));
  }

  updateCarbonDisplay() {
    const daily = this.getDailyCarbonFootprint();
    const weekly = this.getWeeklyCarbonFootprint();
    const carbonDisplay = document.getElementById('carbon-display');
    if (carbonDisplay) {
      carbonDisplay.innerHTML = `
        <div class="carbon-stat">
          <span class="carbon-label">Today:</span>
          <span class="carbon-value">${(daily * 1000).toFixed(2)}g CO₂</span>
        </div>
        <div class="carbon-stat">
          <span class="carbon-label">This Week:</span>
          <span class="carbon-value">${(weekly * 1000).toFixed(2)}g CO₂</span>
        </div>
      `;
    }
  }

  // Sustainability Tips
  loadSustainabilityTips() {
    this.sustainabilityTips = [
      "Use public transportation or bike instead of driving",
      "Reduce meat consumption - try meatless Mondays",
      "Use reusable water bottles and shopping bags",
      "Turn off lights and electronics when not in use",
      "Choose energy-efficient appliances",
      "Reduce, reuse, recycle - in that order!",
      "Support local and seasonal food",
      "Plant trees or support reforestation",
      "Use cold water for laundry when possible",
      "Unplug chargers when not in use"
    ];
  }

  getRandomSustainabilityTip() {
    return this.sustainabilityTips[Math.floor(Math.random() * this.sustainabilityTips.length)];
  }

  extractSustainabilityTips(text) {
    // Simple extraction - look for numbered or bulleted tips
    const tips = text.match(/(?:^|\n)[•\-\d+\.]\s*([^\n]+)/g);
    if (tips) {
      tips.forEach(tip => {
        const cleanTip = tip.replace(/^[•\-\d+\.]\s*/, '').trim();
        if (cleanTip && !this.sustainabilityTips.includes(cleanTip)) {
          this.sustainabilityTips.push(cleanTip);
        }
      });
    }
  }

  // Health Data Tracking
  loadHealthData() {
    try {
      const saved = localStorage.getItem('health_data');
      return saved ? JSON.parse(saved) : { reminders: [], logs: [] };
    } catch {
      return { reminders: [], logs: [] };
    }
  }

  saveHealthData() {
    localStorage.setItem('health_data', JSON.stringify(this.healthData));
  }

  addHealthReminder(reminder) {
    this.healthData.reminders.push({
      ...reminder,
      id: Date.now(),
      createdAt: new Date().toISOString()
    });
    this.saveHealthData();
  }

  // Process ASL text and send to AI
  async processASLText(aslText, mode = 'chat') {
    if (!aslText || aslText.trim() === '') {
      return { error: true, message: 'No text to process' };
    }

    // Clean up ASL text (remove "NA", etc.)
    const cleanText = aslText.replace(/\b(NA|Hi|i<3u)\b/gi, '').trim();
    if (!cleanText) {
      return { error: true, message: 'Please sign a valid letter or word' };
    }

    // Determine mode based on keywords
    let detectedMode = mode;
    const lowerText = cleanText.toLowerCase();
    if (lowerText.includes('health') || lowerText.includes('sick') || lowerText.includes('pain') || lowerText.includes('doctor')) {
      detectedMode = 'health';
    } else if (lowerText.includes('sustain') || lowerText.includes('carbon') || lowerText.includes('eco') || lowerText.includes('green')) {
      detectedMode = 'sustainability';
    }

    // Send to appropriate AI
    let response;
    switch (detectedMode) {
      case 'health':
        response = await this.healthBotQuery(cleanText);
        break;
      case 'sustainability':
        response = await this.sustainabilityQuery(cleanText);
        break;
      default:
        response = await this.chatWithGPT(cleanText, 'chat');
        break;
    }
    
    // If premium AI fails, suggest using free AI
    if (response.error && response.useFreeAI && window.freeAI) {
      // Don't automatically switch here - let the UI handle it
      // This allows the UI to show the error and then switch
      return response;
    }
    
    return response;
  }

  // Set API key
  setAPIKey(key) {
    this.apiKey = key;
    localStorage.setItem('openai_api_key', key);
  }

  // Clear conversation history
  clearHistory() {
    this.conversationHistory = [];
  }
}

// Global instance - initialize immediately
window.aiIntegration = new AIIntegration();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.aiIntegration.initialize();
  });
} else {
  window.aiIntegration.initialize();
}

