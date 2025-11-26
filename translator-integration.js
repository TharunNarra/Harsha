// Google Translator Integration
class TranslatorIntegration {
  constructor() {
    this.supportedLanguages = this.getSupportedLanguages();
    this.init();
  }

  init() {
    this.createUI();
    this.loadGoogleTranslate();
  }

  loadGoogleTranslate() {
    // Load Google Translate widget
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    document.head.appendChild(script);
    
    window.googleTranslateElementInit = () => {
      new google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: 'en,es,fr,de,it,pt,ru,ja,ko,zh-CN,hi,ar,te,ta',
        layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
        autoDisplay: false
      }, 'google_translate_element');
    };
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'translator-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>🌐 Translator</h2>
        <button class="close-panel" onclick="window.translator.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="translate-section">
          <div class="language-selector">
            <div class="lang-group">
              <label>From:</label>
              <select id="from-lang" class="select-input">
                <option value="auto">Auto-detect</option>
                ${this.supportedLanguages.map(lang => 
                  `<option value="${lang.code}">${lang.name}</option>`
                ).join('')}
              </select>
            </div>
            <button class="swap-btn" onclick="window.translator.swapLanguages()" title="Swap languages">
              ⇄
            </button>
            <div class="lang-group">
              <label>To:</label>
              <select id="to-lang" class="select-input">
                ${this.supportedLanguages.map(lang => 
                  `<option value="${lang.code}" ${lang.code === 'es' ? 'selected' : ''}>${lang.name}</option>`
                ).join('')}
              </select>
            </div>
          </div>
          
          <div class="translate-input-area">
            <textarea id="translate-input" placeholder="Enter text to translate..." rows="5"></textarea>
            <button class="button-32" onclick="window.translator.translate()">Translate</button>
          </div>
          
          <div class="translate-output-area">
            <div class="output-label">Translation:</div>
            <div id="translate-output" class="translate-output"></div>
            <div class="output-actions">
              <button class="button-32 small" onclick="window.translator.copyTranslation()">Copy</button>
              <button class="button-32 small" onclick="window.translator.speakTranslation()">🔊 Speak</button>
              <button class="button-32 small" onclick="window.translator.clearTranslation()">Clear</button>
            </div>
          </div>
          
          <div class="quick-translate">
            <h4>Quick Translate</h4>
            <div class="quick-buttons">
              <button class="quick-translate-btn" onclick="window.translator.quickTranslate('en', 'es')">
                English → Spanish
              </button>
              <button class="quick-translate-btn" onclick="window.translator.quickTranslate('en', 'fr')">
                English → French
              </button>
              <button class="quick-translate-btn" onclick="window.translator.quickTranslate('en', 'hi')">
                English → Hindi
              </button>
              <button class="quick-translate-btn" onclick="window.translator.quickTranslate('auto', 'en')">
                Detect → English
              </button>
            </div>
          </div>
          
          <div id="google_translate_element" style="display: none;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  getSupportedLanguages() {
    return [
      { code: 'en', name: 'English' },
      { code: 'es', name: 'Spanish' },
      { code: 'fr', name: 'French' },
      { code: 'de', name: 'German' },
      { code: 'it', name: 'Italian' },
      { code: 'pt', name: 'Portuguese' },
      { code: 'ru', name: 'Russian' },
      { code: 'ja', name: 'Japanese' },
      { code: 'ko', name: 'Korean' },
      { code: 'zh-CN', name: 'Chinese (Simplified)' },
      { code: 'hi', name: 'Hindi' },
      { code: 'ar', name: 'Arabic' },
      { code: 'te', name: 'Telugu' },
      { code: 'ta', name: 'Tamil' },
      { code: 'nl', name: 'Dutch' },
      { code: 'pl', name: 'Polish' },
      { code: 'tr', name: 'Turkish' }
    ];
  }

  async translate() {
    const text = document.getElementById('translate-input').value.trim();
    if (!text) {
      this.showNotification('Please enter text to translate', 'warning');
      return;
    }
    
    const fromLang = document.getElementById('from-lang').value;
    const toLang = document.getElementById('to-lang').value;
    
    if (fromLang === toLang) {
      this.showNotification('Please select different languages', 'warning');
      return;
    }
    
    this.showNotification('Translating...', 'info');
    
    try {
      // Use Google Translate API (free tier)
      const response = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${fromLang}&tl=${toLang}&dt=t&q=${encodeURIComponent(text)}`
      );
      
      if (response.ok) {
        const data = await response.json();
        const translatedText = data[0].map(item => item[0]).join('');
        document.getElementById('translate-output').textContent = translatedText;
        this.showNotification('Translation complete!', 'success');
      } else {
        throw new Error('Translation failed');
      }
    } catch (error) {
      // Fallback to local translation
      this.fallbackTranslate(text, fromLang, toLang);
    }
  }

  fallbackTranslate(text, fromLang, toLang) {
    // Simple fallback translations (basic dictionary)
    const translations = {
      'hello': { es: 'hola', fr: 'bonjour', hi: 'नमस्ते', de: 'hallo' },
      'thank you': { es: 'gracias', fr: 'merci', hi: 'धन्यवाद', de: 'danke' },
      'yes': { es: 'sí', fr: 'oui', hi: 'हाँ', de: 'ja' },
      'no': { es: 'no', fr: 'non', hi: 'नहीं', de: 'nein' }
    };
    
    const lowerText = text.toLowerCase();
    if (translations[lowerText] && translations[lowerText][toLang]) {
      document.getElementById('translate-output').textContent = translations[lowerText][toLang];
      this.showNotification('Translation complete (basic)', 'success');
    } else {
      document.getElementById('translate-output').textContent = 
        `[Translation: ${fromLang} → ${toLang}]\n${text}`;
      this.showNotification('Using basic translation. For better results, use Google Translate widget.', 'info');
    }
  }

  quickTranslate(from, to) {
    document.getElementById('from-lang').value = from;
    document.getElementById('to-lang').value = to;
    const input = document.getElementById('translate-input');
    if (input.value.trim()) {
      this.translate();
    } else {
      input.focus();
    }
  }

  swapLanguages() {
    const from = document.getElementById('from-lang').value;
    const to = document.getElementById('to-lang').value;
    document.getElementById('from-lang').value = to === 'auto' ? 'en' : to;
    document.getElementById('to-lang').value = from === 'auto' ? 'en' : from;
    
    const input = document.getElementById('translate-input').value;
    const output = document.getElementById('translate-output').textContent;
    if (output) {
      document.getElementById('translate-input').value = output;
      document.getElementById('translate-output').textContent = input;
    }
  }

  copyTranslation() {
    const output = document.getElementById('translate-output').textContent;
    if (output) {
      navigator.clipboard.writeText(output).then(() => {
        this.showNotification('Translation copied!', 'success');
      });
    }
  }

  speakTranslation() {
    const output = document.getElementById('translate-output');
    const text = output.textContent.trim();
    
    if (!text) {
      this.showNotification('No translation to speak. Please translate text first.', 'warning');
      return;
    }
    
    if (!('speechSynthesis' in window)) {
      this.showNotification('Text-to-speech not supported in this browser', 'error');
      return;
    }
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = document.getElementById('to-lang').value;
    
    // Map language codes to speech synthesis voices
    utterance.lang = this.getSpeechLang(targetLang);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    utterance.onstart = () => {
      this.showNotification('Speaking translation...', 'info');
      output.style.background = 'rgba(161, 232, 175, 0.2)';
    };
    
    utterance.onend = () => {
      output.style.background = '';
      this.showNotification('Finished speaking', 'success');
    };
    
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      this.showNotification('Error speaking text', 'error');
      output.style.background = '';
    };
    
    window.speechSynthesis.speak(utterance);
  }

  getSpeechLang(langCode) {
    const langMap = {
      'en': 'en-US',
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'it': 'it-IT',
      'pt': 'pt-PT',
      'ru': 'ru-RU',
      'ja': 'ja-JP',
      'ko': 'ko-KR',
      'zh-CN': 'zh-CN',
      'hi': 'hi-IN',
      'ar': 'ar-SA',
      'te': 'te-IN',
      'ta': 'ta-IN'
    };
    return langMap[langCode] || 'en-US';
  }

  clearTranslation() {
    document.getElementById('translate-input').value = '';
    document.getElementById('translate-output').textContent = '';
  }

  toggle() {
    const panel = document.getElementById('translator-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.translator = new TranslatorIntegration();

