// Free AI Integration - No API Key Required
// Uses Hugging Face Inference API and other free services

class FreeAIIntegration {
  constructor() {
    this.currentMode = 'chat';
    this.conversationHistory = [];
    this.carbonFootprint = this.loadCarbonFootprint();
    this.healthData = this.loadHealthData();
    this.sustainabilityTips = [];
    this.useHuggingFace = true; // Primary service
    this.fallbackServices = ['huggingface', 'local']; // Fallback order
  }

  async initialize() {
    this.loadSustainabilityTips();
    this.updateCarbonDisplay();
    // Test Hugging Face availability
    await this.testHuggingFace();
  }

  // Test Hugging Face API availability
  async testHuggingFace() {
    try {
      // Test with a simple request
      const testResponse = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: "Hello",
          parameters: { max_length: 50 }
        })
      });
      return testResponse.ok;
    } catch {
      return false;
    }
  }

  // Main chat function - tries multiple free services
  async chatWithAI(message, mode = 'chat') {
    const systemPrompt = this.getSystemPrompt(mode);
    
    // Try Hugging Face first (free, no API key needed)
    try {
      const response = await this.chatWithHuggingFace(message, mode);
      if (response && !response.error) {
        this.addToHistory(message, response.message, mode);
        this.addCarbonFootprint('ai_call', 0.0005); // Lower carbon for free API
        return response;
      }
    } catch (error) {
      console.log('Hugging Face failed, trying fallback...', error);
    }

    // Fallback to local rule-based responses
    return this.getLocalAIResponse(message, mode);
  }

  // Hugging Face Inference API (Free, no API key required)
  async chatWithHuggingFace(message, mode) {
    // Use different models based on mode
    const models = {
      chat: 'microsoft/DialoGPT-medium',
      health: 'facebook/blenderbot-400M-distill',
      sustainability: 'microsoft/DialoGPT-medium'
    };

    const model = models[mode] || models.chat;
    
    try {
      const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: {
            past_user_inputs: this.conversationHistory.slice(-5).filter(m => m.role === 'user').map(m => m.content),
            generated_responses: this.conversationHistory.slice(-5).filter(m => m.role === 'assistant').map(m => m.content),
            text: message
          },
          parameters: {
            max_length: 200,
            temperature: 0.7,
            return_full_text: false
          }
        })
      });

      if (!response.ok) {
        // If model is loading, wait and retry
        if (response.status === 503) {
          const data = await response.json();
          if (data.estimated_time) {
            await new Promise(resolve => setTimeout(resolve, data.estimated_time * 1000));
            return await this.chatWithHuggingFace(message, mode);
          }
        }
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();
      let aiResponse = '';
      
      if (Array.isArray(data) && data[0] && data[0].generated_text) {
        aiResponse = data[0].generated_text;
      } else if (data.generated_text) {
        aiResponse = data.generated_text;
      } else if (typeof data === 'string') {
        aiResponse = data;
      } else {
        aiResponse = JSON.stringify(data);
      }

      // Clean up response
      aiResponse = this.cleanResponse(aiResponse, message);

      // Save to conversation history
      this.conversationHistory.push(
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      );

      // Keep history manageable
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      return {
        error: false,
        message: aiResponse,
        mode: mode,
        source: 'huggingface'
      };
    } catch (error) {
      console.error('Hugging Face Error:', error);
      return {
        error: true,
        message: 'Free AI service temporarily unavailable. Using local responses.',
        fallback: true
      };
    }
  }

  // Local rule-based AI (fallback when APIs are unavailable)
  getLocalAIResponse(message, mode) {
    const lowerMessage = message.toLowerCase();
    
    // Mode-specific responses
    if (mode === 'health') {
      return this.getHealthResponse(lowerMessage);
    } else if (mode === 'sustainability') {
      return this.getSustainabilityResponse(lowerMessage);
    } else {
      return this.getGeneralResponse(lowerMessage);
    }
  }

  getGeneralResponse(message) {
    // Greetings
    if (message.match(/\b(hi|hello|hey|greetings)\b/)) {
      return {
        error: false,
        message: "Hello! I'm your AI assistant. I can help you with questions, health information, and sustainability tips. How can I assist you today?",
        source: 'local'
      };
    }

    // Questions
    if (message.match(/\b(what|how|why|when|where|who)\b/)) {
      if (message.includes('weather')) {
        return {
          error: false,
          message: "I don't have access to real-time weather data, but I'd recommend checking a weather app or website for current conditions in your area.",
          source: 'local'
        };
      }
      if (message.includes('time')) {
        return {
          error: false,
          message: `The current time is approximately ${new Date().toLocaleTimeString()}.`,
          source: 'local'
        };
      }
      return {
        error: false,
        message: "That's an interesting question! While I'm using a local response system, I'd be happy to help. Could you provide more details about what you'd like to know?",
        source: 'local'
      };
    }

    // Help requests
    if (message.match(/\b(help|assist|support)\b/)) {
      return {
        error: false,
        message: "I'm here to help! I can assist with:\n\n💬 General questions and conversations\n🏥 Health information and wellness tips\n🌱 Sustainability advice and eco-friendly tips\n\nWhat would you like to know?",
        source: 'local'
      };
    }

    // Default response
    return {
      error: false,
      message: `I understand you're asking about "${message}". While I'm operating in local mode, I can provide general information. For more detailed responses, the AI service may be available shortly. How else can I help you?`,
      source: 'local'
    };
  }

  getHealthResponse(message) {
    // Health keywords
    if (message.match(/\b(cold|flu|fever|sick|illness)\b/)) {
      return {
        error: false,
        message: "For cold or flu symptoms, I recommend:\n\n• Rest and stay hydrated\n• Use over-the-counter medications as directed\n• Gargle with salt water for sore throat\n• Use a humidifier\n\n⚠️ Important: If symptoms persist or worsen, please consult a healthcare professional. This is general advice, not medical diagnosis.",
        source: 'local'
      };
    }

    if (message.match(/\b(sleep|insomnia|tired)\b/)) {
      return {
        error: false,
        message: "For better sleep:\n\n• Maintain a regular sleep schedule\n• Avoid screens 1 hour before bed\n• Create a dark, cool sleeping environment\n• Limit caffeine and alcohol\n• Practice relaxation techniques\n\n💡 If sleep problems persist, consult a healthcare provider.",
        source: 'local'
      };
    }

    if (message.match(/\b(exercise|workout|fitness)\b/)) {
      return {
        error: false,
        message: "Exercise tips:\n\n• Aim for 150 minutes of moderate activity per week\n• Include strength training 2-3 times per week\n• Start slowly and gradually increase intensity\n• Stay hydrated during exercise\n• Listen to your body and rest when needed\n\n💪 Remember to consult a doctor before starting a new exercise program.",
        source: 'local'
      };
    }

    if (message.match(/\b(diet|nutrition|food|eat)\b/)) {
      return {
        error: false,
        message: "Nutrition tips:\n\n• Eat a variety of fruits and vegetables\n• Choose whole grains over refined grains\n• Include lean proteins\n• Limit processed foods and added sugars\n• Stay hydrated with water\n\n🥗 For personalized nutrition advice, consult a registered dietitian.",
        source: 'local'
      };
    }

    return {
      error: false,
      message: "I can provide general health information, but remember:\n\n⚠️ This is not medical advice. Always consult healthcare professionals for:\n• Medical diagnoses\n• Treatment plans\n• Medication advice\n• Serious health concerns\n\nWhat health topic would you like to know more about?",
      source: 'local'
    };
  }

  getSustainabilityResponse(message) {
    if (message.match(/\b(carbon|footprint|emissions|co2)\b/)) {
      const daily = this.getDailyCarbonFootprint();
      return {
        error: false,
        message: `Your carbon footprint today: ${(daily * 1000).toFixed(2)}g CO₂\n\nWays to reduce:\n• Use public transport or bike\n• Reduce energy consumption\n• Choose local and seasonal food\n• Recycle and reuse items\n• Use energy-efficient appliances\n\n🌱 Every small action helps!`,
        source: 'local'
      };
    }

    if (message.match(/\b(recycle|waste|trash|garbage)\b/)) {
      return {
        error: false,
        message: "Waste reduction tips:\n\n♻️ Reduce: Buy only what you need\n♻️ Reuse: Find new uses for items\n♻️ Recycle: Properly sort recyclables\n\n• Compost food scraps\n• Avoid single-use plastics\n• Donate items instead of throwing away\n• Buy products with less packaging\n\n🌍 Small changes make a big difference!",
        source: 'local'
      };
    }

    if (message.match(/\b(energy|electricity|power|save)\b/)) {
      return {
        error: false,
        message: "Energy saving tips:\n\n💡 Turn off lights when not in use\n💡 Use LED bulbs\n💡 Unplug electronics when not in use\n💡 Use energy-efficient appliances\n💡 Adjust thermostat (lower in winter, higher in summer)\n💡 Use natural light when possible\n💡 Wash clothes in cold water\n\n⚡ These small changes can significantly reduce your energy bill and carbon footprint!",
        source: 'local'
      };
    }

    const tip = this.getRandomSustainabilityTip();
    return {
      error: false,
      message: `🌱 Sustainability Tip: ${tip}\n\nWant more tips? Ask about:\n• Carbon footprint reduction\n• Recycling and waste management\n• Energy saving\n• Sustainable transportation\n• Eco-friendly products`,
      source: 'local'
    };
  }

  cleanResponse(response, originalMessage) {
    // Remove the original message if it appears in response
    let cleaned = response.replace(new RegExp(originalMessage, 'gi'), '').trim();
    
    // Remove common artifacts
    cleaned = cleaned.replace(/<\|endoftext\|>/g, '');
    cleaned = cleaned.replace(/<\|user\|>/g, '');
    cleaned = cleaned.replace(/<\|assistant\|>/g, '');
    
    // Limit length
    if (cleaned.length > 500) {
      cleaned = cleaned.substring(0, 500) + '...';
    }
    
    return cleaned || "I understand, but I need a bit more context. Could you rephrase your question?";
  }

  // Health Bot
  async healthBotQuery(query) {
    return await this.chatWithAI(query, 'health');
  }

  // Sustainability Bot
  async sustainabilityQuery(query) {
    const response = await this.chatWithAI(query, 'sustainability');
    
    // Extract tips
    if (!response.error) {
      this.extractSustainabilityTips(response.message);
    }
    
    return response;
  }

  // Process ASL text
  async processASLText(aslText, mode = 'chat') {
    if (!aslText || aslText.trim() === '') {
      return { error: true, message: 'No text to process' };
    }

    const cleanText = aslText.replace(/\b(NA|Hi|i<3u)\b/gi, '').trim();
    if (!cleanText) {
      return { error: true, message: 'Please sign a valid letter or word' };
    }

    // Determine mode based on keywords
    let detectedMode = mode;
    const lowerText = cleanText.toLowerCase();
    if (lowerText.match(/\b(health|sick|pain|doctor|medicine|symptom)\b/)) {
      detectedMode = 'health';
    } else if (lowerText.match(/\b(sustain|carbon|eco|green|environment|recycle)\b/)) {
      detectedMode = 'sustainability';
    }

    // Send to appropriate AI
    switch (detectedMode) {
      case 'health':
        return await this.healthBotQuery(cleanText);
      case 'sustainability':
        return await this.sustainabilityQuery(cleanText);
      default:
        return await this.chatWithAI(cleanText, 'chat');
    }
  }

  // System prompts
  getSystemPrompt(mode) {
    const prompts = {
      chat: 'You are a helpful AI assistant integrated with WISE (Well-being Inclusion Sign-language Education), an ASL recognition and education platform. Be friendly, concise, and helpful.',
      health: 'You are a health assistant. Provide general health information but always remind users to consult healthcare professionals for medical advice.',
      sustainability: 'You are a sustainability expert. Provide eco-friendly tips, carbon footprint information, and environmental advice.'
    };
    return prompts[mode] || prompts.chat;
  }

  // Carbon Footprint (same as before)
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
      "Unplug chargers when not in use",
      "Fix items instead of replacing them",
      "Buy second-hand when possible",
      "Use a programmable thermostat",
      "Choose products with minimal packaging",
      "Compost food scraps"
    ];
  }

  getRandomSustainabilityTip() {
    return this.sustainabilityTips[Math.floor(Math.random() * this.sustainabilityTips.length)];
  }

  extractSustainabilityTips(text) {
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

  // Health Data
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

  // Conversation history
  addToHistory(userMessage, aiMessage, mode) {
    this.conversationHistory.push(
      { role: 'user', content: userMessage },
      { role: 'assistant', content: aiMessage, mode: mode }
    );
    if (this.conversationHistory.length > 20) {
      this.conversationHistory = this.conversationHistory.slice(-20);
    }
  }

  clearHistory() {
    this.conversationHistory = [];
  }
}

// Initialize free AI integration
window.freeAI = new FreeAIIntegration();

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.freeAI.initialize();
  });
} else {
  window.freeAI.initialize();
}

