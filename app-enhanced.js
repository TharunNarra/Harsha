// Enhanced ASL Recognition with new features
document.addEventListener('DOMContentLoaded', () => {
  const remote_video = document.getElementById("remote-video");
  const local_video = document.getElementById("local-video");
  const canvasElement = document.getElementById("remote-mediapipes-output");
  const canvasCtx = canvasElement.getContext("2d");
  const bannerEl = document.getElementById("letter-banner");
  const loadingEl = document.getElementById('loading-status');
  const textOutputEl = document.getElementById("text-output");
  const confidenceDisplayEl = document.getElementById("confidence-display");
  const historyListEl = document.getElementById("history-list");
  
  let lastPrinted = "";
  let fontsReady = false;
  let detectionHistory = [];
  try {
    const storedHistory = JSON.parse(localStorage.getItem('wise_detection_history'));
    if (Array.isArray(storedHistory)) {
      detectionHistory = storedHistory;
      updateHistoryDisplay();
    }
  } catch (e) {
    detectionHistory = [];
  }
  let currentText = "";
  let lastDetectionTime = 0;
  let practiceMode = false;
  let practiceTarget = "";
  let practiceScore = 0;
  let practiceTotal = 0;
  
  // Settings
  let settings = {
    detectionConfidence: 0.5,
    trackingConfidence: 0.3,
    autoAdd: true,
    showConfidence: false,
    recognitionSource: 'remote'
  };

  // Initialize canvas size
  function resizeCanvas() {
    const container = document.querySelector('.remote-container');
    if (container) {
      const width = container.offsetWidth || 1280;
      const height = container.offsetHeight || 720;
      if (canvasElement.width !== width || canvasElement.height !== height) {
        canvasElement.width = width;
        canvasElement.height = height;
      }
    }
  }
  
  // Initialize canvas on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resizeCanvas);
  } else {
    resizeCanvas();
  }
  window.addEventListener('resize', resizeCanvas);

  // Place banner just below the fixed navbar
  const setBannerPosition = () => {
    const nav = document.querySelector('.navbar');
    const navH = nav ? nav.offsetHeight : 0;
    if (bannerEl) bannerEl.style.top = `${navH + 8}px`;
    if (confidenceDisplayEl) confidenceDisplayEl.style.top = `${navH + 50}px`;
  };
  setBannerPosition();
  window.addEventListener('resize', setBannerPosition);

  // Ensure web fonts are loaded
  if (document && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      fontsReady = true;
    });
  } else {
    fontsReady = true;
  }

  // Language maps
  const teluguMap = {
    A: "అ", B: "బి", C: "సి", D: "డి", E: "ఈ", F: "ఎఫ్", G: "జి", H: "హెచ్",
    I: "ఐ", J: "జే", K: "కె", L: "ఎల్", M: "ఎం", N: "ఎన్", O: "ఒ", P: "పి",
    Q: "క్యూ", R: "ఆర్", S: "ఎస్", T: "టీ", U: "యూ", V: "వి", W: "డబ్ల్యూ",
    X: "ఎక్స్", Y: "వై", Z: "జెడ్"
  };

  const hindiMap = {
    A: "अ", B: "बी", C: "सी", D: "डी", E: "ई", F: "एफ", G: "जी", H: "एच",
    I: "आई", J: "जे", K: "के", L: "एल", M: "एम", N: "एन", O: "ओ", P: "पी",
    Q: "क्यू", R: "आर", S: "एस", T: "टी", U: "यू", V: "वी", W: "डब्ल्यू",
    X: "एक्स", Y: "वाइ", Z: "जेड"
  };

  const tamilMap = {
    A: "அ", B: "பி", C: "ஸி", D: "டி", E: "ஈ", F: "எப்", G: "ஜி", H: "எச்",
    I: "ஐ", J: "ஜே", K: "கே", L: "எல்", M: "எம்", N: "என்", O: "ஒ", P: "பி",
    Q: "க்யூ", R: "ஆர்", S: "எஸ்", T: "டீ", U: "யூ", V: "வீ", W: "டபிள்யூ",
    X: "எக்ஸ்", Y: "வை", Z: "ஸெட்"
  };

  // Number recognition map
  const numberMap = {
    '0': 'ZERO', '1': 'ONE', '2': 'TWO', '3': 'THREE', '4': 'FOUR',
    '5': 'FIVE', '6': 'SIX', '7': 'SEVEN', '8': 'EIGHT', '9': 'NINE'
  };

  let finger = {
    thumb: { angle_sum: 0, straightness: 0 },
    index: { angle_sum: 0, straightness: 0 },
    middle: { angle_sum: 0, straightness: 0 },
    ring: { angle_sum: 0, straightness: 0 },
    pinky: { angle_sum: 0, straightness: 0 },
  };

  // Enhanced letter recognition with numbers
  function letter(thumb, index, middle, ring, pinky, tip_dist) {
    // Numbers (0-9)
    if (index > 50 && middle > 50 && ring > 50 && pinky > 50) {
      if (thumb > 80 && middle > 160 && ring > 160) {
        return "0"; // ZERO - closed fist
      }
      if (thumb > 80 && middle <= 170 && ring <= 170) {
        return "C";
      } else if (thumb <= 80 && middle <= 170 && ring <= 170) {
        return "O";
      }
      if (thumb > 80) {
        return "E";
      } else if (thumb > 20 && thumb <= 80) {
        return "T";
      } else {
        return "A";
      }
    }
    
    // Number 1
    if (index > 50 && middle <= 50 && ring <= 50 && pinky <= 50) {
      if (thumb <= 20) {
        return "1";
      }
    }
    
    // Number 2
    if (index > 50 && middle > 50 && ring <= 50 && pinky <= 50) {
      if (thumb <= 20) {
        return "2";
      }
    }
    
    // Number 3
    if (index > 50 && middle > 50 && ring > 50 && pinky <= 50) {
      if (thumb <= 20) {
        return "3";
      }
    }
    
    // Number 4
    if (index > 50 && middle > 50 && ring > 50 && pinky > 50 && thumb <= 20) {
      return "4";
    }
    
    // Number 5
    if (index > 50 && middle > 50 && ring > 50 && pinky > 50 && thumb > 20 && thumb <= 40) {
      return "5";
    }
    
    // Number 6
    if (index > 50 && middle <= 50 && ring <= 50 && pinky <= 50 && thumb > 40) {
      return "6";
    }
    
    // Number 7
    if (index > 50 && middle > 50 && ring <= 50 && pinky <= 50 && thumb > 40) {
      return "7";
    }
    
    // Number 8
    if (index > 50 && middle > 50 && ring > 50 && pinky <= 50 && thumb > 40) {
      return "8";
    }
    
    // Number 9
    if (index > 50 && middle > 50 && ring > 50 && pinky > 50 && thumb > 40 && thumb <= 60) {
      return "9";
    }

    // Original letter recognition
    if (middle > 50 && ring > 50 && pinky > 50) {
      if (thumb > 70) {
        return "D";
      } else {
        return "L";
      }
    }
    if (index > 50 && middle > 50 && ring > 50) {
      if (thumb > 70) {
        return "I";
      } else {
        return "Y";
      }
    }
    if (ring > 50 && pinky > 50) {
      if (thumb > 70) {
        if (tip_dist > 0.2) {
          return "V";
        } else {
          return "U";
        }
      } else {
        if (tip_dist > 0.2) {
          return "K";
        } else {
          return "H";
        }
      }
    }
    if (middle > 70 && ring > 70) {
      if (thumb < 20) {
        return "i<3u";
      }
    }
    if (pinky > 50) {
      if (thumb > 20) {
        return "W";
      }
    }
    if (index > 50) {
      if (thumb > 20) {
        return "F";
      }
    }
    if (thumb > 40) {
      return "B";
    }
    if (thumb > 15) {
      return "Hi";
    }
    return "NA";
  }

  // Calculate confidence score
  function calculateConfidence(thumb, index, middle, ring, pinky, tip_dist) {
    let confidence = 0.5;
    const angles = [thumb, index, middle, ring, pinky];
    const avgAngle = angles.reduce((a, b) => a + b, 0) / angles.length;
    
    // Higher confidence if angles are in expected ranges
    if (avgAngle > 30 && avgAngle < 180) {
      confidence += 0.2;
    }
    
    // Check for clear patterns
    const extended = [index, middle, ring, pinky].filter(a => a > 50).length;
    if (extended >= 2) {
      confidence += 0.2;
    }
    
    return Math.min(confidence, 0.95);
  }

  function onResults(results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(
      results.image,
      0,
      0,
      canvasElement.width,
      canvasElement.height
    );
    
    if (results.multiHandLandmarks) {
      for (const landmarks of results.multiHandLandmarks) {
        if (landmarks.length == 21) {
          drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {
            color: "#00FF00",
            lineWidth: 2,
          });
          drawLandmarks(canvasCtx, landmarks, {
            color: "#FF0000",
            lineWidth: 1,
            radius: 3,
          });

          const L = landmarks.map(l => ({...l}));
          const baseX = L[0].x;
          const baseY = L[0].y;
          const baseZ = L[0].z;
          
          for (let i = 0; i < L.length; i++) {
            L[i].x -= baseX;
            L[i].y -= baseY;
            L[i].z -= baseZ;
          }
          
          finger.thumb.angle_sum = angle(L[1], L[2], L[3]) + angle(L[2], L[3], L[4]);
          finger.index.angle_sum = angle(L[5], L[6], L[7]) + angle(L[6], L[7], L[8]);
          finger.middle.angle_sum = angle(L[9], L[10], L[11]) + angle(L[10], L[11], L[12]);
          finger.ring.angle_sum = angle(L[13], L[14], L[15]) + angle(L[14], L[15], L[16]);
          finger.pinky.angle_sum = angle(L[17], L[18], L[19]) + angle(L[18], L[19], L[20]);
          
          let index_middle_tip_dist = distance3d(
            L[8].x, L[8].y, L[8].z,
            L[12].x, L[12].y, L[12].z
          );

          let predicted_letter = letter(
            finger.thumb.angle_sum,
            finger.index.angle_sum,
            finger.middle.angle_sum,
            finger.ring.angle_sum,
            finger.pinky.angle_sum,
            index_middle_tip_dist
          );
          
          const confidence = calculateConfidence(
            finger.thumb.angle_sum,
            finger.index.angle_sum,
            finger.middle.angle_sum,
            finger.ring.angle_sum,
            finger.pinky.angle_sum,
            index_middle_tip_dist
          );

          // Only process if confidence is above threshold
          if (confidence >= settings.detectionConfidence) {
            const eng = predicted_letter;
            const tel = teluguMap[eng] || "";
            const tam = tamilMap[eng] || "";
            const hin = hindiMap[eng] || "";
            const text = tel && tam && hin ? `${eng} – ${tel} – ${tam} – ${hin}` : eng;
            
            // Practice reacts in realtime
            if (practiceMode && practiceTarget) {
              checkPractice(eng);
            }
            
            if (bannerEl && fontsReady) {
              const now = Date.now();
              const throttle = practiceMode ? 120 : 250;
              const shouldUpdate = (now - lastDetectionTime > throttle) || eng !== lastPrinted;
              
              if (shouldUpdate) {
                bannerEl.textContent = text;
                lastPrinted = eng;
                lastDetectionTime = now;
                
                if (settings.autoAdd && eng !== "NA" && eng !== "Hi" && eng !== "i<3u") {
                  addToText(eng);
                }
                
                addToHistory(eng, confidence);
              }
            }
            
            // Show confidence if enabled
            if (settings.showConfidence && confidenceDisplayEl) {
              confidenceDisplayEl.textContent = `Confidence: ${Math.round(confidence * 100)}%`;
              confidenceDisplayEl.style.display = 'block';
            } else if (confidenceDisplayEl) {
              confidenceDisplayEl.style.display = 'none';
            }
          }
        }
      }
    }
    canvasCtx.restore();
    if (loadingEl) loadingEl.style.display = 'none';
  }

  // Initialize MediaPipe Hands
  const hands = new Hands({
    locateFile: (file) => {
      return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    },
  });
  
  function updateHandsSettings() {
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: settings.detectionConfidence,
      minTrackingConfidence: settings.trackingConfidence,
    });
  }
  updateHandsSettings();
  hands.onResults(onResults);

  // Process video frames
  const doSomethingWithFrame = async () => {
    try {
      const videoSource = settings.recognitionSource === 'local' ? local_video : remote_video;
      if (videoSource && videoSource.readyState >= 2) {
        await hands.send({ image: videoSource });
      }
    } catch(e) {
      // Ignore transient errors
    } finally {
      const videoSource = settings.recognitionSource === 'local' ? local_video : remote_video;
      if (videoSource && typeof videoSource.requestVideoFrameCallback === 'function') {
        videoSource.requestVideoFrameCallback(doSomethingWithFrame);
      }
    }
  };
  
  // Start processing when video is ready
  const startProcessing = () => {
    const videoSource = settings.recognitionSource === 'local' ? local_video : remote_video;
    if (videoSource && videoSource.readyState >= 2) {
      if (typeof videoSource.requestVideoFrameCallback === 'function') {
        videoSource.requestVideoFrameCallback(doSomethingWithFrame);
      } else {
        // Fallback for browsers without requestVideoFrameCallback
        const processFrame = () => {
          doSomethingWithFrame();
          requestAnimationFrame(processFrame);
        };
        processFrame();
      }
    }
  };
  
  // Start processing when videos are ready
  if (remote_video) {
    if (remote_video.readyState >= 2) {
      startProcessing();
    } else {
      remote_video.addEventListener('loadedmetadata', startProcessing);
      remote_video.addEventListener('playing', startProcessing);
    }
  }
  if (local_video) {
    if (local_video.readyState >= 2) {
      startProcessing();
    } else {
      local_video.addEventListener('loadedmetadata', startProcessing);
      local_video.addEventListener('playing', startProcessing);
    }
  }
  
  // Also start when remote stream is set (from script.js)
  const originalSetRemoteStream = window.setRemoteStream;
  if (originalSetRemoteStream) {
    window.setRemoteStream = function(stream) {
      originalSetRemoteStream(stream);
      setTimeout(startProcessing, 500); // Give stream time to initialize
    };
  }

  // Utility functions
  function distance3d(x1, y1, z1, x2, y2, z2) {
    return Math.sqrt(
      Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2) + Math.pow(z2 - z1, 2)
    );
  }

  function angle(l1, l2, l3) {
    const v1 = [l2.x - l1.x, l2.y - l1.y, l2.z - l1.z];
    const v2 = [l3.x - l2.x, l3.y - l2.y, l3.z - l2.z];
    const dotproduct = v1.reduce((a, b, i) => a + b * v2[i], 0);
    const v1_mag = Math.hypot(v1[0], v1[1], v1[2]);
    const v2_mag = Math.hypot(v2[0], v2[1], v2[2]);
    if (v1_mag === 0 || v2_mag === 0) return 0;
    const rad = Math.acos(Math.max(-1, Math.min(1, dotproduct / (v1_mag * v2_mag))));
    return (rad * 180) / Math.PI;
  }

  // Enhanced text output functions with word detection
  function addToText(letter) {
    if (letter && letter !== "NA" && letter !== "Hi" && letter !== "i<3u") {
      currentText += letter;
      if (textOutputEl) {
        textOutputEl.textContent = currentText;
        
        // Auto-detect words and add space
        detectAndFormatWords();
        
        // Check for word completion
        checkWordCompletion();
      }
    }
  }
  
  function detectAndFormatWords() {
    // Add spaces between detected words (simple heuristic)
    const words = ['HELLO', 'HI', 'YES', 'NO', 'THANK', 'YOU', 'PLEASE', 'SORRY', 'LOVE', 'FRIEND'];
    let formatted = currentText;
    
    // Simple word detection - if we see common word patterns, add space
    words.forEach(word => {
      const regex = new RegExp(`(${word})`, 'gi');
      formatted = formatted.replace(regex, `$1 `);
    });
    
    // Remove extra spaces
    formatted = formatted.replace(/\s+/g, ' ').trim();
    if (formatted !== currentText) {
      currentText = formatted;
      if (textOutputEl) {
        textOutputEl.textContent = currentText;
      }
    }
  }
  
  function checkWordCompletion() {
    // If we detect a complete word, trigger word formation event
    const commonWords = ['HELLO', 'HI', 'YES', 'NO'];
    const upperText = currentText.toUpperCase();
    
    commonWords.forEach(word => {
      if (upperText.includes(word) && !currentText.includes(' ')) {
        // Word detected, could trigger celebration
        if (window.advancedFeatures) {
          window.advancedFeatures.incrementWord();
        }
      }
    });
  }

  function clearText() {
    currentText = "";
    if (textOutputEl) {
      textOutputEl.textContent = "";
    }
  }

  function copyText() {
    if (currentText) {
      navigator.clipboard.writeText(currentText).then(() => {
        alert("Text copied to clipboard!");
      });
    }
  }

  function downloadText() {
    if (currentText) {
      const blob = new Blob([currentText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wise-text-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  // History functions
  function addToHistory(letter, confidence) {
    const entry = {
      letter,
      confidence: Math.round(confidence * 100),
      timestamp: new Date().toLocaleTimeString()
    };
    detectionHistory.unshift(entry);
    if (detectionHistory.length > 100) {
      detectionHistory.pop();
    }
    updateHistoryDisplay();
    localStorage.setItem('wise_detection_history', JSON.stringify(detectionHistory));
  }

  function updateHistoryDisplay() {
    if (historyListEl) {
      historyListEl.innerHTML = detectionHistory.slice(0, 20).map(entry => 
        `<div class="history-item">
          <span class="history-letter">${entry.letter}</span>
          <span class="history-confidence">${entry.confidence}%</span>
          <span class="history-time">${entry.timestamp}</span>
        </div>`
      ).join('');
    }
  }

  function clearHistory() {
    detectionHistory = [];
    updateHistoryDisplay();
    localStorage.removeItem('wise_detection_history');
  }

  function toggleHistory() {
    const panel = document.getElementById("history-panel");
    if (panel) {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }
  }

  // Settings functions
  window.toggleSettings = function(forceState) {
    const panel = document.getElementById("settings-panel");
    if (!panel) return;
    const isVisible = panel.classList.contains('show');
    const shouldShow = typeof forceState === 'boolean' ? forceState : !isVisible;
    
    if (shouldShow) {
      panel.style.display = 'block';
      requestAnimationFrame(() => {
        panel.classList.add('show');
        panel.scrollTop = 0;
        activateSettingsTab('recognition');
      });
    } else {
      panel.classList.remove('show');
      setTimeout(() => {
        panel.style.display = 'none';
      }, 200);
    }
  };

  // Initialize settings controls
  const confidenceSlider = document.getElementById("confidence-slider");
  const trackingSlider = document.getElementById("tracking-slider");
  const autoAddCheckbox = document.getElementById("auto-add-checkbox");
  const showConfidenceCheckbox = document.getElementById("show-confidence-checkbox");
  const recognitionSourceSelect = document.getElementById("recognition-source");

  if (confidenceSlider) {
    confidenceSlider.addEventListener('input', (e) => {
      settings.detectionConfidence = parseFloat(e.target.value);
      document.getElementById("confidence-value").textContent = settings.detectionConfidence.toFixed(1);
      updateHandsSettings();
    });
  }

  if (trackingSlider) {
    trackingSlider.addEventListener('input', (e) => {
      settings.trackingConfidence = parseFloat(e.target.value);
      document.getElementById("tracking-value").textContent = settings.trackingConfidence.toFixed(1);
      updateHandsSettings();
    });
  }

  if (autoAddCheckbox) {
    autoAddCheckbox.addEventListener('change', (e) => {
      settings.autoAdd = e.target.checked;
    });
  }

  if (showConfidenceCheckbox) {
    showConfidenceCheckbox.addEventListener('change', (e) => {
      settings.showConfidence = e.target.checked;
    });
  }

  if (recognitionSourceSelect) {
    recognitionSourceSelect.addEventListener('change', (e) => {
      settings.recognitionSource = e.target.value;
      startProcessing();
    });
  }

  // Settings tabs
  const settingsTabs = document.querySelectorAll('.settings-tab');
  const settingsSections = document.querySelectorAll('.settings-section');
  
  function activateSettingsTab(target) {
    settingsTabs.forEach(tab => tab.classList.toggle('active', tab.dataset.tab === target));
    settingsSections.forEach(section => section.classList.toggle('active', section.dataset.tab === target));
  }
  
  settingsTabs.forEach(tab => {
    tab.addEventListener('click', () => activateSettingsTab(tab.dataset.tab));
  });

  // Reset recognition settings
  const resetRecognitionBtn = document.getElementById('reset-recognition-settings');
  if (resetRecognitionBtn) {
    resetRecognitionBtn.addEventListener('click', () => {
      if (confidenceSlider) {
        confidenceSlider.value = 0.5;
        confidenceSlider.dispatchEvent(new Event('input'));
      }
      if (trackingSlider) {
        trackingSlider.value = 0.3;
        trackingSlider.dispatchEvent(new Event('input'));
      }
      if (autoAddCheckbox) {
        autoAddCheckbox.checked = true;
        autoAddCheckbox.dispatchEvent(new Event('change'));
      }
      if (showConfidenceCheckbox) {
        showConfidenceCheckbox.checked = false;
        showConfidenceCheckbox.dispatchEvent(new Event('change'));
      }
      showNotification('Recognition settings reset', 'info');
    });
  }

  // Theme selection
  const themeRadios = document.querySelectorAll('input[name="theme-option"]');
  const storedTheme = localStorage.getItem('wise_theme') || 'dark';
  themeRadios.forEach(radio => {
    if (radio.value === storedTheme) {
      radio.checked = true;
    }
    radio.addEventListener('change', () => {
      setThemePreference(radio.value);
    });
  });

  function setThemePreference(mode) {
    localStorage.setItem('wise_theme', mode);
    if (window.advancedFeatures && typeof window.advancedFeatures.setTheme === 'function') {
      window.advancedFeatures.setTheme(mode);
    } else {
      document.documentElement.setAttribute('data-theme', mode === 'system' ? systemTheme() : mode);
    }
  }

  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  if (window.matchMedia) {
    const systemMedia = window.matchMedia('(prefers-color-scheme: dark)');
    systemMedia.addEventListener('change', () => {
      if (localStorage.getItem('wise_theme') === 'system') {
        setThemePreference('system');
      }
    });
  }

  // Interface scale
  const uiScaleSlider = document.getElementById('ui-scale-slider');
  if (uiScaleSlider) {
    const savedScale = parseFloat(localStorage.getItem('wise_ui_scale')) || 1;
    uiScaleSlider.value = savedScale;
    applyInterfaceScale(savedScale);
    uiScaleSlider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      applyInterfaceScale(value);
      localStorage.setItem('wise_ui_scale', value);
    });
  }

  function applyInterfaceScale(value) {
    document.documentElement.style.setProperty('--app-scale', value);
    const label = document.getElementById('ui-scale-value');
    if (label) {
      label.textContent = `${Math.round(value * 100)}%`;
    }
  }

  // Language select
  const languageSelect = document.getElementById('language-select');
  if (languageSelect && window.WiseI18n) {
    const languageOptions = [
      { value: 'en', label: 'English' },
      { value: 'es', label: 'Español' },
      { value: 'fr', label: 'Français' },
      { value: 'hi', label: 'हिन्दी' },
      { value: 'te', label: 'తెలుగు' },
      { value: 'ta', label: 'தமிழ்' }
    ];
    languageSelect.innerHTML = languageOptions.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
    languageSelect.value = window.WiseI18n.getLang();
    languageSelect.addEventListener('change', () => {
      window.WiseI18n.setLanguage(languageSelect.value);
    });
  }

  // Notifications
  const notificationsToggle = document.getElementById('notifications-toggle');
  if (notificationsToggle) {
    const notificationsEnabled = localStorage.getItem('wise_notifications') !== 'off';
    notificationsToggle.checked = notificationsEnabled;
    notificationsToggle.addEventListener('change', () => {
      localStorage.setItem('wise_notifications', notificationsToggle.checked ? 'on' : 'off');
      showNotification(`Notifications ${notificationsToggle.checked ? 'enabled' : 'disabled'}`, 'info');
    });
  }

  // Practice mode functions
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('');
  
  function updatePracticePanel(statusText) {
    const targetEl = document.getElementById("practice-target");
    const statusEl = document.getElementById("practice-status");
    if (targetEl) {
      targetEl.textContent = practiceMode
        ? (practiceTarget ? `Sign the character: ${practiceTarget}` : 'Tap Next to generate a character')
        : 'Practice paused';
      targetEl.style.fontSize = '48px';
      targetEl.style.fontWeight = 'bold';
    }
    if (statusEl) {
      const base = `Score: ${practiceScore}/${practiceTotal}`;
      statusEl.textContent = statusText ? `${statusText} • ${base}` : base;
      statusEl.style.color = statusText && statusText.startsWith('Correct') ? '#4CAF50'
        : statusText && statusText.startsWith('Keep') ? '#f4c20d'
        : '#fff';
    }
  }
  
  window.togglePracticeMode = function() {
    practiceMode = !practiceMode;
    const panel = document.getElementById("practice-panel");
    if (panel) {
      panel.style.display = practiceMode ? 'block' : 'none';
    }
    if (practiceMode) {
      nextPractice();
      updatePracticePanel('Live practice');
    } else {
      updatePracticePanel('Paused');
    }
  };

  window.nextPractice = function() {
    practiceTarget = letters[Math.floor(Math.random() * letters.length)];
    updatePracticePanel('New target ready');
  };

  function checkPractice(detected) {
    if (!practiceMode || !practiceTarget || detected === "NA") return;
    
    if (detected === practiceTarget) {
      practiceScore++;
      practiceTotal++;
      updatePracticePanel('Correct! ✨');
      setTimeout(() => {
        nextPractice();
      }, 800);
    } else {
      practiceTotal++;
      updatePracticePanel('Keep trying…');
    }
  }
  updatePracticePanel();

  // Enhanced text functions
  window.formatText = function() {
    if (!currentText) return;
    
    // Add spaces between letters that form words
    let formatted = currentText;
    
    // Common ASL words
    const wordPatterns = {
      'HELLO': 'HELLO',
      'HI': 'HI',
      'YES': 'YES',
      'NO': 'NO',
      'THANK': 'THANK',
      'YOU': 'YOU',
      'LOVE': 'LOVE',
      'FRIEND': 'FRIEND'
    };
    
    // Try to detect and format words
    Object.keys(wordPatterns).forEach(word => {
      const regex = new RegExp(word.split('').join('.*?'), 'gi');
      if (regex.test(currentText.toUpperCase())) {
        formatted = formatted.replace(new RegExp(word, 'gi'), word + ' ');
      }
    });
    
    // Capitalize first letter of each word
    formatted = formatted.split(' ').map(w => {
      if (w.length > 0) {
        return w[0].toUpperCase() + w.slice(1).toLowerCase();
      }
      return w;
    }).join(' ');
    
    currentText = formatted.trim();
    if (textOutputEl) {
      textOutputEl.textContent = currentText;
    }
    showNotification('Text formatted!', 'success');
  };
  
  window.translateText = function() {
    if (!currentText) {
      showNotification('No text to translate', 'warning');
      return;
    }
    
    if (window.translator) {
      window.translator.toggle();
      setTimeout(() => {
        document.getElementById('translate-input').value = currentText;
        window.translator.translate();
      }, 300);
    } else {
      showNotification('Translator not available', 'error');
    }
  };
  
  window.speakText = function() {
    if (!currentText) {
      showNotification('No text to speak', 'warning');
      return;
    }
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentText);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => {
        showNotification('Speaking text...', 'info');
      };
      
      utterance.onend = () => {
        showNotification('Finished speaking', 'success');
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      showNotification('Text-to-speech not supported', 'error');
    }
  };
  
  window.sendToAI = function() {
    if (!currentText) {
      showNotification('No text to send', 'warning');
      return;
    }
    
    if (window.aiChatUI) {
      window.aiChatUI.toggleChat();
      setTimeout(() => {
        const input = document.getElementById('ai-chat-input');
        if (input) {
          input.value = currentText;
          window.aiChatUI.sendMessage();
        }
      }, 300);
    }
  };
  
  window.searchText = function() {
    if (!currentText) {
      showNotification('No text to search', 'warning');
      return;
    }
    
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(currentText)}`;
    window.open(searchUrl, '_blank');
    showNotification('Opening search results...', 'info');
  };

  window.toggleTextPanel = function(force) {
    const panel = document.getElementById('text-output-panel');
    const reopenBtn = document.getElementById('text-output-reopen');
    const toggleBtn = document.getElementById('text-panel-toggle');
    if (!panel) return;
    const isCollapsed = panel.classList.contains('collapsed');
    const shouldCollapse = force === true || (force === undefined && !isCollapsed);
    
    if (shouldCollapse) {
      panel.classList.add('collapsed');
      panel.style.display = 'none';
      if (reopenBtn) reopenBtn.style.display = 'inline-flex';
      if (toggleBtn) toggleBtn.textContent = 'Show';
    } else {
      panel.classList.remove('collapsed');
      panel.style.display = 'flex';
      if (reopenBtn) reopenBtn.style.display = 'none';
      if (toggleBtn) toggleBtn.textContent = 'Hide';
    }
  };
  
  window.showFreeAIInfo = function() {
    showNotification('Free AI uses Hugging Face models plus local assistance. No setup required.', 'info');
  };

  function showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    } else {
      alert(message);
    }
  }
  
  // Expose functions globally
  window.clearText = clearText;
  window.copyText = copyText;
  window.downloadText = downloadText;
  window.toggleHistory = toggleHistory;
  window.clearHistory = clearHistory;
  
  // Expose addToHistory for advanced features
  window.addToHistory = addToHistory;
  window.toggleTextPanel(false);
  
  // Logout function
  window.logout = function() {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('wise_user');
      sessionStorage.removeItem('wise_user');
      sessionStorage.removeItem('wise_guest');
      window.location.href = 'signout.html';
    }
  };
  
  const logoutBtn = document.getElementById('logout-button');
  const signInBtn = document.getElementById('signin-button');
  const quickLogoutBtn = document.getElementById('settings-logout-btn');
  if (quickLogoutBtn) {
    quickLogoutBtn.addEventListener('click', () => logout());
  }
  
  const hasUserAccount = !!(window.authStatus && window.authStatus.user);
  if (logoutBtn) {
    logoutBtn.style.display = hasUserAccount ? 'block' : 'none';
  }
  if (signInBtn) {
    signInBtn.style.display = hasUserAccount ? 'none' : 'inline-flex';
  }
  
  const profileNameEl = document.getElementById('settings-profile-name');
  const profileEmailEl = document.getElementById('settings-profile-email');
  if (profileNameEl && profileEmailEl) {
    if (window.authStatus && window.authStatus.user) {
      profileNameEl.textContent = window.authStatus.user.email.split('@')[0];
      profileEmailEl.textContent = window.authStatus.user.email;
    } else {
      profileNameEl.textContent = 'Guest';
      profileEmailEl.textContent = 'Sign in to sync your progress.';
    }
  }
  
  // API Key management
  window.saveAPIKey = function() {
    const apiKeyInput = document.getElementById('api-key-input');
    const statusEl = document.getElementById('api-key-status');
    
    if (apiKeyInput && window.aiIntegration) {
      let key = apiKeyInput.value.trim();
      
      // Remove "sk-..." placeholder if user pasted over it
      if (key.includes('...')) {
        key = '';
      }
      
      if (key && key.startsWith('sk-') && key.length > 20) {
        window.aiIntegration.setAPIKey(key);
        if (statusEl) {
          statusEl.innerHTML = '<span style="color: #a1e8af;">✅ API key saved successfully! You can now use AI features.</span>';
          statusEl.style.display = 'block';
        }
        apiKeyInput.value = ''; // Clear for security
        apiKeyInput.type = 'password';
        apiKeyInput.placeholder = 'API key saved (hidden for security)';
        
        // Update AI chat welcome message if open
        if (window.aiChatUI && window.aiChatUI.isOpen) {
          const messagesContainer = document.getElementById('ai-chat-messages');
          if (messagesContainer && messagesContainer.children.length === 1) {
            // Only welcome message, update it
            messagesContainer.innerHTML = '';
            window.aiChatUI.addMessage('assistant', 
              '👋 Hello! I\'m your AI assistant.\n\n' +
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
          }
        }
        
        setTimeout(() => {
          if (statusEl) statusEl.style.display = 'none';
        }, 5000);
      } else if (key && !key.startsWith('sk-')) {
        if (statusEl) {
          statusEl.innerHTML = '<span style="color: #ff4444;">❌ Invalid format. API keys should start with "sk-"</span>';
          statusEl.style.display = 'block';
        }
      } else {
        if (statusEl) {
          statusEl.innerHTML = '<span style="color: #ff4444;">❌ Please enter a valid API key</span>';
          statusEl.style.display = 'block';
        }
      }
    }
  };
  
  // Load saved API key on settings open
  const originalToggleSettings = window.toggleSettings;
  window.toggleSettings = function() {
    originalToggleSettings();
    const apiKeyInput = document.getElementById('api-key-input');
    const statusEl = document.getElementById('api-key-status');
    
    if (apiKeyInput && window.aiIntegration && window.aiIntegration.apiKey) {
      // Show masked version
      const maskedKey = window.aiIntegration.apiKey.substring(0, 7) + '...' + window.aiIntegration.apiKey.substring(window.aiIntegration.apiKey.length - 4);
      apiKeyInput.value = maskedKey;
      apiKeyInput.type = 'text';
      apiKeyInput.readOnly = true;
      apiKeyInput.placeholder = 'API key is saved (click to change)';
      apiKeyInput.style.cursor = 'pointer';
      apiKeyInput.onclick = function() {
        if (this.readOnly) {
          this.value = '';
          this.type = 'password';
          this.readOnly = false;
          this.placeholder = 'sk-...';
          this.style.cursor = 'text';
          if (statusEl) statusEl.style.display = 'none';
        }
      };
      if (statusEl) {
        statusEl.innerHTML = '<span style="color: #a1e8af;">✅ API key is configured and ready to use!</span>';
        statusEl.style.display = 'block';
      }
    } else if (apiKeyInput) {
      apiKeyInput.value = '';
      apiKeyInput.type = 'password';
      apiKeyInput.readOnly = false;
      apiKeyInput.placeholder = 'sk-...';
      apiKeyInput.style.cursor = 'text';
      apiKeyInput.onclick = null;
      if (statusEl) {
        statusEl.innerHTML = '<span style="color: #ff84ce;">⚠️ No API key set. Enter your key above to enable AI features.</span>';
        statusEl.style.display = 'block';
      }
    }
  };
});

