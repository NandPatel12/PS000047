/**
 * Main JavaScript file for Public Feedback System
 * Handles general functionality and user interactions
 */

class PublicFeedbackSystem {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeTooltips();
        this.setupFormEnhancements();
        this.checkBrowserCompatibility();
        this.initializeAnalytics();
    }

    setupEventListeners() {
        // File upload handling
        const fileInput = document.getElementById('photos');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }

        // Notification preference handling
        const notificationCheckbox = document.getElementById('notifications');
        if (notificationCheckbox) {
            notificationCheckbox.addEventListener('change', (e) => this.handleNotificationPreference(e));
        }

        // Auto-save form data (local storage)
        this.setupAutoSave();

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Window beforeunload (prevent accidental data loss)
        window.addEventListener('beforeunload', (e) => this.handleBeforeUnload(e));
    }

    initializeTooltips() {
        // Initialize Bootstrap tooltips
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }

    setupFormEnhancements() {
        // Auto-resize textarea
        const textarea = document.getElementById('description');
        if (textarea) {
            this.autoResizeTextarea(textarea);
        }

        // Issue type dependent fields
        const issueTypeSelect = document.getElementById('issueType');
        if (issueTypeSelect) {
            issueTypeSelect.addEventListener('change', (e) => this.handleIssueTypeChange(e));
        }

        // Priority level descriptions
        this.setupPriorityDescriptions();

        // Real-time form progress indicator
        this.setupFormProgress();
    }

    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        const maxFiles = 5;
        const maxSize = 5 * 1024 * 1024; // 5MB
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

        // Validate file count
        if (files.length > maxFiles) {
            this.showAlert('warning', `You can upload a maximum of ${maxFiles} files.`);
            event.target.value = '';
            return;
        }

        // Validate each file
        const validFiles = [];
        const errors = [];

        files.forEach((file, index) => {
            // Check file type
            if (!allowedTypes.includes(file.type)) {
                errors.push(`File ${index + 1}: Invalid file type. Please upload only images.`);
                return;
            }

            // Check file size
            if (file.size > maxSize) {
                errors.push(`File ${index + 1}: File too large. Maximum size is 5MB.`);
                return;
            }

            validFiles.push(file);
        });

        if (errors.length > 0) {
            this.showAlert('danger', errors.join('<br>'));
            event.target.value = '';
            return;
        }

        // Show file preview
        this.showFilePreview(validFiles);
    }

    showFilePreview(files) {
        let previewContainer = document.getElementById('filePreview');
        
        if (!previewContainer) {
            previewContainer = document.createElement('div');
            previewContainer.id = 'filePreview';
            previewContainer.className = 'mt-3';
            document.getElementById('photos').parentNode.appendChild(previewContainer);
        }

        previewContainer.innerHTML = '';

        files.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const previewDiv = document.createElement('div');
                previewDiv.className = 'file-preview-item d-inline-block me-2 mb-2';
                previewDiv.innerHTML = `
                    <div class="position-relative">
                        <img src="${e.target.result}" alt="Preview ${index + 1}" 
                             class="img-thumbnail" style="width: 100px; height: 100px; object-fit: cover;">
                        <span class="badge bg-primary position-absolute top-0 start-0 m-1">${index + 1}</span>
                        <div class="mt-1 small text-center">${file.name.substring(0, 15)}...</div>
                    </div>
                `;
                previewContainer.appendChild(previewDiv);
            };
            reader.readAsDataURL(file);
        });
    }

    handleNotificationPreference(event) {
        const emailInput = document.getElementById('email');
        
        if (event.target.checked && emailInput && !emailInput.value.trim()) {
            // Highlight email field if notifications are enabled but no email provided
            emailInput.focus();
            this.showAlert('info', 'Please provide your email address to receive notifications.');
        }
    }

    setupAutoSave() {
        const form = document.getElementById('reportForm');
        if (!form) return;

        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('input', this.debounce(() => {
                this.saveFormData();
            }, 1000));
        });

        // Load saved data on page load
        this.loadFormData();
    }

    saveFormData() {
        const form = document.getElementById('reportForm');
        if (!form) return;

        const formData = new FormData(form);
        const data = {};

        for (let [key, value] of formData.entries()) {
            if (key !== 'photos[]') { // Don't save files
                data[key] = value;
            }
        }

        localStorage.setItem('feedbackFormData', JSON.stringify(data));
        
        // Show auto-save indicator
        this.showAutoSaveIndicator();
    }

    loadFormData() {
        const savedData = localStorage.getItem('feedbackFormData');
        if (!savedData) return;

        try {
            const data = JSON.parse(savedData);
            const form = document.getElementById('reportForm');

            Object.keys(data).forEach(key => {
                const field = form.querySelector(`[name="${key}"]`);
                if (field) {
                    if (field.type === 'radio') {
                        const radio = form.querySelector(`[name="${key}"][value="${data[key]}"]`);
                        if (radio) radio.checked = true;
                    } else if (field.type === 'checkbox') {
                        field.checked = data[key] === '1';
                    } else {
                        field.value = data[key];
                    }
                }
            });

            this.showAlert('info', 'Previous form data has been restored. <a href="#" onclick="clearSavedData()">Clear saved data</a>');
        } catch (error) {
            console.error('Error loading saved form data:', error);
        }
    }

    clearSavedData() {
        localStorage.removeItem('feedbackFormData');
        location.reload();
    }

    showAutoSaveIndicator() {
        let indicator = document.getElementById('autoSaveIndicator');
        
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'autoSaveIndicator';
            indicator.className = 'position-fixed bottom-0 end-0 m-3 alert alert-success py-2 px-3';
            indicator.style.zIndex = '9999';
            indicator.innerHTML = '<i class="fas fa-check me-2"></i>Auto-saved';
            document.body.appendChild(indicator);
        }

        indicator.style.display = 'block';
        
        setTimeout(() => {
            indicator.style.display = 'none';
        }, 2000);
    }

    autoResizeTextarea(textarea) {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    }

    handleIssueTypeChange(event) {
        const selectedType = event.target.value;
        
        // Show relevant help text based on issue type
        this.showIssueTypeHelp(selectedType);
        
        // Adjust priority suggestions
        this.adjustPrioritySuggestions(selectedType);
    }

    showIssueTypeHelp(issueType) {
        let helpContainer = document.getElementById('issueTypeHelp');
        
        if (!helpContainer) {
            helpContainer = document.createElement('div');
            helpContainer.id = 'issueTypeHelp';
            helpContainer.className = 'mt-2 alert alert-info';
            document.getElementById('issueType').parentNode.appendChild(helpContainer);
        }

        const helpTexts = {
            'power_outage': 'Please include the time the outage started and how many buildings/areas are affected.',
            'broken_pole': 'Describe the location and extent of damage. If it poses immediate danger, also call emergency services.',
            'damaged_wire': 'Do not approach damaged wires. Describe the location and any visible hazards.',
            'safety_concern': 'Describe the safety issue in detail and its potential impact on the community.',
            'billing_issue': 'Include your account number and a brief description of the billing problem.',
            'service_improvement': 'Share your suggestions for improving electricity services in your area.',
            'other': 'Please provide a detailed description of the issue or concern.'
        };

        if (issueType && helpTexts[issueType]) {
            helpContainer.innerHTML = `<i class="fas fa-lightbulb me-2"></i>${helpTexts[issueType]}`;
            helpContainer.style.display = 'block';
        } else {
            helpContainer.style.display = 'none';
        }
    }

    adjustPrioritySuggestions(issueType) {
        const priorityContainer = document.querySelector('.btn-group');
        
        // Remove previous suggestions
        const existingSuggestion = document.getElementById('prioritySuggestion');
        if (existingSuggestion) {
            existingSuggestion.remove();
        }

        const prioritySuggestions = {
            'power_outage': 'high',
            'broken_pole': 'urgent',
            'damaged_wire': 'urgent',
            'safety_concern': 'high',
            'billing_issue': 'low',
            'service_improvement': 'low'
        };

        if (issueType && prioritySuggestions[issueType]) {
            const suggestion = document.createElement('div');
            suggestion.id = 'prioritySuggestion';
            suggestion.className = 'mt-2 text-muted small';
            suggestion.innerHTML = `<i class="fas fa-info-circle me-1"></i>Suggested priority: <strong>${prioritySuggestions[issueType].charAt(0).toUpperCase() + prioritySuggestions[issueType].slice(1)}</strong>`;
            priorityContainer.parentNode.appendChild(suggestion);
        }
    }

    setupPriorityDescriptions() {
        const priorityInputs = document.querySelectorAll('input[name="priority"]');
        
        priorityInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.showPriorityDescription(input.value);
            });
        });
    }

    showPriorityDescription(priority) {
        let descContainer = document.getElementById('priorityDescription');
        
        if (!descContainer) {
            descContainer = document.createElement('div');
            descContainer.id = 'priorityDescription';
            descContainer.className = 'mt-2 alert';
            document.querySelector('.btn-group').parentNode.appendChild(descContainer);
        }

        const descriptions = {
            'low': { text: 'Low priority issues are typically non-urgent improvements or minor concerns.', class: 'alert-success' },
            'medium': { text: 'Medium priority issues affect service quality but are not emergencies.', class: 'alert-warning' },
            'high': { text: 'High priority issues significantly impact service or pose potential risks.', class: 'alert-warning' },
            'urgent': { text: 'Urgent issues require immediate attention due to safety concerns or major service disruption.', class: 'alert-danger' }
        };

        if (descriptions[priority]) {
            descContainer.className = `mt-2 alert ${descriptions[priority].class}`;
            descContainer.innerHTML = `<i class="fas fa-info-circle me-2"></i>${descriptions[priority].text}`;
            descContainer.style.display = 'block';
        }
    }

    setupFormProgress() {
        const form = document.getElementById('reportForm');
        const requiredFields = form.querySelectorAll('[required]');
        
        let progressContainer = document.getElementById('formProgress');
        if (!progressContainer) {
            progressContainer = document.createElement('div');
            progressContainer.id = 'formProgress';
            progressContainer.className = 'mb-3';
            progressContainer.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="small text-muted">Form Progress</span>
                    <span class="small text-muted"><span id="progressPercent">0</span>%</span>
                </div>
                <div class="progress" style="height: 6px;">
                    <div id="progressBar" class="progress-bar bg-success" role="progressbar" style="width: 0%"></div>
                </div>
            `;
            form.querySelector('.card-body').insertBefore(progressContainer, form.querySelector('.card-body').firstChild);
        }

        // Update progress on field changes
        requiredFields.forEach(field => {
            field.addEventListener('input', () => this.updateFormProgress());
            field.addEventListener('change', () => this.updateFormProgress());
        });

        this.updateFormProgress();
    }

    updateFormProgress() {
        const form = document.getElementById('reportForm');
        const requiredFields = form.querySelectorAll('[required]');
        const priorityField = form.querySelector('input[name="priority"]:checked');
        
        let filledFields = 0;
        let totalFields = requiredFields.length + 1; // +1 for priority

        requiredFields.forEach(field => {
            if (field.type === 'radio') {
                // Skip individual radio buttons, we'll check priority separately
                if (field.name === 'priority') {
                    totalFields--;
                    return;
                }
            }
            
            if (field.value.trim()) {
                filledFields++;
            }
        });

        // Check priority separately
        if (priorityField) {
            filledFields++;
        }

        const percentage = Math.round((filledFields / totalFields) * 100);
        
        document.getElementById('progressPercent').textContent = percentage;
        document.getElementById('progressBar').style.width = percentage + '%';
        
        // Change color based on progress
        const progressBar = document.getElementById('progressBar');
        progressBar.className = 'progress-bar';
        if (percentage < 50) {
            progressBar.classList.add('bg-danger');
        } else if (percentage < 80) {
            progressBar.classList.add('bg-warning');
        } else {
            progressBar.classList.add('bg-success');
        }
    }

    handleKeyboardShortcuts(event) {
        // Ctrl+Enter to submit form
        if (event.ctrlKey && event.key === 'Enter') {
            event.preventDefault();
            const submitBtn = document.getElementById('submitBtn');
            if (submitBtn && !submitBtn.disabled) {
                submitBtn.click();
            }
        }
        
        // Escape to clear form
        if (event.key === 'Escape' && event.ctrlKey) {
            event.preventDefault();
            if (confirm('Are you sure you want to clear the form?')) {
                document.querySelector('button[type="reset"]').click();
            }
        }
    }

    handleBeforeUnload(event) {
        const form = document.getElementById('reportForm');
        const hasData = Array.from(form.querySelectorAll('input, select, textarea'))
            .some(field => field.value.trim() !== '' && field.type !== 'radio' && field.type !== 'checkbox');
        
        if (hasData) {
            event.preventDefault();
            event.returnValue = '';
        }
    }

    checkBrowserCompatibility() {
        const warnings = [];
        
        // Check for required features
        if (!window.fetch) warnings.push('Your browser may not support all features. Please consider updating.');
        if (!window.FormData) warnings.push('Form submission may not work properly in your browser.');
        if (!navigator.geolocation) warnings.push('Location features are not available in your browser.');
        
        if (warnings.length > 0) {
            this.showAlert('warning', warnings.join('<br>'));
        }
    }

    initializeAnalytics() {
        // Track form interactions (privacy-friendly)
        this.trackFormUsage();
    }

    trackFormUsage() {
        // Track form start
        const form = document.getElementById('reportForm');
        const firstInput = form.querySelector('input, select, textarea');
        
        if (firstInput) {
            firstInput.addEventListener('focus', () => {
                console.log('Form interaction started');
                // Here you could send analytics data if needed
            }, { once: true });
        }
    }

    showAlert(type, message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        const container = document.querySelector('.container .row .col-lg-8');
        container.insertBefore(alertDiv, container.firstChild);

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Global function for clearing saved data (called from HTML)
function clearSavedData() {
    localStorage.removeItem('feedbackFormData');
    location.reload();
}

// Initialize the main system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new PublicFeedbackSystem();
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PublicFeedbackSystem;
}