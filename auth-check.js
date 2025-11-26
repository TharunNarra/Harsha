// Authentication Check - Redirect to login if not authenticated
(function() {
  // Check if user is logged in or is a guest
  const user = localStorage.getItem('wise_user') || sessionStorage.getItem('wise_user');
  const guest = sessionStorage.getItem('wise_guest');
  
  // Allow access if user is logged in or is a guest
  // In production, you might want to enforce login
  const allowGuestAccess = false; // Require login each visit
  
  if (!user && !guest && !allowGuestAccess) {
    // Redirect to login if not authenticated and guest access is disabled
    if (!window.location.pathname.includes('signin.html') &&
        !window.location.pathname.includes('login.html') &&
        !window.location.pathname.includes('index.html')) {
      window.location.href = 'signin.html';
    }
  }
  
  // Store authentication status globally
  window.authStatus = {
    isAuthenticated: !!user || !!guest,
    isGuest: !!guest,
    user: user ? JSON.parse(user) : null
  };
  window.addEventListener('beforeunload', () => {
    sessionStorage.removeItem('wise_user');
    sessionStorage.removeItem('wise_guest');
  });
})();
