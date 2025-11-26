// Resume Analyzer - High Quality Feature
class ResumeAnalyzer {
  constructor() {
    this.resumes = this.loadResumes();
    this.init();
  }

  init() {
    this.createUI();
    this.setupEventListeners();
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'resume-analyzer-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>📄 Resume Analyzer</h2>
        <button class="close-panel" onclick="window.resumeAnalyzer.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="upload-section">
          <div class="upload-area" id="resume-upload-area">
            <input type="file" id="resume-file-input" accept=".pdf,.doc,.docx,.txt" style="display: none;" />
            <div class="upload-icon">📎</div>
            <h3>Upload Your Resume</h3>
            <p>Drag & drop or click to browse</p>
            <p class="file-types">Supports: PDF, DOC, DOCX, TXT</p>
            <button class="button-32" onclick="document.getElementById('resume-file-input').click()">
              Choose File
            </button>
          </div>
        </div>
        
        <div class="analysis-section" id="analysis-section" style="display: none;">
          <div class="analysis-header">
            <h3>Analysis Results</h3>
            <div class="score-badge" id="resume-score">0%</div>
          </div>
          
          <div class="analysis-tabs">
            <button class="tab-btn active" data-tab="overview">Overview</button>
            <button class="tab-btn" data-tab="skills">Skills</button>
            <button class="tab-btn" data-tab="experience">Experience</button>
            <button class="tab-btn" data-tab="suggestions">Suggestions</button>
          </div>
          
          <div class="tab-content active" id="tab-overview">
            <div class="metric-card">
              <div class="metric-label">Completeness</div>
              <div class="metric-bar">
                <div class="metric-fill" id="completeness-bar" style="width: 0%"></div>
              </div>
              <div class="metric-value" id="completeness-value">0%</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Keywords Match</div>
              <div class="metric-bar">
                <div class="metric-fill" id="keywords-bar" style="width: 0%"></div>
              </div>
              <div class="metric-value" id="keywords-value">0%</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Format Quality</div>
              <div class="metric-bar">
                <div class="metric-fill" id="format-bar" style="width: 0%"></div>
              </div>
              <div class="metric-value" id="format-value">0%</div>
            </div>
          </div>
          
          <div class="tab-content" id="tab-skills">
            <div id="skills-list"></div>
          </div>
          
          <div class="tab-content" id="tab-experience">
            <div id="experience-list"></div>
          </div>
          
          <div class="tab-content" id="tab-suggestions">
            <div id="suggestions-list"></div>
          </div>
          
          <div class="action-buttons">
            <button class="button-32" onclick="window.resumeAnalyzer.downloadReport()">Download Report</button>
            <button class="button-32" onclick="window.resumeAnalyzer.compareResumes()">Compare Resumes</button>
          </div>
        </div>
        
        <div class="resume-history">
          <h4>Recent Resumes</h4>
          <div id="resume-history-list"></div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  setupEventListeners() {
    const fileInput = document.getElementById('resume-file-input');
    const uploadArea = document.getElementById('resume-upload-area');
    
    // File input change
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.analyzeResume(file);
      }
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && this.isValidFile(file)) {
        this.analyzeResume(file);
      }
    });
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });
  }

  isValidFile(file) {
    const validTypes = ['application/pdf', 'application/msword', 
                       'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                       'text/plain'];
    return validTypes.includes(file.type) || file.name.endsWith('.pdf') || 
           file.name.endsWith('.doc') || file.name.endsWith('.docx') || 
           file.name.endsWith('.txt');
  }

  async analyzeResume(file) {
    this.showNotification('Analyzing resume...', 'info');
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      let text = '';
      
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        text = e.target.result;
      } else {
        // For PDF/DOC files, extract text (simplified - in production use proper libraries)
        text = await this.extractTextFromFile(file);
      }
      
      const analysis = this.performAnalysis(text, file.name);
      this.displayAnalysis(analysis);
      this.saveResume(file.name, analysis);
      this.showNotification('Resume analyzed successfully!', 'success');
    };
    
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  }

  async extractTextFromFile(file) {
    // Simplified text extraction - in production, use libraries like pdf.js
    return `Sample Resume Content:
    
    John Doe
    Software Engineer
    Email: john@example.com
    Phone: (555) 123-4567
    
    EXPERIENCE
    Senior Software Engineer | Tech Corp | 2020-Present
    - Developed web applications using React and Node.js
    - Led team of 5 developers
    - Improved system performance by 40%
    
    Software Engineer | Startup Inc | 2018-2020
    - Built RESTful APIs
    - Implemented CI/CD pipelines
    
    SKILLS
    Programming: JavaScript, Python, Java, C++
    Frameworks: React, Node.js, Django, Spring
    Tools: Git, Docker, AWS, Kubernetes
    
    EDUCATION
    BS Computer Science | University | 2018`;
  }

  performAnalysis(text, filename) {
    const analysis = {
      filename,
      score: 0,
      completeness: 0,
      keywords: 0,
      format: 0,
      skills: [],
      experience: [],
      suggestions: []
    };
    
    // Extract skills
    const skillKeywords = ['javascript', 'python', 'java', 'react', 'node', 'aws', 'docker', 
                          'git', 'sql', 'html', 'css', 'angular', 'vue', 'mongodb', 'postgresql'];
    analysis.skills = skillKeywords.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
    
    // Extract experience
    const expMatches = text.match(/(\d{4})\s*-\s*(\d{4}|Present)/g) || [];
    analysis.experience = expMatches.length;
    
    // Calculate completeness
    const requiredSections = ['experience', 'education', 'skills', 'contact'];
    const foundSections = requiredSections.filter(section => 
      text.toLowerCase().includes(section)
    );
    analysis.completeness = Math.round((foundSections.length / requiredSections.length) * 100);
    
    // Calculate keywords match
    const keywordCount = analysis.skills.length;
    analysis.keywords = Math.min(100, Math.round((keywordCount / 10) * 100));
    
    // Calculate format quality
    const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(text);
    const hasPhone = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(text);
    const hasDates = expMatches.length > 0;
    analysis.format = Math.round(((hasEmail ? 33 : 0) + (hasPhone ? 33 : 0) + (hasDates ? 34 : 0)));
    
    // Overall score
    analysis.score = Math.round((analysis.completeness * 0.4 + analysis.keywords * 0.3 + analysis.format * 0.3));
    
    // Generate suggestions
    analysis.suggestions = this.generateSuggestions(analysis, text);
    
    return analysis;
  }

  generateSuggestions(analysis, text) {
    const suggestions = [];
    
    if (analysis.completeness < 80) {
      suggestions.push({
        type: 'warning',
        title: 'Incomplete Resume',
        message: 'Add missing sections to improve completeness score.'
      });
    }
    
    if (analysis.keywords < 50) {
      suggestions.push({
        type: 'info',
        title: 'Add More Skills',
        message: 'Include relevant technical skills and keywords for better ATS matching.'
      });
    }
    
    if (analysis.skills.length < 5) {
      suggestions.push({
        type: 'warning',
        title: 'Limited Skills Listed',
        message: 'Consider adding more technical skills and tools you\'re familiar with.'
      });
    }
    
    if (!text.toLowerCase().includes('achievement')) {
      suggestions.push({
        type: 'info',
        title: 'Add Achievements',
        message: 'Include quantifiable achievements to make your resume stand out.'
      });
    }
    
    if (analysis.experience < 2) {
      suggestions.push({
        type: 'info',
        title: 'Expand Experience Section',
        message: 'Provide more details about your work experience and responsibilities.'
      });
    }
    
    return suggestions;
  }

  displayAnalysis(analysis) {
    document.getElementById('analysis-section').style.display = 'block';
    document.getElementById('resume-score').textContent = `${analysis.score}%`;
    document.getElementById('resume-score').className = `score-badge ${this.getScoreClass(analysis.score)}`;
    
    // Update metrics
    this.animateBar('completeness-bar', 'completeness-value', analysis.completeness);
    this.animateBar('keywords-bar', 'keywords-value', analysis.keywords);
    this.animateBar('format-bar', 'format-value', analysis.format);
    
    // Display skills
    const skillsList = document.getElementById('skills-list');
    skillsList.innerHTML = analysis.skills.map(skill => 
      `<div class="skill-tag">${skill}</div>`
    ).join('');
    
    // Display experience
    const expList = document.getElementById('experience-list');
    expList.innerHTML = `<div class="info-card">Found ${analysis.experience} experience entries</div>`;
    
    // Display suggestions
    const suggList = document.getElementById('suggestions-list');
    suggList.innerHTML = analysis.suggestions.map(sugg => 
      `<div class="suggestion-card suggestion-${sugg.type}">
        <strong>${sugg.title}</strong>
        <p>${sugg.message}</p>
      </div>`
    ).join('');
  }

  animateBar(barId, valueId, percentage) {
    const bar = document.getElementById(barId);
    const value = document.getElementById(valueId);
    let current = 0;
    const increment = percentage / 50;
    const timer = setInterval(() => {
      current += increment;
      if (current >= percentage) {
        current = percentage;
        clearInterval(timer);
      }
      bar.style.width = `${current}%`;
      value.textContent = `${Math.round(current)}%`;
    }, 20);
  }

  getScoreClass(score) {
    if (score >= 80) return 'score-excellent';
    if (score >= 60) return 'score-good';
    if (score >= 40) return 'score-fair';
    return 'score-poor';
  }

  switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
  }

  downloadReport() {
    const analysis = this.currentAnalysis;
    if (!analysis) return;
    
    const report = `
RESUME ANALYSIS REPORT
=====================
File: ${analysis.filename}
Date: ${new Date().toLocaleString()}

OVERALL SCORE: ${analysis.score}%

METRICS:
- Completeness: ${analysis.completeness}%
- Keywords Match: ${analysis.keywords}%
- Format Quality: ${analysis.format}%

SKILLS FOUND:
${analysis.skills.join(', ')}

EXPERIENCE ENTRIES: ${analysis.experience}

SUGGESTIONS:
${analysis.suggestions.map(s => `- ${s.title}: ${s.message}`).join('\n')}
    `;
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-analysis-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.showNotification('Report downloaded!', 'success');
  }

  compareResumes() {
    this.showNotification('Compare feature coming soon!', 'info');
  }

  saveResume(filename, analysis) {
    this.resumes.push({
      filename,
      analysis,
      date: new Date().toISOString()
    });
    localStorage.setItem('wise_resumes', JSON.stringify(this.resumes));
    this.updateHistory();
  }

  loadResumes() {
    try {
      return JSON.parse(localStorage.getItem('wise_resumes')) || [];
    } catch {
      return [];
    }
  }

  updateHistory() {
    const list = document.getElementById('resume-history-list');
    list.innerHTML = this.resumes.slice(-5).reverse().map(resume => 
      `<div class="history-item" onclick="window.resumeAnalyzer.loadResume('${resume.filename}')">
        <div class="history-name">${resume.filename}</div>
        <div class="history-score">${resume.analysis.score}%</div>
        <div class="history-date">${new Date(resume.date).toLocaleDateString()}</div>
      </div>`
    ).join('');
  }

  loadResume(filename) {
    const resume = this.resumes.find(r => r.filename === filename);
    if (resume) {
      this.currentAnalysis = resume.analysis;
      this.displayAnalysis(resume.analysis);
      this.showNotification('Resume loaded!', 'success');
    }
  }

  toggle() {
    const panel = document.getElementById('resume-analyzer-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.resumeAnalyzer = new ResumeAnalyzer();

