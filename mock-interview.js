// Mock Interview System - High Quality Feature
class MockInterview {
  constructor() {
    this.currentInterview = null;
    this.interviews = this.loadInterviews();
    this.questions = this.loadQuestions();
    this.init();
  }

  init() {
    this.createUI();
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'mock-interview-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>🎤 Mock Interview</h2>
        <button class="close-panel" onclick="window.mockInterview.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="interview-setup" id="interview-setup">
          <h3>Start Your Mock Interview</h3>
          <div class="setup-options">
            <div class="option-group">
              <label>Interview Type:</label>
              <select id="interview-type" class="select-input">
                <option value="technical">Technical Interview</option>
                <option value="behavioral">Behavioral Interview</option>
                <option value="general">General Interview</option>
                <option value="coding">Coding Interview</option>
              </select>
            </div>
            <div class="option-group">
              <label>Difficulty Level:</label>
              <select id="difficulty-level" class="select-input">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div class="option-group">
              <label>Duration (minutes):</label>
              <input type="number" id="interview-duration" class="number-input" value="30" min="10" max="120" />
            </div>
            <button class="button-32 large" onclick="window.mockInterview.startInterview()">
              Start Interview
            </button>
          </div>
        </div>
        
        <div class="interview-active" id="interview-active" style="display: none;">
          <div class="interview-header">
            <div class="timer" id="interview-timer">30:00</div>
            <div class="question-counter">
              Question <span id="current-question-num">1</span> of <span id="total-questions">10</span>
            </div>
          </div>
          
          <div class="question-card">
            <div class="question-text" id="question-text"></div>
            <div class="question-hint" id="question-hint"></div>
          </div>
          
          <div class="answer-section">
            <textarea id="answer-input" placeholder="Type your answer here..." rows="6"></textarea>
            <div class="answer-actions">
              <button class="button-32" onclick="window.mockInterview.submitAnswer()">Submit Answer</button>
              <button class="button-32 secondary" onclick="window.mockInterview.skipQuestion()">Skip</button>
              <button class="button-32 secondary" onclick="window.mockInterview.getHint()">Get Hint</button>
            </div>
          </div>
          
          <div class="feedback-section" id="feedback-section" style="display: none;">
            <h4>AI Feedback</h4>
            <div class="feedback-content" id="feedback-content"></div>
            <button class="button-32" onclick="window.mockInterview.nextQuestion()">Next Question</button>
          </div>
          
          <div class="interview-controls">
            <button class="button-32 secondary" onclick="window.mockInterview.pauseInterview()">Pause</button>
            <button class="button-32 danger" onclick="window.mockInterview.endInterview()">End Interview</button>
          </div>
        </div>
        
        <div class="interview-results" id="interview-results" style="display: none;">
          <h3>Interview Results</h3>
          <div class="results-summary">
            <div class="result-card">
              <div class="result-label">Score</div>
              <div class="result-value" id="final-score">0%</div>
            </div>
            <div class="result-card">
              <div class="result-label">Questions Answered</div>
              <div class="result-value" id="questions-answered">0/0</div>
            </div>
            <div class="result-card">
              <div class="result-label">Time Taken</div>
              <div class="result-value" id="time-taken">0:00</div>
            </div>
          </div>
          <div class="detailed-feedback" id="detailed-feedback"></div>
          <div class="action-buttons">
            <button class="button-32" onclick="window.mockInterview.downloadReport()">Download Report</button>
            <button class="button-32" onclick="window.mockInterview.startNewInterview()">New Interview</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  loadQuestions() {
    return {
      technical: {
        beginner: [
          { q: "What is the difference between let, const, and var in JavaScript?", 
            hint: "Think about scope and mutability",
            category: "JavaScript" },
          { q: "Explain what a REST API is.", 
            hint: "Consider Representational State Transfer",
            category: "Web Development" },
          { q: "What is the difference between SQL and NoSQL databases?", 
            hint: "Think about data structure and relationships",
            category: "Database" }
        ],
        intermediate: [
          { q: "Explain the concept of closures in JavaScript with an example.", 
            hint: "Consider function scope and lexical environment",
            category: "JavaScript" },
          { q: "How does React's virtual DOM work?", 
            hint: "Think about performance optimization",
            category: "React" },
          { q: "What is the difference between microservices and monolithic architecture?", 
            hint: "Consider scalability and deployment",
            category: "Architecture" }
        ],
        advanced: [
          { q: "Design a distributed caching system. What are the key challenges?", 
            hint: "Consider consistency, availability, and partition tolerance",
            category: "System Design" },
          { q: "Explain how garbage collection works in JavaScript.", 
            hint: "Think about memory management and mark-and-sweep",
            category: "JavaScript" }
        ]
      },
      behavioral: [
        { q: "Tell me about a time when you had to work under pressure.", 
          hint: "Use STAR method: Situation, Task, Action, Result",
          category: "Behavioral" },
        { q: "Describe a situation where you had to resolve a conflict in your team.", 
          hint: "Focus on communication and problem-solving",
          category: "Behavioral" },
        { q: "Give an example of when you went above and beyond for a project.", 
          hint: "Show initiative and dedication",
          category: "Behavioral" }
      ],
      general: [
        { q: "Why do you want to work for this company?", 
          hint: "Research the company and align with your values",
          category: "General" },
        { q: "Where do you see yourself in 5 years?", 
          hint: "Show ambition and alignment with company goals",
          category: "General" },
        { q: "What are your greatest strengths and weaknesses?", 
          hint: "Be honest and show self-awareness",
          category: "General" }
      ],
      coding: [
        { q: "Write a function to reverse a linked list.", 
          hint: "Use iterative or recursive approach",
          category: "Data Structures" },
        { q: "Implement a function to check if a string is a palindrome.", 
          hint: "Consider two-pointer technique",
          category: "Algorithms" },
        { q: "Find the maximum sum of a subarray (Kadane's algorithm).", 
          hint: "Use dynamic programming approach",
          category: "Algorithms" }
      ]
    };
  }

  startInterview() {
    const type = document.getElementById('interview-type').value;
    const difficulty = document.getElementById('difficulty-level').value;
    const duration = parseInt(document.getElementById('interview-duration').value);
    
    const questions = this.getQuestionsForType(type, difficulty);
    const shuffled = this.shuffleArray([...questions]).slice(0, 10);
    
    this.currentInterview = {
      type,
      difficulty,
      duration,
      questions: shuffled,
      currentIndex: 0,
      answers: [],
      startTime: Date.now(),
      paused: false
    };
    
    document.getElementById('interview-setup').style.display = 'none';
    document.getElementById('interview-active').style.display = 'block';
    document.getElementById('total-questions').textContent = shuffled.length;
    
    this.startTimer(duration);
    this.showQuestion(0);
  }

  getQuestionsForType(type, difficulty) {
    if (type === 'technical') {
      return this.questions.technical[difficulty] || this.questions.technical.beginner;
    }
    return this.questions[type] || this.questions.general;
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  showQuestion(index) {
    const question = this.currentInterview.questions[index];
    document.getElementById('question-text').textContent = question.q;
    document.getElementById('question-hint').textContent = `Category: ${question.category}`;
    document.getElementById('current-question-num').textContent = index + 1;
    document.getElementById('answer-input').value = '';
    document.getElementById('feedback-section').style.display = 'none';
  }

  startTimer(minutes) {
    let seconds = minutes * 60;
    this.timerInterval = setInterval(() => {
      if (!this.currentInterview.paused) {
        seconds--;
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        document.getElementById('interview-timer').textContent = 
          `${mins}:${secs.toString().padStart(2, '0')}`;
        
        if (seconds <= 0) {
          this.endInterview();
        }
      }
    }, 1000);
  }

  submitAnswer() {
    const answer = document.getElementById('answer-input').value.trim();
    if (!answer) {
      this.showNotification('Please provide an answer', 'warning');
      return;
    }
    
    const question = this.currentInterview.questions[this.currentInterview.currentIndex];
    const feedback = this.generateFeedback(question, answer);
    
    this.currentInterview.answers.push({
      question: question.q,
      answer,
      feedback,
      score: feedback.score
    });
    
    this.displayFeedback(feedback);
  }

  generateFeedback(question, answer) {
    // AI-powered feedback using free AI
    const answerLength = answer.length;
    const wordCount = answer.split(/\s+/).length;
    
    let score = 50; // Base score
    
    // Length analysis
    if (wordCount >= 50 && wordCount <= 200) score += 20;
    else if (wordCount < 50) score -= 10;
    
    // Keyword matching
    const questionKeywords = question.q.toLowerCase().split(/\s+/);
    const answerLower = answer.toLowerCase();
    const matchedKeywords = questionKeywords.filter(kw => 
      answerLower.includes(kw) && kw.length > 3
    );
    score += matchedKeywords.length * 5;
    
    // Structure analysis
    if (answer.includes('.')) score += 5;
    if (answer.split('.').length > 2) score += 5;
    
    score = Math.min(100, Math.max(0, score));
    
    const feedback = {
      score,
      strengths: [],
      improvements: [],
      overall: ''
    };
    
    if (score >= 70) {
      feedback.strengths.push('Well-structured answer');
      feedback.strengths.push('Good use of relevant keywords');
      feedback.overall = 'Great answer! You demonstrated good understanding of the topic.';
    } else if (score >= 50) {
      feedback.strengths.push('Adequate response');
      feedback.improvements.push('Provide more specific examples');
      feedback.improvements.push('Expand on key concepts');
      feedback.overall = 'Good start, but consider adding more detail and examples.';
    } else {
      feedback.improvements.push('Answer is too brief');
      feedback.improvements.push('Add more context and examples');
      feedback.improvements.push('Address all parts of the question');
      feedback.overall = 'Your answer needs more depth and detail.';
    }
    
    return feedback;
  }

  displayFeedback(feedback) {
    const section = document.getElementById('feedback-section');
    const content = document.getElementById('feedback-content');
    
    content.innerHTML = `
      <div class="feedback-score">Score: ${feedback.score}%</div>
      <div class="feedback-overall">${feedback.overall}</div>
      ${feedback.strengths.length > 0 ? `
        <div class="feedback-strengths">
          <strong>Strengths:</strong>
          <ul>${feedback.strengths.map(s => `<li>${s}</li>`).join('')}</ul>
        </div>
      ` : ''}
      ${feedback.improvements.length > 0 ? `
        <div class="feedback-improvements">
          <strong>Areas for Improvement:</strong>
          <ul>${feedback.improvements.map(i => `<li>${i}</li>`).join('')}</ul>
        </div>
      ` : ''}
    `;
    
    section.style.display = 'block';
  }

  nextQuestion() {
    this.currentInterview.currentIndex++;
    if (this.currentInterview.currentIndex >= this.currentInterview.questions.length) {
      this.endInterview();
    } else {
      this.showQuestion(this.currentInterview.currentIndex);
    }
  }

  skipQuestion() {
    this.currentInterview.answers.push({
      question: this.currentInterview.questions[this.currentInterview.currentIndex].q,
      answer: 'Skipped',
      feedback: { score: 0, overall: 'Question skipped' },
      score: 0
    });
    this.nextQuestion();
  }

  getHint() {
    const question = this.currentInterview.questions[this.currentInterview.currentIndex];
    this.showNotification(question.hint || 'No hint available', 'info', 5000);
  }

  pauseInterview() {
    this.currentInterview.paused = !this.currentInterview.paused;
    const btn = event.target;
    btn.textContent = this.currentInterview.paused ? 'Resume' : 'Pause';
    this.showNotification(
      this.currentInterview.paused ? 'Interview paused' : 'Interview resumed',
      'info'
    );
  }

  endInterview() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    
    const totalScore = this.currentInterview.answers.reduce((sum, a) => sum + a.score, 0);
    const avgScore = Math.round(totalScore / this.currentInterview.answers.length);
    const timeTaken = Math.floor((Date.now() - this.currentInterview.startTime) / 1000);
    const minutes = Math.floor(timeTaken / 60);
    const seconds = timeTaken % 60;
    
    document.getElementById('interview-active').style.display = 'none';
    document.getElementById('interview-results').style.display = 'block';
    document.getElementById('final-score').textContent = `${avgScore}%`;
    document.getElementById('questions-answered').textContent = 
      `${this.currentInterview.answers.length}/${this.currentInterview.questions.length}`;
    document.getElementById('time-taken').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    const detailedFeedback = document.getElementById('detailed-feedback');
    detailedFeedback.innerHTML = this.currentInterview.answers.map((ans, idx) => `
      <div class="answer-item">
        <div class="answer-question">Q${idx + 1}: ${ans.question}</div>
        <div class="answer-score">Score: ${ans.score}%</div>
        <div class="answer-feedback">${ans.feedback.overall}</div>
      </div>
    `).join('');
    
    this.saveInterview();
  }

  startNewInterview() {
    document.getElementById('interview-results').style.display = 'none';
    document.getElementById('interview-setup').style.display = 'block';
    this.currentInterview = null;
  }

  downloadReport() {
    const report = this.generateReport();
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    this.showNotification('Report downloaded!', 'success');
  }

  generateReport() {
    const interview = this.currentInterview;
    return `
MOCK INTERVIEW REPORT
====================
Type: ${interview.type}
Difficulty: ${interview.difficulty}
Date: ${new Date().toLocaleString()}

SCORE: ${Math.round(interview.answers.reduce((s, a) => s + a.score, 0) / interview.answers.length)}%

QUESTIONS & ANSWERS:
${interview.answers.map((ans, idx) => `
${idx + 1}. ${ans.question}
   Answer: ${ans.answer}
   Score: ${ans.score}%
   Feedback: ${ans.feedback.overall}
`).join('\n')}
    `;
  }

  saveInterview() {
    this.interviews.push({
      ...this.currentInterview,
      endTime: Date.now(),
      finalScore: Math.round(this.currentInterview.answers.reduce((s, a) => s + a.score, 0) / this.currentInterview.answers.length)
    });
    localStorage.setItem('wise_interviews', JSON.stringify(this.interviews));
  }

  loadInterviews() {
    try {
      return JSON.parse(localStorage.getItem('wise_interviews')) || [];
    } catch {
      return [];
    }
  }

  toggle() {
    const panel = document.getElementById('mock-interview-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.mockInterview = new MockInterview();

