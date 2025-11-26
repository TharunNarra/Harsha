document.addEventListener('DOMContentLoaded', () => {
  const statusEl = document.getElementById('signout-status');
  const keys = ['wise_user', 'wise_guest', 'wise_rooms', 'wise_stats', 'wise_notifications'];
  
  keys.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
  
  if (statusEl) {
    statusEl.textContent = 'All sessions cleared. You can safely close this tab or sign back in.';
  }
  
  setTimeout(() => {
    window.location.href = 'signin.html';
  }, 4000);
});

