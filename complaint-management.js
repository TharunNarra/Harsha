// Complaint Management System
class ComplaintManagement {
  constructor() {
    this.complaints = this.loadComplaints();
    this.statuses = ['Pending', 'In Progress', 'Resolved', 'Closed'];
    this.priorities = ['Low', 'Medium', 'High', 'Urgent'];
    this.init();
  }

  init() {
    this.createUI();
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'complaint-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>📋 Complaint Management</h2>
        <button class="close-panel" onclick="window.complaintMgmt.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="complaint-tabs">
          <button class="tab-btn active" data-tab="new" onclick="window.complaintMgmt.switchTab('new')">
            New Complaint
          </button>
          <button class="tab-btn" data-tab="list" onclick="window.complaintMgmt.switchTab('list')">
            My Complaints
          </button>
          <button class="tab-btn" data-tab="stats" onclick="window.complaintMgmt.switchTab('stats')">
            Statistics
          </button>
        </div>
        
        <div class="tab-content active" id="tab-new">
          <form id="complaint-form" class="complaint-form">
            <div class="form-group">
              <label>Complaint Type:</label>
              <select id="complaint-type" class="select-input" required>
                <option value="">Select type...</option>
                <option value="technical">Technical Issue</option>
                <option value="service">Service Complaint</option>
                <option value="billing">Billing Issue</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Priority:</label>
              <select id="complaint-priority" class="select-input" required>
                <option value="low">Low</option>
                <option value="medium" selected>Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Subject:</label>
              <input type="text" id="complaint-subject" class="text-input" placeholder="Brief description" required />
            </div>
            
            <div class="form-group">
              <label>Description:</label>
              <textarea id="complaint-description" class="textarea-input" rows="6" 
                        placeholder="Describe your complaint in detail..." required></textarea>
            </div>
            
            <div class="form-group">
              <label>Attach File (Optional):</label>
              <input type="file" id="complaint-file" class="file-input" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
            </div>
            
            <button type="submit" class="button-32 large">Submit Complaint</button>
          </form>
        </div>
        
        <div class="tab-content" id="tab-list">
          <div class="filter-bar">
            <select id="filter-status" class="select-input" onchange="window.complaintMgmt.filterComplaints()">
              <option value="all">All Status</option>
              ${this.statuses.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
            <select id="filter-priority" class="select-input" onchange="window.complaintMgmt.filterComplaints()">
              <option value="all">All Priorities</option>
              ${this.priorities.map(p => `<option value="${p}">${p}</option>`).join('')}
            </select>
          </div>
          <div id="complaints-list" class="complaints-list"></div>
        </div>
        
        <div class="tab-content" id="tab-stats">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value" id="total-complaints">0</div>
              <div class="stat-label">Total Complaints</div>
            </div>
            <div class="stat-card">
              <div class="stat-value" id="pending-complaints">0</div>
              <div class="stat-label">Pending</div>
            </div>
            <div class="stat-card">
              <div class="stat-value" id="resolved-complaints">0</div>
              <div class="stat-label">Resolved</div>
            </div>
            <div class="stat-card">
              <div class="stat-value" id="avg-resolution">0</div>
              <div class="stat-label">Avg Resolution (days)</div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    this.loadComplaintsList();
    this.updateStats();
    
    document.getElementById('complaint-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitComplaint();
    });
  }

