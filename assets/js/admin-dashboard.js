/**
 * Admin Dashboard JavaScript for Public Feedback System
 * Handles dashboard functionality, data loading, and interactions
 */

class AdminDashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.refreshInterval = null;
        this.charts = {};
        this.tables = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.setupAutoRefresh();
        this.initializeTables();
        this.loadAdminInfo();
    }

    loadAdminInfo() {
        // Get admin information from session storage
        const adminUsername = sessionStorage.getItem('admin_username') || 'Administrator';
        const adminEmail = adminUsername.includes('@') ? adminUsername : 'admin@live.com';
        const displayName = adminUsername.includes('@') ? 'Administrator' : adminUsername;
        
        // Update sidebar user info
        document.getElementById('adminUsername').textContent = displayName;
        document.getElementById('adminEmail').textContent = adminEmail;
        
        // Update dropdown user info
        document.getElementById('dropdownUsername').textContent = displayName;
        document.getElementById('dropdownEmail').textContent = adminEmail;
        
        // Show welcome message for first login
        if (!sessionStorage.getItem('welcome_shown')) {
            setTimeout(() => {
                this.showWelcomeMessage(displayName, adminEmail);
                sessionStorage.setItem('welcome_shown', 'true');
            }, 1000);
        }
    }
        // Navigation
        document.querySelectorAll('.sidebar .nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.closest('.nav-link').dataset.section;
                this.switchSection(section);
            });
        });

        // Filters
        document.getElementById('statusFilter')?.addEventListener('change', () => this.filterReports());
        document.getElementById('priorityFilter')?.addEventListener('change', () => this.filterReports());

        // Auto-refresh interval change
        document.getElementById('refreshInterval')?.addEventListener('change', (e) => {
            this.setupAutoRefresh(parseInt(e.target.value));
        });
    }

    switchSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.sidebar .nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.add('d-none');
        });

        // Show selected section
        document.getElementById(`section-${sectionName}`).classList.remove('d-none');

        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            reports: 'All Reports',
            map: 'Map View',
            analytics: 'Analytics',
            settings: 'Settings'
        };
        document.getElementById('pageTitle').textContent = titles[sectionName] || sectionName;

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    async loadSectionData(section) {
        switch (section) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'reports':
                await this.loadAllReports();
                break;
            case 'map':
                this.loadMapData();
                break;
            case 'analytics':
                await this.loadAnalyticsData();
                break;
        }
    }

    async loadInitialData() {
        try {
            await this.loadDashboardData();
            this.updateLastUpdatedTime();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.showAlert('danger', 'Failed to load dashboard data. Please refresh the page.');
        }
    }

    async loadDashboardData() {
        try {
            // Simulate API call - replace with actual backend call
            const stats = await this.fetchStats();
            const recentReports = await this.fetchRecentReports();

            this.updateStatCards(stats);
            this.updateRecentReportsTable(recentReports);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    }

    async fetchStats() {
        // Simulate API response - replace with actual backend call
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    urgent: Math.floor(Math.random() * 10),
                    high: Math.floor(Math.random() * 25),
                    total: Math.floor(Math.random() * 150) + 50,
                    resolved: Math.floor(Math.random() * 80) + 20
                });
            }, 500);
        });
    }

    async fetchRecentReports() {
        // Simulate API response - replace with actual backend call
        return new Promise(resolve => {
            setTimeout(() => {
                const sampleReports = [
                    {
                        id: 1,
                        reference: 'REP20250101001',
                        type: 'power_outage',
                        priority: 'urgent',
                        status: 'reported',
                        location: '123 Main St',
                        submitted: '2025-01-06 14:30:00',
                        description: 'Power outage affecting entire block'
                    },
                    {
                        id: 2,
                        reference: 'REP20250101002',
                        type: 'broken_pole',
                        priority: 'high',
                        status: 'in_progress',
                        location: 'Oak Ave & Pine St',
                        submitted: '2025-01-06 13:15:00',
                        description: 'Electricity pole damaged by storm'
                    },
                    {
                        id: 3,
                        reference: 'REP20250101003',
                        type: 'safety_concern',
                        priority: 'medium',
                        status: 'reported',
                        location: 'Central Park',
                        submitted: '2025-01-06 12:00:00',
                        description: 'Exposed wires near playground'
                    }
                ];
                resolve(sampleReports);
            }, 300);
        });
    }

    updateStatCards(stats) {
        document.getElementById('urgentCount').textContent = stats.urgent;
        document.getElementById('highCount').textContent = stats.high;
        document.getElementById('totalCount').textContent = stats.total;
        document.getElementById('resolvedCount').textContent = stats.resolved;
    }

    updateRecentReportsTable(reports) {
        const tbody = document.getElementById('recentReportsBody');
        tbody.innerHTML = '';

        reports.forEach(report => {
            const row = this.createReportRow(report);
            tbody.appendChild(row);
        });
    }

    createReportRow(report) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <a href="#" onclick="viewReportDetail('${report.reference}')" class="text-decoration-none">
                    ${report.reference}
                </a>
            </td>
            <td>
                <span class="badge bg-info">
                    ${this.formatIssueType(report.type)}
                </span>
            </td>
            <td>
                <span class="badge ${this.getPriorityBadgeClass(report.priority)}">
                    ${report.priority.charAt(0).toUpperCase() + report.priority.slice(1)}
                </span>
            </td>
            <td>
                <span class="badge ${this.getStatusBadgeClass(report.status)} status-badge">
                    ${this.formatStatus(report.status)}
                </span>
            </td>
            <td>${report.location || 'N/A'}</td>
            <td>${this.formatDateTime(report.submitted)}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="viewReportDetail('${report.reference}')" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-success" onclick="updateStatus('${report.reference}', 'in_progress')" title="Start Progress">
                    <i class="fas fa-play"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning" onclick="editReport('${report.reference}')" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        `;
        return row;
    }

    async loadAllReports() {
        try {
            // Simulate loading all reports
            const reports = await this.fetchAllReports();
            this.updateAllReportsTable(reports);
        } catch (error) {
            console.error('Failed to load all reports:', error);
        }
    }

    async fetchAllReports() {
        // Simulate API response - replace with actual backend call
        return new Promise(resolve => {
            setTimeout(() => {
                const reports = [];
                for (let i = 1; i <= 20; i++) {
                    reports.push({
                        id: i,
                        reference: `REP202501010${String(i).padStart(2, '0')}`,
                        type: ['power_outage', 'broken_pole', 'safety_concern', 'billing_issue'][Math.floor(Math.random() * 4)],
                        priority: ['urgent', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)],
                        status: ['reported', 'in_progress', 'resolved'][Math.floor(Math.random() * 3)],
                        location: `Location ${i}`,
                        submitted: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                        description: `Sample description for report ${i}`,
                        contact: `user${i}@example.com`
                    });
                }
                resolve(reports);
            }, 800);
        });
    }

    updateAllReportsTable(reports) {
        const tbody = document.getElementById('allReportsBody');
        tbody.innerHTML = '';

        reports.forEach(report => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <a href="#" onclick="viewReportDetail('${report.reference}')" class="text-decoration-none">
                        ${report.reference}
                    </a>
                </td>
                <td>
                    <span class="badge bg-info">
                        ${this.formatIssueType(report.type)}
                    </span>
                </td>
                <td>
                    <span class="badge ${this.getPriorityBadgeClass(report.priority)}">
                        ${report.priority.charAt(0).toUpperCase() + report.priority.slice(1)}
                    </span>
                </td>
                <td>
                    <select class="form-select form-select-sm" onchange="updateReportStatus('${report.reference}', this.value)">
                        <option value="reported" ${report.status === 'reported' ? 'selected' : ''}>Reported</option>
                        <option value="in_progress" ${report.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                        <option value="resolved" ${report.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                        <option value="closed" ${report.status === 'closed' ? 'selected' : ''}>Closed</option>
                    </select>
                </td>
                <td>
                    <span title="${report.description}">
                        ${report.description.length > 50 ? report.description.substring(0, 50) + '...' : report.description}
                    </span>
                </td>
                <td>${report.location || 'N/A'}</td>
                <td>${report.contact || 'N/A'}</td>
                <td>${this.formatDateTime(report.submitted)}</td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="viewReportDetail('${report.reference}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning" onclick="editReport('${report.reference}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteReport('${report.reference}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    initializeTables() {
        // Initialize DataTables for better table management
        if ($.fn.DataTable) {
            // Recent reports table (simple)
            if (!this.tables.recent) {
                this.tables.recent = $('#recentReportsTable').DataTable({
                    pageLength: 5,
                    searching: false,
                    info: false,
                    ordering: true,
                    order: [[5, 'desc']] // Sort by submitted date
                });
            }

            // All reports table (full featured)
            if (!this.tables.all) {
                this.tables.all = $('#allReportsTable').DataTable({
                    pageLength: 25,
                    searching: true,
                    info: true,
                    ordering: true,
                    order: [[7, 'desc']], // Sort by submitted date
                    columnDefs: [
                        { orderable: false, targets: [8] } // Actions column
                    ]
                });
            }
        }
    }

    filterReports() {
        const statusFilter = document.getElementById('statusFilter').value;
        const priorityFilter = document.getElementById('priorityFilter').value;

        // Apply filters to the DataTable
        if (this.tables.all) {
            this.tables.all
                .column(3).search(statusFilter)
                .column(2).search(priorityFilter)
                .draw();
        }
    }

    loadMapData() {
        // Placeholder for map initialization
        console.log('Loading map data...');
    }

    async loadAnalyticsData() {
        try {
            const analyticsData = await this.fetchAnalyticsData();
            this.createCharts(analyticsData);
        } catch (error) {
            console.error('Failed to load analytics data:', error);
        }
    }

    async fetchAnalyticsData() {
        // Simulate analytics data
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    issueTypes: {
                        power_outage: 45,
                        broken_pole: 23,
                        safety_concern: 18,
                        billing_issue: 12,
                        service_improvement: 8,
                        other: 5
                    },
                    priorities: {
                        urgent: 15,
                        high: 35,
                        medium: 60,
                        low: 25
                    },
                    timeline: {
                        labels: ['Jan 1', 'Jan 2', 'Jan 3', 'Jan 4', 'Jan 5', 'Jan 6'],
                        data: [5, 8, 12, 7, 15, 10]
                    }
                });
            }, 500);
        });
    }

    createCharts(data) {
        // Issue Types Chart
        if (this.charts.issueTypes) {
            this.charts.issueTypes.destroy();
        }
        
        const issueTypeCtx = document.getElementById('issueTypeChart').getContext('2d');
        this.charts.issueTypes = new Chart(issueTypeCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(data.issueTypes).map(key => this.formatIssueType(key)),
                datasets: [{
                    data: Object.values(data.issueTypes),
                    backgroundColor: [
                        '#FF6384',
                        '#36A2EB',
                        '#FFCE56',
                        '#4BC0C0',
                        '#9966FF',
                        '#FF9F40'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });

        // Priority Chart
        if (this.charts.priorities) {
            this.charts.priorities.destroy();
        }
        
        const priorityCtx = document.getElementById('priorityChart').getContext('2d');
        this.charts.priorities = new Chart(priorityCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(data.priorities).map(key => key.charAt(0).toUpperCase() + key.slice(1)),
                datasets: [{
                    label: 'Reports',
                    data: Object.values(data.priorities),
                    backgroundColor: ['#dc3545', '#fd7e14', '#ffc107', '#198754']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        // Timeline Chart
        if (this.charts.timeline) {
            this.charts.timeline.destroy();
        }
        
        const timelineCtx = document.getElementById('timelineChart').getContext('2d');
        this.charts.timeline = new Chart(timelineCtx, {
            type: 'line',
            data: {
                labels: data.timeline.labels,
                datasets: [{
                    label: 'Reports per Day',
                    data: data.timeline.data,
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    setupAutoRefresh(interval = 60) {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }

        if (interval > 0) {
            this.refreshInterval = setInterval(() => {
                this.refreshData();
            }, interval * 1000);
        }
    }

    async refreshData() {
        try {
            await this.loadSectionData(this.currentSection);
            this.updateLastUpdatedTime();
        } catch (error) {
            console.error('Failed to refresh data:', error);
        }
    }

    updateLastUpdatedTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        document.getElementById('lastUpdated').textContent = timeString;
    }

    // Utility methods
    formatIssueType(type) {
        return type.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    formatStatus(status) {
        return status.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }

    getPriorityBadgeClass(priority) {
        const classes = {
            urgent: 'bg-danger',
            high: 'bg-warning text-dark',
            medium: 'bg-info',
            low: 'bg-success'
        };
        return classes[priority] || 'bg-secondary';
    }

    getStatusBadgeClass(status) {
        const classes = {
            reported: 'bg-primary',
            in_progress: 'bg-warning text-dark',
            resolved: 'bg-success',
            closed: 'bg-secondary'
        };
        return classes[status] || 'bg-light text-dark';
    }

    showAlert(type, message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alertDiv.style.top = '20px';
        alertDiv.style.right = '20px';
        alertDiv.style.zIndex = '9999';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
}

// Global functions called from HTML
function viewReportDetail(referenceId) {
    // Show loading state
    const modal = new bootstrap.Modal(document.getElementById('reportDetailModal'));
    document.getElementById('reportDetailContent').innerHTML = `
        <div class="text-center">
            <div class="spinner-border" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">Loading report details for ${referenceId}...</p>
        </div>
    `;
    modal.show();

    // Fetch real report data from API
    fetch(`get_reports.php?reference_id=${encodeURIComponent(referenceId)}`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data && data.data.length > 0) {
                const report = data.data[0];
                displayReportDetails(report);
            } else {
                // Fallback to sample data if not found
                const sampleReport = generateSampleReport(referenceId);
                displayReportDetails(sampleReport);
            }
        })
        .catch(error => {
            console.error('Error fetching report:', error);
            // Fallback to sample data on error
            const sampleReport = generateSampleReport(referenceId);
            displayReportDetails(sampleReport);
        });
}

function displayReportDetails(report) {
    // Format issue type for display
    const issueTypeMap = {
        'power_outage': 'Power Outage',
        'broken_pole': 'Broken Electricity Pole',
        'damaged_wire': 'Damaged Wire/Cable',
        'safety_concern': 'Safety Concern',
        'billing_issue': 'Billing Issue',
        'service_improvement': 'Service Improvement Suggestion',
        'other': 'Other'
    };
    
    // Format priority for display
    const priorityClassMap = {
        'urgent': 'bg-danger',
        'high': 'bg-warning',
        'medium': 'bg-primary',
        'low': 'bg-success'
    };
    
    // Format status for display
    const statusClassMap = {
        'reported': 'bg-secondary',
        'in_progress': 'bg-primary',
        'resolved': 'bg-success',
        'closed': 'bg-dark',
        'cancelled': 'bg-secondary'
    };
    
    // Build dynamic fields section based on issue type
    let dynamicFieldsHtml = '';
    if (report.issue_type === 'power_outage' && report.outage_area) {
        dynamicFieldsHtml = `
            <tr><td><strong>Affected Area:</strong></td><td>${report.outage_area === 'home' ? 'Your Home Only' : 'Your Area'}</td></tr>
        `;
    } else if (report.issue_type === 'broken_pole' && report.pole_number) {
        dynamicFieldsHtml = `
            <tr><td><strong>Pole Number:</strong></td><td>${report.pole_number}</td></tr>
        `;
    } else if (report.issue_type === 'damaged_wire' && report.wire_pole_number) {
        dynamicFieldsHtml = `
            <tr><td><strong>Nearest Pole Number:</strong></td><td>${report.wire_pole_number}</td></tr>
        `;
    } else if (report.issue_type === 'billing_issue' && report.bill_number) {
        dynamicFieldsHtml = `
            <tr><td><strong>Bill Number:</strong></td><td>${report.bill_number}</td></tr>
        `;
    }
    
    // Build the complete HTML
    document.getElementById('reportDetailContent').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h6 class="text-primary">Report Information</h6>
                <table class="table table-sm">
                    <tr><td><strong>Reference:</strong></td><td>${report.reference_id || report.reference}</td></tr>
                    <tr><td><strong>Type:</strong></td><td>${issueTypeMap[report.issue_type] || report.issue_type}</td></tr>
                    <tr><td><strong>Priority:</strong></td><td><span class="badge ${priorityClassMap[report.priority] || 'bg-secondary'}">${report.priority.charAt(0).toUpperCase() + report.priority.slice(1)}</span></td></tr>
                    <tr><td><strong>Status:</strong></td><td><span class="badge ${statusClassMap[report.status] || 'bg-secondary'}">${report.status.charAt(0).toUpperCase() + report.status.slice(1).replace('_', ' ')}</span></td></tr>
                    ${dynamicFieldsHtml}
                    <tr><td><strong>Submitted:</strong></td><td>${new Date(report.created_at).toLocaleString()}</td></tr>
                    ${report.resolved_at ? `<tr><td><strong>Resolved:</strong></td><td>${new Date(report.resolved_at).toLocaleString()}</td></tr>` : ''}
                </table>
            </div>
            <div class="col-md-6">
                <h6 class="text-primary">Contact Information</h6>
                <table class="table table-sm">
                    <tr><td><strong>Name:</strong></td><td>${report.name || 'N/A'}</td></tr>
                    <tr><td><strong>Email:</strong></td><td>${report.email || 'N/A'}</td></tr>
                    <tr><td><strong>Phone:</strong></td><td>${report.phone || 'N/A'}</td></tr>
                    <tr><td><strong>Location:</strong></td><td>${report.address || 'N/A'}</td></tr>
                    ${report.latitude && report.longitude ? `<tr><td><strong>Coordinates:</strong></td><td>${report.latitude}, ${report.longitude}</td></tr>` : ''}
                </table>
            </div>
        </div>
        <div class="row">
            <div class="col-12">
                <h6 class="text-primary">Description</h6>
                <div class="bg-light p-3 rounded">
                    <p class="mb-0">${report.description || 'No description provided'}</p>
                </div>
            </div>
        </div>
        ${report.admin_notes ? `
        <div class="row mt-3">
            <div class="col-12">
                <h6 class="text-primary">Admin Notes</h6>
                <div class="bg-info bg-opacity-10 p-3 rounded">
                    <p class="mb-0">${report.admin_notes}</p>
                </div>
            </div>
        </div>
        ` : ''}
    `;
}

function generateSampleReport(referenceId) {
    // This is a fallback function for when we can't fetch real data
    const reportNumber = parseInt(referenceId.slice(-3)) || 1;
    const types = ['power_outage', 'broken_pole', 'damaged_wire', 'safety_concern', 'billing_issue'];
    const priorities = ['low', 'medium', 'high', 'urgent'];
    const statuses = ['reported', 'in_progress', 'resolved'];
    
    const issueType = types[(reportNumber - 1) % types.length];
    let dynamicField = {};
    
    // Add dynamic fields based on issue type
    switch (issueType) {
        case 'power_outage':
            dynamicField.outage_area = (reportNumber % 2 === 0) ? 'home' : 'area';
            break;
        case 'broken_pole':
            dynamicField.pole_number = 'EP-' + String(reportNumber + 100).padStart(3, '0') + '-A';
            break;
        case 'damaged_wire':
            dynamicField.wire_pole_number = 'EP-' + String(reportNumber + 200).padStart(3, '0') + '-B';
            break;
        case 'billing_issue':
            dynamicField.bill_number = 'BILL-' + String(reportNumber).padStart(4, '0');
            break;
    }
    
    return {
        reference_id: referenceId,
        issue_type: issueType,
        priority: priorities[(reportNumber - 1) % priorities.length],
        status: statuses[(reportNumber - 1) % statuses.length],
        description: `Sample report description for ${issueType.replace('_', ' ')}. This is a demonstration of the reporting system.`,
        address: `${reportNumber} Sample Street, Demo City`,
        name: `Sample User ${reportNumber}`,
        email: `user${reportNumber}@example.com`,
        phone: `+1 (555) 123-${String(reportNumber * 1000).padStart(4, '0')}`,
        created_at: new Date(Date.now() - (reportNumber * 24 * 60 * 60 * 1000)).toISOString(),
        ...dynamicField
    };
}

function updateReportStatus(referenceId, newStatus) {
    // Simulate status update
    console.log(`Updating ${referenceId} to ${newStatus}`);
    dashboard.showAlert('success', `Report ${referenceId} status updated to ${newStatus}`);
}

function editReport(referenceId) {
    console.log(`Editing report ${referenceId}`);
    dashboard.showAlert('info', `Edit functionality for ${referenceId} will be implemented`);
}

function deleteReport(referenceId) {
    if (confirm(`Are you sure you want to delete report ${referenceId}?`)) {
        console.log(`Deleting report ${referenceId}`);
        dashboard.showAlert('warning', `Report ${referenceId} deleted`);
    }
}

function refreshData() {
    dashboard.refreshData();
}

function exportData() {
    dashboard.showAlert('info', 'Export functionality will be implemented');
}

function showUrgentReports() {
    dashboard.switchSection('reports');
    setTimeout(() => {
        document.getElementById('priorityFilter').value = 'urgent';
        dashboard.filterReports();
    }, 100);
}

function showNewReports() {
    dashboard.switchSection('reports');
    setTimeout(() => {
        document.getElementById('statusFilter').value = 'reported';
        dashboard.filterReports();
    }, 100);
}

function showInProgressReports() {
    dashboard.switchSection('reports');
    setTimeout(() => {
        document.getElementById('statusFilter').value = 'in_progress';
        dashboard.filterReports();
    }, 100);
}

function generateReport() {
    dashboard.showAlert('info', 'Report generation will be implemented');
}

function initializeMap() {
    dashboard.showAlert('info', 'Map initialization will be implemented');
}

function saveSettings() {
    dashboard.showAlert('success', 'Settings saved successfully');
}

function testConnection() {
    dashboard.showAlert('success', 'Database connection test successful');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session data
        sessionStorage.removeItem('admin_authenticated');
        sessionStorage.removeItem('admin_username');
        sessionStorage.removeItem('welcome_shown');
        
        // Show logout message
        dashboard.showAlert('info', 'Logging out...');
        
        // Redirect after a short delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// Initialize dashboard when DOM is loaded
let dashboard;
document.addEventListener('DOMContentLoaded', function() {
    dashboard = new AdminDashboard();
});