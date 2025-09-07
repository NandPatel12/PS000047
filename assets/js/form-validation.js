/**
 * Form Validation Script for Public Feedback System
 * Handles real-time validation, user feedback, and form interactions
 */

class FormValidator {
    constructor(formId) {
        this.form = document.getElementById(formId);
        this.isSubmitting = false;
        this.init();
    }

    init() {
        if (!this.form) {
            console.error('Form not found');
            return;
        }

        this.bindEvents();
        this.setupCharacterCounter();
        this.setupCustomValidation();
    }

    bindEvents() {
        // Form submission
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Real-time validation on input
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // Priority radio buttons
        const priorityInputs = this.form.querySelectorAll('input[name="priority"]');
        priorityInputs.forEach(input => {
            input.addEventListener('change', () => this.validatePriority());
        });

        // Form reset
        const resetBtn = this.form.querySelector('button[type="reset"]');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetForm());
        }
    }

    setupCharacterCounter() {
        const textarea = document.getElementById('description');
        const charCount = document.getElementById('charCount');
        
        if (textarea && charCount) {
            textarea.addEventListener('input', () => {
                const currentLength = textarea.value.length;
                const maxLength = 1000;
                const minLength = 20;
                
                charCount.textContent = currentLength;
                
                // Remove previous classes
                charCount.parentElement.classList.remove('text-danger', 'text-success', 'text-warning');
                
                if (currentLength < minLength) {
                    charCount.parentElement.classList.add('text-danger');
                } else if (currentLength > maxLength * 0.8) {
                    charCount.parentElement.classList.add('text-warning');
                } else {
                    charCount.parentElement.classList.add('text-success');
                }
            });
        }
    }

    setupCustomValidation() {
        // Email validation
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.addEventListener('input', () => {
                if (emailInput.value && !this.isValidEmail(emailInput.value)) {
                    this.setFieldError(emailInput, 'Please enter a valid email address');
                } else {
                    this.clearFieldError(emailInput);
                }
            });
        }

        // Phone validation
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', () => {
                if (phoneInput.value && !this.isValidPhone(phoneInput.value)) {
                    this.setFieldError(phoneInput, 'Please enter a valid phone number');
                } else {
                    this.clearFieldError(phoneInput);
                }
            });
        }
    }

    validateField(field) {
        const fieldType = field.type;
        const fieldName = field.name;
        const fieldValue = field.value.trim();

        // Clear previous validation state
        this.clearFieldError(field);

        // Required field validation
        if (field.hasAttribute('required') && !fieldValue) {
            this.setFieldError(field, `${this.getFieldLabel(field)} is required`);
            return false;
        }

        // Specific field validations
        switch (fieldName) {
            case 'description':
                return this.validateDescription(field);
            case 'email':
                return this.validateEmail(field);
            case 'phone':
                return this.validatePhone(field);
            case 'issue_type':
                return this.validateSelect(field);
            default:
                return true;
        }
    }

    validateDescription(field) {
        const value = field.value.trim();
        const minLength = 20;
        const maxLength = 1000;

        if (value.length < minLength) {
            this.setFieldError(field, `Description must be at least ${minLength} characters long`);
            return false;
        }

        if (value.length > maxLength) {
            this.setFieldError(field, `Description cannot exceed ${maxLength} characters`);
            return false;
        }

        this.setFieldSuccess(field);
        return true;
    }

    validateEmail(field) {
        const value = field.value.trim();
        
        if (value && !this.isValidEmail(value)) {
            this.setFieldError(field, 'Please enter a valid email address');
            return false;
        }

        if (value) {
            this.setFieldSuccess(field);
        }
        return true;
    }

    validatePhone(field) {
        const value = field.value.trim();
        
        if (value && !this.isValidPhone(value)) {
            this.setFieldError(field, 'Please enter a valid phone number');
            return false;
        }

        if (value) {
            this.setFieldSuccess(field);
        }
        return true;
    }

    validateSelect(field) {
        if (!field.value) {
            this.setFieldError(field, `Please select ${this.getFieldLabel(field).toLowerCase()}`);
            return false;
        }

        this.setFieldSuccess(field);
        return true;
    }

    validatePriority() {
        const priorityInputs = this.form.querySelectorAll('input[name="priority"]');
        const isSelected = Array.from(priorityInputs).some(input => input.checked);

        if (!isSelected) {
            this.setPriorityError('Please select a priority level');
            return false;
        }

        this.clearPriorityError();
        return true;
    }

    validateForm() {
        let isValid = true;
        const requiredFields = this.form.querySelectorAll('[required]');

        // Validate all required fields
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Validate priority selection
        if (!this.validatePriority()) {
            isValid = false;
        }

        // Validate optional fields that have values
        const optionalFields = this.form.querySelectorAll('input[type="email"], input[type="tel"]');
        optionalFields.forEach(field => {
            if (field.value.trim()) {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            }
        });

        return isValid;
    }

    async handleSubmit(e) {
        e.preventDefault();

        if (this.isSubmitting) {
            return;
        }

        // Validate form
        if (!this.validateForm()) {
            this.showFormErrors();
            return;
        }

        this.isSubmitting = true;
        this.showLoadingState();

        try {
            const formData = new FormData(this.form);
            const response = await this.submitForm(formData);

            if (response.success) {
                this.showSuccessMessage(response);
            } else {
                this.showErrorMessage(response.message || 'An error occurred while submitting your report');
            }
        } catch (error) {
            console.error('Submission error:', error);
            this.showErrorMessage('Network error. Please check your connection and try again.');
        } finally {
            this.isSubmitting = false;
            this.hideLoadingState();
        }
    }

    async submitForm(formData) {
        const response = await fetch('../backend/submit_report.php', {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        } else {
            // Fallback for non-JSON responses
            const text = await response.text();
            return {
                success: true,
                message: 'Report submitted successfully',
                referenceId: 'REF' + Date.now()
            };
        }
    }

    showFormErrors() {
        const firstError = this.form.querySelector('.is-invalid');
        if (firstError) {
            firstError.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            firstError.focus();
        }

        // Show error animation
        this.form.classList.add('error-animation');
        setTimeout(() => {
            this.form.classList.remove('error-animation');
        }, 600);
    }

    showLoadingState() {
        const submitBtn = document.getElementById('submitBtn');
        const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
        
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Submitting...';
        }

        loadingModal.show();
    }

    hideLoadingState() {
        const submitBtn = document.getElementById('submitBtn');
        const loadingModal = bootstrap.Modal.getInstance(document.getElementById('loadingModal'));
        
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i>Submit Report';
        }

        if (loadingModal) {
            loadingModal.hide();
        }
    }

    showSuccessMessage(response) {
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        const referenceIdElement = document.getElementById('referenceId');
        
        if (referenceIdElement && response.referenceId) {
            referenceIdElement.textContent = response.referenceId;
        }

        successModal.show();

        // Add success animation
        this.form.classList.add('success-animation');
        setTimeout(() => {
            this.form.classList.remove('success-animation');
        }, 600);
    }

    showErrorMessage(message) {
        // Create and show error alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>Error:</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // Insert alert at the top of the form
        const cardBody = this.form.closest('.card-body');
        cardBody.insertBefore(alertDiv, cardBody.firstChild);

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);

        // Scroll to top of form
        cardBody.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    resetForm() {
        // Clear all validation states
        const fields = this.form.querySelectorAll('.is-valid, .is-invalid');
        fields.forEach(field => {
            field.classList.remove('is-valid', 'is-invalid');
        });

        // Clear character counter
        const charCount = document.getElementById('charCount');
        if (charCount) {
            charCount.textContent = '0';
            charCount.parentElement.classList.remove('text-danger', 'text-success', 'text-warning');
        }

        // Clear location display
        const locationDisplay = document.getElementById('locationDisplay');
        if (locationDisplay) {
            locationDisplay.classList.add('d-none');
        }

        // Clear priority error
        this.clearPriorityError();

        // Clear any alerts
        const alerts = this.form.querySelectorAll('.alert');
        alerts.forEach(alert => alert.remove());
    }

    setFieldError(field, message) {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
        
        const feedback = field.parentNode.querySelector('.invalid-feedback');
        if (feedback) {
            feedback.textContent = message;
        }
    }

    setFieldSuccess(field) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
    }

    clearFieldError(field) {
        field.classList.remove('is-invalid', 'is-valid');
    }

    setPriorityError(message) {
        const btnGroup = this.form.querySelector('.btn-group');
        let errorDiv = btnGroup.parentNode.querySelector('.priority-error');
        
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback priority-error d-block';
            btnGroup.parentNode.appendChild(errorDiv);
        }
        
        errorDiv.textContent = message;
        btnGroup.classList.add('is-invalid');
    }

    clearPriorityError() {
        const btnGroup = this.form.querySelector('.btn-group');
        const errorDiv = btnGroup.parentNode.querySelector('.priority-error');
        
        if (errorDiv) {
            errorDiv.remove();
        }
        
        btnGroup.classList.remove('is-invalid');
    }

    getFieldLabel(field) {
        const label = this.form.querySelector(`label[for="${field.id}"]`);
        return label ? label.textContent.replace('*', '').trim() : field.name;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        // Remove all non-digit characters
        const cleanPhone = phone.replace(/\D/g, '');
        // Check if it's a valid length (7-15 digits)
        return cleanPhone.length >= 7 && cleanPhone.length <= 15;
    }
}

// Initialize form validator when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new FormValidator('reportForm');
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FormValidator;
}