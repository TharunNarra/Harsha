// Mock Test System - High Quality Feature
class MockTest {
  constructor() {
    this.currentTest = null;
    this.tests = this.loadTests();
    this.testBank = this.loadTestBank();
    this.init();
  }

  init() {
    this.createUI();
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'mock-test-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>📝 Mock Test</h2>
        <button class="close-panel" onclick="window.mockTest.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="test-setup" id="test-setup">
          <h3>Create Your Test</h3>
          <div class="setup-options">
            <div class="option-group">
              <label>Subject:</label>
              <select id="test-subject" class="select-input">
                <option value="programming">Programming</option>
                <option value="mathematics">Mathematics</option>
                <option value="science">Science</option>
                <option value="general">General Knowledge</option>
              </select>
            </div>
            <div class="option-group">
              <label>Number of Questions:</label>
              <input type="number" id="test-questions" class="number-input" value="10" min="5" max="50" />
            </div>
            <div class="option-group">
              <label>Time Limit (minutes):</label>
              <input type="number" id="test-time" class="number-input" value="30" min="10" max="180" />
            </div>
            <div class="option-group">
              <label>Question Type:</label>
              <select id="question-type" class="select-input">
                <option value="multiple-choice">Multiple Choice</option>
                <option value="true-false">True/False</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
            <button class="button-32 large" onclick="window.mockTest.startTest()">
              Start Test
            </button>
          </div>
        </div>
        
        <div class="test-active" id="test-active" style="display: none;">
          <div class="test-header">
            <div class="timer" id="test-timer">30:00</div>
            <div class="progress-bar">
              <div class="progress-fill" id="test-progress" style="width: 0%"></div>
            </div>
            <div class="question-counter">
              Question <span id="test-question-num">1</span> of <span id="test-total-questions">10</span>
            </div>
          </div>
          
          <div class="question-card">
            <div class="question-number">Question <span id="q-num">1</span></div>
            <div class="question-text" id="test-question-text"></div>
            <div class="question-options" id="test-options"></div>
          </div>
          
          <div class="test-navigation">
            <button class="button-32 secondary" onclick="window.mockTest.previousQuestion()" id="prev-btn">Previous</button>
            <button class="button-32" onclick="window.mockTest.nextQuestion()" id="next-btn">Next</button>
            <button class="button-32" onclick="window.mockTest.submitTest()" id="submit-btn">Submit Test</button>
          </div>
          
          <div class="question-palette" id="question-palette"></div>
        </div>
        
        <div class="test-results" id="test-results" style="display: none;">
          <h3>Test Results</h3>
          <div class="results-summary">
            <div class="result-card large">
              <div class="result-label">Your Score</div>
              <div class="result-value big" id="test-final-score">0%</div>
            </div>
            <div class="result-stats">
              <div class="stat-item">
                <span class="stat-label">Correct:</span>
                <span class="stat-value correct" id="correct-answers">0</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Incorrect:</span>
                <span class="stat-value incorrect" id="incorrect-answers">0</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Unanswered:</span>
                <span class="stat-value" id="unanswered-questions">0</span>
              </div>
            </div>
          </div>
          <div class="detailed-results" id="detailed-results"></div>
          <div class="action-buttons">
            <button class="button-32" onclick="window.mockTest.downloadResults()">Download Results</button>
            <button class="button-32" onclick="window.mockTest.reviewAnswers()">Review Answers</button>
            <button class="button-32" onclick="window.mockTest.startNewTest()">New Test</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  loadTestBank() {
    return {
      programming: [
        {
          q: "What is the time complexity of binary search?",
          options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
          correct: 1,
          explanation: "Binary search divides the search space in half each iteration, resulting in O(log n) time complexity."
        },
        {
          q: "Which data structure follows LIFO principle?",
          options: ["Queue", "Stack", "Array", "Linked List"],
          correct: 1,
          explanation: "Stack follows Last In First Out (LIFO) principle."
        },
        {
          q: "What does HTML stand for?",
          options: ["HyperText Markup Language", "High-level Text Markup Language", "Hyperlink Text Markup Language", "Home Tool Markup Language"],
          correct: 0,
          explanation: "HTML stands for HyperText Markup Language."
        }
      ],
      mathematics: [
        {
          q: "What is the derivative of x²?",
          options: ["x", "2x", "x²", "2x²"],
          correct: 1,
          explanation: "The derivative of x² is 2x using the power rule."
        },
        {
          q: "What is the value of π (pi) approximately?",
          options: ["3.14", "3.14159", "3.14159265", "All of the above"],
          correct: 3,
          explanation: "π is approximately 3.14159... and all options are valid approximations."
        }
      ],
      science: [
        {
          q: "What is the chemical symbol for water?",
          options: ["H2O", "CO2", "O2", "NaCl"],
          correct: 0,
          explanation: "H2O is the chemical formula for water (2 hydrogen atoms, 1 oxygen atom)."
        },
        {
          q: "What is the speed of light in vacuum?",
          options: ["300,000 km/s", "150,000 km/s", "450,000 km/s", "600,000 km/s"],
          correct: 0,
          explanation: "The speed of light in vacuum is approximately 300,000 km/s."
        }
      ],
      general: [
        {
          q: "What is the capital of France?",
          options: ["London", "Berlin", "Paris", "Madrid"],
          correct: 2,
          explanation: "Paris is the capital city of France."
        },
        {
          q: "Who wrote 'Romeo and Juliet'?",
          options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
          correct: 1,
          explanation: "William Shakespeare wrote the famous play 'Romeo and Juliet'."
        }
      ]
    };
  }

  startTest() {
    const subject = document.getElementById('test-subject').value;
    const numQuestions = parseInt(document.getElementById('test-questions').value);
    const timeLimit = parseInt(document.getElementById('test-time').value);
    const questionType = document.getElementById('question-type').value;
    
    const questions = this.getQuestions(subject, numQuestions, questionType);
    
    this.currentTest = {
      subject,
      questions,
      answers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      timeLimit: timeLimit * 60,
      currentIndex: 0
    };
    
    document.getElementById('test-setup').style.display = 'none';
    document.getElementById('test-active').style.display = 'block';
    document.getElementById('test-total-questions').textContent = questions.length;
    
    this.startTimer(timeLimit);
    this.showQuestion(0);
    this.createQuestionPalette();
  }

  getQuestions(subject, count, type) {
    const bank = this.testBank[subject] || this.testBank.programming;
    const shuffled = this.shuffleArray([...bank]).slice(0, count);
    return shuffled;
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
    const question = this.currentTest.questions[index];
    document.getElementById('test-question-text').textContent = question.q;
    document.getElementById('q-num').textContent = index + 1;
    document.getElementById('test-question-num').textContent = index + 1;
    
    const optionsDiv = document.getElementById('test-options');
    optionsDiv.innerHTML = question.options.map((opt, idx) => `
      <label class="option-label ${this.currentTest.answers[index] === idx ? 'selected' : ''}">
        <input type="radio" name="answer" value="${idx}" 
               ${this.currentTest.answers[index] === idx ? 'checked' : ''}
               onchange="window.mockTest.selectAnswer(${idx})" />
        <span class="option-text">${opt}</span>
      </label>
    `).join('');
    
    this.updateProgress();
    this.updateNavigation();
    this.updatePalette();
  }

  selectAnswer(answerIndex) {
    this.currentTest.answers[this.currentTest.currentIndex] = answerIndex;
    this.updatePalette();
    document.querySelectorAll('.option-label').forEach((label, idx) => {
      label.classList.toggle('selected', idx === answerIndex);
    });
  }

  nextQuestion() {
    if (this.currentTest.currentIndex < this.currentTest.questions.length - 1) {
      this.currentTest.currentIndex++;
      this.showQuestion(this.currentTest.currentIndex);
    }
  }

  previousQuestion() {
    if (this.currentTest.currentIndex > 0) {
      this.currentTest.currentIndex--;
      this.showQuestion(this.currentTest.currentIndex);
    }
  }

  createQuestionPalette() {
    const palette = document.getElementById('question-palette');
    palette.innerHTML = this.currentTest.questions.map((q, idx) => `
      <button class="palette-btn ${this.currentTest.answers[idx] !== null ? 'answered' : ''}" 
              onclick="window.mockTest.goToQuestion(${idx})">
        ${idx + 1}
      </button>
    `).join('');
  }

  goToQuestion(index) {
    this.currentTest.currentIndex = index;
    this.showQuestion(index);
  }

  updatePalette() {
    document.querySelectorAll('.palette-btn').forEach((btn, idx) => {
      btn.classList.toggle('answered', this.currentTest.answers[idx] !== null);
      btn.classList.toggle('current', idx === this.currentTest.currentIndex);
    });
  }

  updateProgress() {
    const answered = this.currentTest.answers.filter(a => a !== null).length;
    const progress = (answered / this.currentTest.questions.length) * 100;
    document.getElementById('test-progress').style.width = `${progress}%`;
  }

  updateNavigation() {
    document.getElementById('prev-btn').disabled = this.currentTest.currentIndex === 0;
    document.getElementById('next-btn').disabled = 
      this.currentTest.currentIndex === this.currentTest.questions.length - 1;
  }

  startTimer(minutes) {
    let seconds = minutes * 60;
    this.testTimer = setInterval(() => {
      seconds--;
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      document.getElementById('test-timer').textContent = 
        `${mins}:${secs.toString().padStart(2, '0')}`;
      
      if (seconds <= 0) {
        this.submitTest();
      }
    }, 1000);
  }

  submitTest() {
    if (this.testTimer) {
      clearInterval(this.testTimer);
    }
    
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    
    this.currentTest.questions.forEach((q, idx) => {
      if (this.currentTest.answers[idx] === null) {
        unanswered++;
      } else if (this.currentTest.answers[idx] === q.correct) {
        correct++;
      } else {
        incorrect++;
      }
    });
    
    const score = Math.round((correct / this.currentTest.questions.length) * 100);
    
    document.getElementById('test-active').style.display = 'none';
    document.getElementById('test-results').style.display = 'block';
    document.getElementById('test-final-score').textContent = `${score}%`;
    document.getElementById('correct-answers').textContent = correct;
    document.getElementById('incorrect-answers').textContent = incorrect;
    document.getElementById('unanswered-questions').textContent = unanswered;
    
    const detailedResults = document.getElementById('detailed-results');
    detailedResults.innerHTML = this.currentTest.questions.map((q, idx) => {
      const userAnswer = this.currentTest.answers[idx];
      const isCorrect = userAnswer === q.correct;
      return `
        <div class="result-item ${isCorrect ? 'correct' : 'incorrect'}">
          <div class="result-question">Q${idx + 1}: ${q.q}</div>
          <div class="result-answer">
            Your Answer: ${userAnswer !== null ? q.options[userAnswer] : 'Not answered'}
            ${isCorrect ? '✓' : `✗ (Correct: ${q.options[q.correct]})`}
          </div>
          <div class="result-explanation">${q.explanation}</div>
        </div>
      `;
    }).join('');
    
    this.saveTest(score, correct, incorrect, unanswered);
  }

  reviewAnswers() {
    // Show review mode
    this.showNotification('Review mode activated', 'info');
  }

  startNewTest() {
    document.getElementById('test-results').style.display = 'none';
    document.getElementById('test-setup').style.display = 'block';
    this.currentTest = null;
  }

  downloadResults() {
    const report = this.generateReport();
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test-results-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    this.showNotification('Results downloaded!', 'success');
  }

  generateReport() {
    const test = this.currentTest;
    let correct = 0, incorrect = 0, unanswered = 0;
    
    test.questions.forEach((q, idx) => {
      if (test.answers[idx] === null) unanswered++;
      else if (test.answers[idx] === q.correct) correct++;
      else incorrect++;
    });
    
    return `
MOCK TEST REPORT
================
Subject: ${test.subject}
Date: ${new Date().toLocaleString()}

SCORE: ${Math.round((correct / test.questions.length) * 100)}%

STATISTICS:
- Correct: ${correct}
- Incorrect: ${incorrect}
- Unanswered: ${unanswered}
- Total: ${test.questions.length}

DETAILED RESULTS:
${test.questions.map((q, idx) => `
${idx + 1}. ${q.q}
   Your Answer: ${test.answers[idx] !== null ? q.options[test.answers[idx]] : 'Not answered'}
   Correct Answer: ${q.options[q.correct]}
   ${test.answers[idx] === q.correct ? '✓ Correct' : '✗ Incorrect'}
   Explanation: ${q.explanation}
`).join('\n')}
    `;
  }

  saveTest(score, correct, incorrect, unanswered) {
    this.tests.push({
      ...this.currentTest,
      score,
      correct,
      incorrect,
      unanswered,
      date: new Date().toISOString()
    });
    localStorage.setItem('wise_tests', JSON.stringify(this.tests));
  }

  loadTests() {
    try {
      return JSON.parse(localStorage.getItem('wise_tests')) || [];
    } catch {
      return [];
    }
  }

  toggle() {
    const panel = document.getElementById('mock-test-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.mockTest = new MockTest();

