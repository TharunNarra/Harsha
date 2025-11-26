// Login Page Functionality
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const togglePassword = document.getElementById('toggle-password');
  const submitButton = document.getElementById('submit-button');
  const guestButton = document.getElementById('guest-button');
  const forgotPasswordLink = document.getElementById('forgot-password');
  const signupLink = document.getElementById('signup-link');
  const googleLogin = document.getElementById('google-login');
  const githubLogin = document.getElementById('github-login');
  const microsoftLogin = document.getElementById('microsoft-login');
  const submitButtonText = submitButton?.querySelector('.button-text');
  const cardTitle = document.querySelector('.card-header h2');
  const cardSubtitle = document.querySelector('.card-header p');
  const authToggleLink = document.getElementById('signup-link');

  let authMode = 'login';
  const registeredEmails = new Set(loadRegisteredEmails());

  function loadRegisteredEmails() {
    try {
      const stored = JSON.parse(localStorage.getItem('wise_registered_emails'));
      if (Array.isArray(stored)) {
        return stored;
      }
    } catch (e) {
      console.warn('Failed to load registered emails', e);
    }
    return [];
  }

  function saveRegisteredEmails() {
    localStorage.setItem('wise_registered_emails', JSON.stringify(Array.from(registeredEmails)));
  }

  function setAuthMode(mode) {
    authMode = mode;
    if (cardTitle) {
      cardTitle.textContent = mode === 'signup' ? 'Create Account' : 'Welcome Back';
    }
    if (cardSubtitle) {
      cardSubtitle.textContent = mode === 'signup'
        ? 'Sign up once with your email to unlock WISE'
        : 'Sign in to continue your journey';
    }
    if (submitButtonText) {
      submitButtonText.textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    }
    if (authToggleLink) {
      authToggleLink.textContent = mode === 'signup'
        ? 'Already have an account? Sign in'
        : 'Sign up for free';
    }
  }

  setAuthMode('login');

  // Toggle password visibility
  if (togglePassword) {
    togglePassword.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      togglePassword.textContent = type === 'password' ? '👁️' : '🙈';
    });
  }

  // Form validation
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showError(message) {
    // Remove existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message show';
    errorDiv.textContent = message;
    loginForm.insertBefore(errorDiv, submitButton);
    
    setTimeout(() => {
      errorDiv.classList.remove('show');
      setTimeout(() => errorDiv.remove(), 500);
    }, 5000);
  }

  function showSuccess(message) {
    const existingSuccess = document.querySelector('.success-message');
    if (existingSuccess) {
      existingSuccess.remove();
    }

    const successDiv = document.createElement('div');
    successDiv.className = 'success-message show';
    successDiv.textContent = message;
    loginForm.insertBefore(successDiv, submitButton);
    
    setTimeout(() => {
      successDiv.classList.remove('show');
      setTimeout(() => successDiv.remove(), 3000);
    }, 3000);
  }

  // Form submission
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = emailInput.value.trim();
      const password = passwordInput.value;
      const rememberMe = document.getElementById('remember-me').checked;

      // Validation
      if (!email) {
        showError('Please enter your email address');
        emailInput.focus();
        return;
      }

      if (!validateEmail(email)) {
        showError('Please enter a valid email address');
        emailInput.focus();
        return;
      }

      if (!password) {
        showError('Please enter your password');
        passwordInput.focus();
        return;
      }

      if (password.length < 6) {
        showError('Password must be at least 6 characters');
        passwordInput.focus();
        return;
      }

      // Show loading state
      submitButton.classList.add('loading');
      submitButton.disabled = true;

      try {
        // Simulate API call (replace with actual authentication)
        await new Promise(resolve => setTimeout(resolve, 1500));

        const normalizedEmail = email.toLowerCase();

        if (authMode === 'signup') {
          if (registeredEmails.has(normalizedEmail)) {
            throw new Error('Account already exists for this email. Please sign in.');
          }
          registeredEmails.add(normalizedEmail);
          saveRegisteredEmails();
        } else {
          if (!registeredEmails.has(normalizedEmail)) {
            throw new Error('No account found. Please sign up first.');
          }
        }

        // Store user session (in a real app, this would be handled by backend)
        const userData = {
          email: normalizedEmail,
          rememberMe: rememberMe,
          loginTime: new Date().toISOString()
        };

        sessionStorage.setItem('wise_user', JSON.stringify(userData));
        triggerLoginNotification(email);
        if (rememberMe) {
          localStorage.setItem('wise_remember_email', email);
        } else {
          localStorage.removeItem('wise_remember_email');
        }
        const successMessage = authMode === 'signup'
          ? 'Account created! Redirecting...'
          : 'Login successful! Redirecting...';
        showSuccess(successMessage);

        setTimeout(() => {
          window.location.href = 'app.html';
        }, 1000);

      } catch (error) {
        showError(error.message || 'Login failed. Please check your credentials and try again.');
        submitButton.classList.remove('loading');
        submitButton.disabled = false;
        return;
      }

      submitButton.classList.remove('loading');
      submitButton.disabled = false;
    });
  }

  // Guest mode
  if (guestButton) {
    guestButton.addEventListener('click', () => {
      // Store guest session
      sessionStorage.setItem('wise_guest', 'true');
      window.location.href = 'app.html';
    });
  }

  // Social login handlers
  if (googleLogin) {
    googleLogin.addEventListener('click', () => {
      showSuccess('Google login coming soon!');
      // In production, implement OAuth flow
    });
  }

  if (githubLogin) {
    githubLogin.addEventListener('click', () => {
      showSuccess('GitHub login coming soon!');
      // In production, implement OAuth flow
    });
  }

  if (microsoftLogin) {
    microsoftLogin.addEventListener('click', () => {
      showSuccess('Microsoft login coming soon!');
      // In production, implement OAuth flow
    });
  }

  // Forgot password
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!email || !validateEmail(email)) {
        showError('Please enter your email address first');
        emailInput.focus();
        return;
      }
      showSuccess(`Password reset link sent to ${email}`);
      // In production, implement password reset flow
    });
  }

  // Sign up link
  if (signupLink) {
    signupLink.addEventListener('click', (e) => {
      e.preventDefault();
      setAuthMode(authMode === 'login' ? 'signup' : 'login');
    });
  }

  // Check if user is already logged in
  const existingUser = sessionStorage.getItem('wise_user');
  const isAuthPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('signin.html');
  if (existingUser && isAuthPage) {
    // User already logged in, redirect to app
    window.location.href = 'app.html';
  }

  const rememberedEmail = localStorage.getItem('wise_remember_email');
  if (rememberedEmail && emailInput) {
    emailInput.value = rememberedEmail;
    document.getElementById('remember-me').checked = true;
  }

  // Input animations with color changes
  [emailInput, passwordInput].forEach((input, index) => {
    if (input) {
      const colors = ['#a1e8af', '#ff84ce', '#84ceff', '#b084ff'];
      
      input.addEventListener('focus', () => {
        input.parentElement.style.transform = 'scale(1.02)';
        const color = colors[index % colors.length];
        input.style.borderColor = color;
        input.parentElement.querySelector('.input-icon').style.filter = `drop-shadow(0 0 8px ${color})`;
      });

      input.addEventListener('blur', () => {
        input.parentElement.style.transform = 'scale(1)';
        input.style.borderColor = '';
        input.parentElement.querySelector('.input-icon').style.filter = '';
      });
      
      input.addEventListener('input', () => {
        if (input.value.length > 0) {
          input.style.borderColor = '#a1e8af';
        } else {
          input.style.borderColor = '';
        }
      });
    }
  });
  
  // Add ripple effect to buttons
  function createRipple(event, button) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    button.appendChild(ripple);
    
    setTimeout(() => {
      ripple.remove();
    }, 600);
  }
  
  // Add ripple to all buttons
  document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', (e) => {
      createRipple(e, button);
    });
  });
});

function triggerLoginNotification(email) {
  const message = `Signed in as ${email}. Phone notification sent.`;
  localStorage.setItem('wise_last_login', new Date().toISOString());
  
  if ('Notification' in window) {
    const fireNotification = () => {
      try {
        new Notification('WISE Login', {
          body: message,
          icon: 'https://img.icons8.com/fluency/48/ok.png',
          tag: 'wise-login'
        });
      } catch (err) {
        console.warn('Notification error:', err);
      }
    };
    
    if (Notification.permission === 'granted') {
      fireNotification();
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          fireNotification();
        }
      });
    }
  }
  
  if (navigator.vibrate) {
    navigator.vibrate([200, 80, 200]);
  }
  
  if (window.advancedFeatures) {
    window.advancedFeatures.showNotification('📱 Login notification delivered to your device.', 'success');
  }
}