  submitComplaint() {
    const complaint = {
      id: Date.now().toString(),
      type: document.getElementById('complaint-type').value,
      priority: document.getElementById('complaint-priority').value,
      subject: document.getElementById('complaint-subject').value,
      description: document.getElementById('complaint-description').value,
      status: 'Pending',
      date: new Date().toISOString(),
      updates: []
    };
    
    const fileInput = document.getElementById('complaint-file');
    if (fileInput.files.length > 0) {
      const file = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        complaint.attachment = {
          name: file.name,
          type: file.type,
          size: file.size,
          data: e.target.result
        };
        this.saveComplaint(complaint);
      };
      reader.readAsDataURL(file);
    } else {
      this.saveComplaint(complaint);
    }
  }

  saveComplaint(complaint) {
    this.complaints.push(complaint);
    localStorage.setItem('wise_complaints', JSON.stringify(this.complaints));
    this.showNotification('Complaint submitted successfully!', 'success');
    document.getElementById('complaint-form').reset();
    this.switchTab('list');
    this.loadComplaintsList();
    this.updateStats();
  }

  loadComplaintsList() {
    const list = document.getElementById('complaints-list');
    const filtered = this.getFilteredComplaints();
    
    if (filtered.length === 0) {
      list.innerHTML = '<div class="empty-state">No complaints found</div>';
      return;
    }
    
    list.innerHTML = filtered.map(complaint => `
      <div class="complaint-item priority-${complaint.priority}">
        <div class="complaint-header">
          <div class="complaint-id">#${complaint.id.slice(-6)}</div>
          <div class="complaint-status status-${complaint.status.toLowerCase().replace(' ', '-')}">
            ${complaint.status}
          </div>
        </div>
        <div class="complaint-subject">${complaint.subject}</div>
        <div class="complaint-meta">
          <span class="complaint-type">${complaint.type}</span>
          <span class="complaint-priority">${complaint.priority}</span>
          <span class="complaint-date">${new Date(complaint.date).toLocaleDateString()}</span>
        </div>
        <div class="complaint-actions">
          <button class="button-32 small" onclick="window.complaintMgmt.viewComplaint('${complaint.id}')">
            View Details
          </button>
          ${complaint.status !== 'Resolved' && complaint.status !== 'Closed' ? `
            <button class="button-32 small" onclick="window.complaintMgmt.updateStatus('${complaint.id}')">
              Update Status
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');
  }

  getFilteredComplaints() {
    const statusFilter = document.getElementById('filter-status').value;
    const priorityFilter = document.getElementById('filter-priority').value;
    
    return this.complaints.filter(c => {
      const statusMatch = statusFilter === 'all' || c.status === statusFilter;
      const priorityMatch = priorityFilter === 'all' || c.priority === priorityFilter;
      return statusMatch && priorityMatch;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  filterComplaints() {
    this.loadComplaintsList();
  }

  viewComplaint(id) {
    const complaint = this.complaints.find(c => c.id === id);
    if (!complaint) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>Complaint Details</h3>
          <button onclick="this.closest('.modal-overlay').remove()">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-item">
            <label>ID:</label>
            <span>#${complaint.id.slice(-6)}</span>
          </div>
          <div class="detail-item">
            <label>Type:</label>
            <span>${complaint.type}</span>
          </div>
          <div class="detail-item">
            <label>Priority:</label>
            <span class="priority-${complaint.priority}">${complaint.priority}</span>
          </div>
          <div class="detail-item">
            <label>Status:</label>
            <span class="status-${complaint.status.toLowerCase().replace(' ', '-')}">${complaint.status}</span>
          </div>
          <div class="detail-item">
            <label>Subject:</label>
            <span>${complaint.subject}</span>
          </div>
          <div class="detail-item">
            <label>Description:</label>
            <div class="detail-description">${complaint.description}</div>
          </div>
          ${complaint.attachment ? `
            <div class="detail-item">
              <label>Attachment:</label>
              <a href="${complaint.attachment.data}" download="${complaint.attachment.name}">
                ${complaint.attachment.name}
              </a>
            </div>
          ` : ''}
          <div class="detail-item">
            <label>Date:</label>
            <span>${new Date(complaint.date).toLocaleString()}</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  }

  updateStatus(id) {
    const complaint = this.complaints.find(c => c.id === id);
    if (!complaint) return;
    
    const currentIndex = this.statuses.indexOf(complaint.status);
    const nextStatus = this.statuses[currentIndex + 1] || complaint.status;
    
    complaint.status = nextStatus;
    complaint.updates.push({
      status: nextStatus,
      date: new Date().toISOString(),
      note: 'Status updated'
    });
    
    localStorage.setItem('wise_complaints', JSON.stringify(this.complaints));
    this.loadComplaintsList();
    this.updateStats();
    this.showNotification('Status updated!', 'success');
  }

  updateStats() {
    const total = this.complaints.length;
    const pending = this.complaints.filter(c => c.status === 'Pending').length;
    const resolved = this.complaints.filter(c => c.status === 'Resolved').length;
    
    const resolvedComplaints = this.complaints.filter(c => c.status === 'Resolved');
    let avgDays = 0;
    if (resolvedComplaints.length > 0) {
      const totalDays = resolvedComplaints.reduce((sum, c) => {
        const days = (new Date() - new Date(c.date)) / (1000 * 60 * 60 * 24);
        return sum + days;
      }, 0);
      avgDays = Math.round(totalDays / resolvedComplaints.length);
    }
    
    document.getElementById('total-complaints').textContent = total;
    document.getElementById('pending-complaints').textContent = pending;
    document.getElementById('resolved-complaints').textContent = resolved;
    document.getElementById('avg-resolution').textContent = avgDays;
  }

  switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
    
    if (tab === 'list') {
      this.loadComplaintsList();
    } else if (tab === 'stats') {
      this.updateStats();
    }
  }

  loadComplaints() {
    try {
      return JSON.parse(localStorage.getItem('wise_complaints')) || [];
    } catch {
      return [];
    }
  }

  toggle() {
    const panel = document.getElementById('complaint-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.complaintMgmt = new ComplaintManagement();

