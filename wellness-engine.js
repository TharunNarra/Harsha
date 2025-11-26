class WellnessEngine {
  constructor() {
    this.clockEl = document.getElementById('nav-clock');
    this.userNameEl = document.getElementById('sidebar-user-name');
    this.userStatusEl = document.getElementById('sidebar-user-status');
    this.lastLoginEl = document.getElementById('sidebar-last-login');
    this.helpListEl = document.getElementById('sidebar-help-list');
    this.healthHeartEl = document.getElementById('health-heart-rate');
    this.healthBreathEl = document.getElementById('health-breath-rate');
    this.healthStatusEl = document.getElementById('health-status-text');
    this.sustainScoreEl = document.getElementById('sustain-score');
    this.sustainCarbonEl = document.getElementById('sustain-carbon');
    this.sustainTipEl = document.getElementById('sustain-tip');

    this.healthSamples = [
      { bpm: 72, breath: 8, status: 'Balanced. Hydrate and keep shoulders relaxed.' },
      { bpm: 84, breath: 10, status: 'Elevated from activity. Try a short breathing drill.' },
      { bpm: 65, breath: 7, status: 'Calm state detected. Perfect moment to practice ASL slowly.' },
      { bpm: 90, breath: 12, status: 'Excited! Stretch your wrists before continuing.' }
    ];

    this.sustainSamples = [
      { score: 92, carbon: 0.41, tip: 'You saved 0.2kg CO₂ by using the virtual tutor today.' },
      { score: 88, carbon: 0.55, tip: 'Reuse a water bottle while practicing finger-spelling.' },
      { score: 95, carbon: 0.37, tip: 'Lights off challenge: rely on screen glow for 10 minutes.' },
      { score: 80, carbon: 0.62, tip: 'Share one sustainability fact you learned with a friend.' }
    ];

    this.helpItems = [
      'Detected text builds automatically when auto-add is enabled.',
      'Practice mode listens in realtime; match the glowing character.',
      'Sign letters first, then press ✋ ASL inside the AI chat.',
      'Use Settings → Interface to switch languages or scale UI.',
      'If the camera is idle, toggle Recognition Source to Local.'
    ];

    this.init();
  }

  init() {
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
    this.populateHelp();
    this.refreshProfile();
    this.updateHealth();
    this.updateSustainability();
    setInterval(() => this.updateHealth(), 5000);
    setInterval(() => this.updateSustainability(), 6000);
    window.addEventListener('storage', () => this.refreshProfile());
  }

  updateClock() {
    if (!this.clockEl) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.clockEl.textContent = time;
  }

  populateHelp() {
    if (!this.helpListEl) return;
    this.helpListEl.innerHTML = '';
    this.helpItems.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      this.helpListEl.appendChild(li);
    });
  }

  refreshProfile() {
    const user = window.authStatus?.user;
    const lastLogin = localStorage.getItem('wise_last_login');
    if (this.userNameEl) {
      this.userNameEl.textContent = user ? user.email.split('@')[0] : 'Guest';
    }
    if (this.userStatusEl) {
      this.userStatusEl.textContent = user ? 'Signed in' : 'Guest Mode';
    }
    if (this.lastLoginEl) {
      this.lastLoginEl.textContent = lastLogin ? new Date(lastLogin).toLocaleString() : '—';
    }
  }

  updateHealth() {
    const sample = this.healthSamples[Math.floor(Math.random() * this.healthSamples.length)];
    if (this.healthHeartEl) this.healthHeartEl.textContent = `${sample.bpm} bpm`;
    if (this.healthBreathEl) this.healthBreathEl.textContent = `${sample.breath} rpm`;
    if (this.healthStatusEl) this.healthStatusEl.textContent = sample.status;
  }

  updateSustainability() {
    const sample = this.sustainSamples[Math.floor(Math.random() * this.sustainSamples.length)];
    if (this.sustainScoreEl) this.sustainScoreEl.textContent = sample.score;
    if (this.sustainCarbonEl) this.sustainCarbonEl.textContent = `${sample.carbon.toFixed(2)} kg`;
    if (this.sustainTipEl) this.sustainTipEl.textContent = sample.tip;
  }

  startBreathingDrill() {
    this.notify('Starting guided breathing — inhale for 4s, hold 4s, exhale 6s. Repeat 4 times.');
    if (this.healthStatusEl) {
      this.healthStatusEl.textContent = 'Guided breathing in progress… focus on steady hands.';
    }
    if (navigator.vibrate) navigator.vibrate([100, 200, 100]);
  }

  logEcoAction() {
    this.notify('Eco action logged! +2 points for today’s sustainability score.');
    if (this.sustainScoreEl) {
      const current = parseInt(this.sustainScoreEl.textContent, 10) || 0;
      this.sustainScoreEl.textContent = current + 2;
    }
    if (this.sustainCarbonEl) {
      const current = parseFloat((this.sustainCarbonEl.textContent || '0').replace('kg','')) || 0;
      const next = Math.max(0, current - 0.05);
      this.sustainCarbonEl.textContent = `${next.toFixed(2)} kg`;
    }
  }

  notify(message) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, 'info');
    } else {
      alert(message);
    }
  }
}

window.wellnessEngine = new WellnessEngine();

