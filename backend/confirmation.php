<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Report Submitted - Public Feedback System</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <link href="../assets/css/style.css" rel="stylesheet">
</head>
<body>
    <!-- Header Section -->
    <header class="bg-primary text-white py-4">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-8">
                    <h1 class="mb-0">
                        <i class="fas fa-bolt me-2"></i>
                        Public Feedback System
                    </h1>
                    <p class="mb-0">Thank you for your submission</p>
                </div>
                <div class="col-md-4 text-end">
                    <a href="../frontend/index.html" class="btn btn-outline-light">
                        <i class="fas fa-home me-2"></i>Back to Home
                    </a>
                </div>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="container my-5">
        <div class="row justify-content-center">
            <div class="col-lg-8">
                <!-- Success Message -->
                <div class="card shadow-lg border-0">
                    <div class="card-header bg-success text-white py-3">
                        <h3 class="mb-0">
                            <i class="fas fa-check-circle me-2"></i>
                            Report Submitted Successfully!
                        </h3>
                    </div>
                    <div class="card-body p-4">
                        <div class="text-center mb-4">
                            <i class="fas fa-check-circle text-success" style="font-size: 4rem;"></i>
                        </div>

                        <div class="alert alert-success">
                            <h5 class="alert-heading">
                                <i class="fas fa-info-circle me-2"></i>
                                What happens next?
                            </h5>
                            <p>Thank you for submitting your report! We have received your feedback and will review it promptly. Here's what you can expect:</p>
                            <hr>
                            <ul class="mb-0">
                                <li><strong>Immediate:</strong> Your report is logged in our system</li>
                                <li><strong>Within 24 hours:</strong> Our team will review and categorize your report</li>
                                <li><strong>Within 48 hours:</strong> You'll receive an update on the status</li>
                                <li><strong>Resolution time:</strong> Varies based on issue complexity and priority</li>
                            </ul>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <div class="card bg-light">
                                    <div class="card-body">
                                        <h6 class="card-title text-primary">
                                            <i class="fas fa-hashtag me-2"></i>
                                            Your Reference ID
                                        </h6>
                                        <p class="card-text">
                                            <code id="referenceId" class="h5">REF<?php echo date('Ymd') . rand(1000, 9999); ?></code>
                                        </p>
                                        <small class="text-muted">
                                            Save this ID to track your report status
                                        </small>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="col-md-6 mb-3">
                                <div class="card bg-light">
                                    <div class="card-body">
                                        <h6 class="card-title text-primary">
                                            <i class="fas fa-clock me-2"></i>
                                            Submission Time
                                        </h6>
                                        <p class="card-text">
                                            <span class="h6"><?php echo date('M d, Y \a\t g:i A'); ?></span>
                                        </p>
                                        <small class="text-muted">
                                            Report submitted successfully
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Priority Information -->
                        <div class="alert alert-info">
                            <h6 class="alert-heading">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                Priority Levels & Response Times
                            </h6>
                            <div class="row">
                                <div class="col-md-6">
                                    <ul class="list-unstyled mb-0">
                                        <li><span class="badge bg-danger me-2">Urgent</span> Within 2 hours</li>
                                        <li><span class="badge bg-warning text-dark me-2">High</span> Within 24 hours</li>
                                    </ul>
                                </div>
                                <div class="col-md-6">
                                    <ul class="list-unstyled mb-0">
                                        <li><span class="badge bg-primary me-2">Medium</span> Within 3 days</li>
                                        <li><span class="badge bg-success me-2">Low</span> Within 1 week</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <!-- Contact Information -->
                        <div class="alert alert-warning">
                            <h6 class="alert-heading">
                                <i class="fas fa-phone me-2"></i>
                                Emergency Contact
                            </h6>
                            <p class="mb-0">
                                <strong>For urgent electrical emergencies that pose immediate danger, 
                                please call our emergency hotline: <a href="tel:911" class="text-danger fw-bold">911</a></strong>
                            </p>
                        </div>

                        <!-- Action Buttons -->
                        <div class="d-grid gap-2 d-md-flex justify-content-md-center">
                            <button type="button" class="btn btn-primary" onclick="copyReferenceId()">
                                <i class="fas fa-copy me-2"></i>
                                Copy Reference ID
                            </button>
                            <a href="../frontend/index.html" class="btn btn-outline-primary">
                                <i class="fas fa-plus me-2"></i>
                                Submit Another Report
                            </a>
                            <a href="../backend/admin/login.html" class="btn btn-outline-secondary">
                                <i class="fas fa-search me-2"></i>
                                Track Report Status
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Additional Information -->
                <div class="row mt-4">
                    <div class="col-md-6">
                        <div class="card border-0 bg-light">
                            <div class="card-body">
                                <h6 class="card-title text-primary">
                                    <i class="fas fa-envelope me-2"></i>
                                    Email Notifications
                                </h6>
                                <p class="card-text">
                                    If you provided an email address, you'll receive automatic updates 
                                    about your report's progress.
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="card border-0 bg-light">
                            <div class="card-body">
                                <h6 class="card-title text-primary">
                                    <i class="fas fa-comments me-2"></i>
                                    Follow-up Information
                                </h6>
                                <p class="card-text">
                                    Our team may contact you for additional details to help 
                                    resolve your issue more effectively.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <!-- Footer -->
    <footer class="bg-dark text-white py-4 mt-5">
        <div class="container">
            <div class="row">
                <div class="col-md-6">
                    <h6>Public Feedback System</h6>
                    <p class="mb-0">Improving electricity services through community feedback.</p>
                </div>
                <div class="col-md-6 text-end">
                    <p class="mb-0">
                        <i class="fas fa-phone me-2"></i>Emergency: 911 | 
                        <i class="fas fa-envelope me-2"></i>support@feedback.com
                    </p>
                </div>
            </div>
        </div>
    </footer>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    
    <script>
        // Copy reference ID to clipboard
        function copyReferenceId() {
            const referenceId = document.getElementById('referenceId').textContent;
            
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(referenceId).then(() => {
                    showCopySuccess();
                }).catch(err => {
                    fallbackCopyToClipboard(referenceId);
                });
            } else {
                fallbackCopyToClipboard(referenceId);
            }
        }

        // Fallback copy method for older browsers
        function fallbackCopyToClipboard(text) {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            try {
                document.execCommand('copy');
                showCopySuccess();
            } catch (err) {
                console.error('Could not copy text: ', err);
                showCopyError();
            }
            
            document.body.removeChild(textArea);
        }

        // Show copy success message
        function showCopySuccess() {
            const alertDiv = document.createElement('div');
            alertDiv.className = 'alert alert-success alert-dismissible fade show position-fixed';
            alertDiv.style.top = '20px';
            alertDiv.style.right = '20px';
            alertDiv.style.zIndex = '9999';
            alertDiv.innerHTML = `
                <i class="fas fa-check me-2"></i>
                Reference ID copied to clipboard!
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            
            document.body.appendChild(alertDiv);
            
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 3000);
        }

        // Show copy error message
        function showCopyError() {
            const alertDiv = document.createElement('div');
            alertDiv.className = 'alert alert-warning alert-dismissible fade show position-fixed';
            alertDiv.style.top = '20px';
            alertDiv.style.right = '20px';
            alertDiv.style.zIndex = '9999';
            alertDiv.innerHTML = `
                <i class="fas fa-exclamation-triangle me-2"></i>
                Could not copy automatically. Please select and copy the reference ID manually.
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            
            document.body.appendChild(alertDiv);
            
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 5000);
        }

        // Auto-redirect after 30 seconds (optional)
        // setTimeout(() => {
        //     if (confirm('Would you like to return to the main page?')) {
        //         window.location.href = '../frontend/index.html';
        //     }
        // }, 30000);
    </script>
</body>
</html>