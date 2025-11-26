// Features Menu Handler
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('features-menu-btn');
  const menu = document.getElementById('features-menu');
  
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && e.target !== menuBtn) {
        menu.style.display = 'none';
      }
    });
    
    // Close menu when a feature is opened
    document.querySelectorAll('.dropdown-item').forEach(item => {
      item.addEventListener('click', () => {
        menu.style.display = 'none';
      });
    });
  }
});

