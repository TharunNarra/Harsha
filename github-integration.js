class GitHubIntegration {
  constructor() {
    this.init();
  }

  init() {
    const panel = document.createElement('div');
    panel.id = 'github-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>🐙 GitHub Hub</h2>
        <button class="close-panel" onclick="window.githubIntegration.toggle()">×</button>
      </div>
      <div class="panel-content">
        <p style="color:#b8c3e0;">Search public repos, issues, or discussions without an API key. Results open in GitHub.</p>
        <div class="form-group">
          <label>Search topic</label>
          <input type="text" id="github-search-input" class="text-input" placeholder="e.g. ASL recognition" />
        </div>
        <div class="form-row">
          <button class="button-32" onclick="window.githubIntegration.openSearch('repositories')">Search Repositories</button>
          <button class="button-32" onclick="window.githubIntegration.openSearch('issues')">Search Issues</button>
          <button class="button-32" onclick="window.githubIntegration.openSearch('discussions')">Search Discussions</button>
        </div>
        <div class="form-group">
          <label>Quick links</label>
          <div class="sidebar-actions">
            <button class="button-32 small" onclick="window.githubIntegration.openUrl('https://github.com/explore')">GitHub Explore</button>
            <button class="button-32 small" onclick="window.githubIntegration.openUrl('https://github.com/topics/sign-language')">Sign Language Topics</button>
            <button class="button-32 small" onclick="window.githubIntegration.openUrl('https://github.com/new')">Create Repository</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  openUrl(url) {
    window.open(url, '_blank');
  }

  openSearch(type) {
    const query = document.getElementById('github-search-input').value.trim() || 'sign language';
    let url = 'https://github.com/search?q=' + encodeURIComponent(query);
    if (type === 'issues') url += '&type=issues';
    if (type === 'discussions') url += '&type=discussions';
    this.openUrl(url);
  }

  toggle() {
    const panel = document.getElementById('github-panel');
    if (panel) panel.classList.toggle('show');
  }
}

window.githubIntegration = new GitHubIntegration();

