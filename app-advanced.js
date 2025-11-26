// Advanced Features Module - Professional Grade Enhancements
class AdvancedFeatures {
  constructor() {
    this.stats = this.loadStats();
    this.themePreference = this.loadTheme();
    this.theme = this.resolveTheme(this.themePreference);
    this.shortcuts = this.loadShortcuts();
    this.notifications = [];
    this.init();
  }

  init() {
    this.createStatsDashboard();
    this.createNotificationSystem();
    this.createAdvancedControls();
    this.setupKeyboardShortcuts();
    this.applyTheme();
    this.setupSystemThemeWatcher();
    this.createPerformanceMonitor();
    this.setupGestureShortcuts();
  }

  // Statistics Dashboard
  createStatsDashboard() {
    const dashboard = document.createElement('div');
    dashboard.id = 'stats-dashboard';
    dashboard.className = 'stats-dashboard';
    dashboard.innerHTML = `
      <div class="stats-header">
        <h3>📊 Statistics</h3>
        <button class="close-stats" onclick="window.advancedFeatures.toggleStats()">×</button>
      </div>
      <div class="stats-content">
        <div class="stat-card">
          <div class="stat-icon">✋</div>
          <div class="stat-info">
            <div class="stat-value" id="total-signs">0</div>
            <div class="stat-label">Total Signs Detected</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📝</div>
          <div class="stat-info">
            <div class="stat-value" id="words-formed">0</div>
            <div class="stat-label">Words Formed</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎯</div>
          <div class="stat-info">
            <div class="stat-value" id="accuracy-rate">0%</div>
            <div class="stat-label">Average Accuracy</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⏱️</div>
          <div class="stat-info">
            <div class="stat-value" id="session-time">0m</div>
            <div class="stat-label">Session Time</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-info">
            <div class="stat-value" id="streak">0</div>
            <div class="stat-label">Current Streak</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-info">
            <div class="stat-value" id="best-streak">0</div>
            <div class="stat-label">Best Streak</div>
          </div>
        </div>
      </div>
      <div class="stats-chart">
        <canvas id="stats-chart-canvas"></canvas>
      </div>
    `;
    document.body.appendChild(dashboard);
    this.updateStats();
    this.startSessionTimer();
  }

  // Notification System
  createNotificationSystem() {
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.className = 'notification-container';
    document.body.appendChild(container);
  }

  showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-icon">${this.getNotificationIcon(type)}</div>
      <div class="notification-message">${message}</div>
      <button class="notification-close">×</button>
    `;
    
    const container = document.getElementById('notification-container');
    container.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    notification.querySelector('.notification-close').addEventListener('click', () => {
      this.removeNotification(notification);
    });
    
    if (duration > 0) {
      setTimeout(() => this.removeNotification(notification), duration);
    }
    
    return notification;
  }

  removeNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }

  getNotificationIcon(type) {
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️',
      achievement: '🏆'
    };
    return icons[type] || icons.info;
  }

  // Advanced Controls
  createAdvancedControls() {
    const controls = document.createElement('div');
    controls.id = 'advanced-controls';
    controls.className = 'advanced-controls';
    controls.innerHTML = `
      <button class="control-btn" onclick="window.advancedFeatures.toggleStats()" title="Statistics">
        📊
      </button>
      <button class="control-btn" onclick="window.advancedFeatures.toggleTheme()" title="Toggle Theme">
        🌓
      </button>
      <button class="control-btn" onclick="window.advancedFeatures.exportData()" title="Export Data">
        💾
      </button>
      <button class="control-btn" onclick="window.advancedFeatures.toggleFullscreen()" title="Fullscreen">
        ⛶
      </button>
    `;
    document.body.appendChild(controls);
  }

  // Statistics Management
  updateStats() {
    const stats = this.stats;
    document.getElementById('total-signs').textContent = stats.totalSigns || 0;
    document.getElementById('words-formed').textContent = stats.wordsFormed || 0;
    document.getElementById('accuracy-rate').textContent = `${stats.accuracy || 0}%`;
    document.getElementById('streak').textContent = stats.currentStreak || 0;
    document.getElementById('best-streak').textContent = stats.bestStreak || 0;
  }

  incrementSign(confidence) {
    this.stats.totalSigns = (this.stats.totalSigns || 0) + 1;
    this.updateAccuracy(confidence);
    this.updateStreak(true);
    this.saveStats();
    this.updateStats();
  }

  incrementWord() {
    this.stats.wordsFormed = (this.stats.wordsFormed || 0) + 1;
    this.saveStats();
    this.updateStats();
    this.showNotification('Word formed!', 'success', 2000);
  }

  updateAccuracy(confidence) {
    const current = this.stats.accuracy || 0;
    const total = this.stats.totalSigns || 1;
    this.stats.accuracy = Math.round(((current * (total - 1)) + (confidence * 100)) / total);
  }

  updateStreak(success) {
    if (success) {
      this.stats.currentStreak = (this.stats.currentStreak || 0) + 1;
      if (this.stats.currentStreak > (this.stats.bestStreak || 0)) {
        this.stats.bestStreak = this.stats.currentStreak;
        if (this.stats.currentStreak % 10 === 0) {
          this.showNotification(`🔥 ${this.stats.currentStreak} sign streak!`, 'achievement', 4000);
        }
      }
    } else {
      this.stats.currentStreak = 0;
    }
    this.saveStats();
  }

  startSessionTimer() {
    this.sessionStart = Date.now();
    setInterval(() => {
      const minutes = Math.floor((Date.now() - this.sessionStart) / 60000);
      document.getElementById('session-time').textContent = `${minutes}m`;
    }, 1000);
  }

  // Theme Management
  toggleTheme() {
    const next = this.themePreference === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
  }

  setTheme(preference) {
    this.themePreference = preference;
    this.theme = this.resolveTheme(preference);
    this.applyTheme();
    this.saveTheme();
    const label = preference === 'system' ? 'system preference' : `${this.theme} theme`;
    this.showNotification(`Switched to ${label}`, 'info');
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
  }

  resolveTheme(value) {
    if (value === 'system') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return value || 'dark';
  }

  setupSystemThemeWatcher() {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', () => {
      if (this.themePreference === 'system') {
        this.theme = this.resolveTheme('system');
        this.applyTheme();
      }
    });
  }

  // Keyboard Shortcuts
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
          case 's':
            e.preventDefault();
            this.toggleStats();
            break;
          case 'k':
            e.preventDefault();
            document.getElementById('room-input')?.focus();
            break;
          case 't':
            e.preventDefault();
            this.toggleTheme();
            break;
        }
      }
      
      if (e.key === 'Escape') {
        document.getElementById('settings-panel').style.display = 'none';
        document.getElementById('practice-panel').style.display = 'none';
        document.getElementById('stats-dashboard').classList.remove('show');
      }
    });
  }

  // Gesture Shortcuts
  setupGestureShortcuts() {
    // This would integrate with hand gestures for shortcuts
    // For now, placeholder for future enhancement
  }

  // Performance Monitor
  createPerformanceMonitor() {
    setInterval(() => {
      const perf = performance.getEntriesByType('navigation')[0];
      if (perf) {
        const loadTime = perf.loadEventEnd - perf.loadEventStart;
        if (loadTime > 3000) {
          console.warn('Performance: Page load time is high:', loadTime);
        }
      }
    }, 30000);
  }

  // Export Data
  exportData() {
    const data = {
      stats: this.stats,
      timestamp: new Date().toISOString(),
      version: '2.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wise-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.showNotification('Data exported successfully!', 'success');
  }

  // Fullscreen Toggle
  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        this.showNotification('Fullscreen not available', 'error');
      });
    } else {
      document.exitFullscreen();
    }
  }

  // Toggle Stats Dashboard
  toggleStats() {
    const dashboard = document.getElementById('stats-dashboard');
    dashboard.classList.toggle('show');
  }

  // Local Storage
  loadStats() {
    try {
      return JSON.parse(localStorage.getItem('wise_stats')) || {};
    } catch {
      return {};
    }
  }

  saveStats() {
    localStorage.setItem('wise_stats', JSON.stringify(this.stats));
  }

  loadTheme() {
    return localStorage.getItem('wise_theme') || 'dark';
  }

  saveTheme() {
    localStorage.setItem('wise_theme', this.themePreference);
  }

  loadShortcuts() {
    try {
      return JSON.parse(localStorage.getItem('wise_shortcuts')) || {};
    } catch {
      return {};
    }
  }
}

// Initialize Advanced Features
window.advancedFeatures = new AdvancedFeatures();

// Hook into detection system
const originalAddToHistory = window.addToHistory;
if (typeof window.addToHistory === 'function') {
  window.addToHistory = function(letter, confidence) {
    if (originalAddToHistory) originalAddToHistory(letter, confidence);
    if (window.advancedFeatures) {
      window.advancedFeatures.incrementSign(confidence / 100);
    }
  };
}

// Hook into word formation
const textOutput = document.getElementById('text-output');
if (textOutput) {
  const observer = new MutationObserver(() => {
    const text = textOutput.textContent.trim();
    const words = text.split(/\s+/).filter(w => w.length > 0);
    if (window.advancedFeatures && words.length > window.advancedFeatures.lastWordCount) {
      window.advancedFeatures.incrementWord();
      window.advancedFeatures.lastWordCount = words.length;
    }
  });
  observer.observe(textOutput, { childList: true, characterData: true, subtree: true });
}

