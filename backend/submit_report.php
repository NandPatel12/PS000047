<?php
/**
 * Form Submission Handler for Public Feedback System
 * Processes and stores consumer reports in the database
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

// Include configuration
require_once '../includes/config.php';

// Initialize response
$response = [
    'success' => false,
    'message' => '',
    'referenceId' => '',
    'errors' => []
];

try {
    // Check if request method is POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method. Only POST is allowed.');
    }

    // Validate and sanitize input
    $validator = new FormValidator($_POST, $_FILES);
    
    if (!$validator->validate()) {
        $response['errors'] = $validator->getErrors();
        throw new Exception('Form validation failed. Please check your input.');
    }

    // Get validated data
    $data = $validator->getValidatedData();

    // Create database connection
    $database = new Database();
    $pdo = $database->getConnection();

    // Generate unique reference ID
    $utils = new DatabaseUtils();
    $referenceId = $utils->generateReferenceId();

    // Ensure reference ID is unique
    $attempts = 0;
    while ($attempts < 5) {
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM reports WHERE reference_id = ?");
        $stmt->execute([$referenceId]);
        
        if ($stmt->fetchColumn() == 0) {
            break;
        }
        
        $referenceId = $utils->generateReferenceId();
        $attempts++;
    }

    if ($attempts >= 5) {
        throw new Exception('Unable to generate unique reference ID. Please try again.');
    }

    // Handle file uploads
    $uploadedFiles = [];
    if (isset($_FILES['photos']) && !empty($_FILES['photos']['name'][0])) {
        $fileHandler = new FileUploadHandler();
        $uploadedFiles = $fileHandler->handleUploads($_FILES['photos'], $referenceId);
    }

    // Prepare data for insertion
    $insertData = [
        'reference_id' => $referenceId,
        'issue_type' => $data['issue_type'],
        'priority' => $data['priority'],
        'description' => $data['description'],
        'address' => $data['address'] ?? null,
        'latitude' => $data['latitude'] ?? null,
        'longitude' => $data['longitude'] ?? null,
        'name' => $data['name'] ?? null,
        'phone' => $data['phone'] ?? null,
        'email' => $data['email'] ?? null,
        'notifications' => isset($data['notifications']) ? 1 : 0,
        'ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null
    ];

    // Insert report into database
    $sql = "INSERT INTO reports (
        reference_id, issue_type, priority, description, address, 
        latitude, longitude, name, phone, email, notifications, 
        ip_address, user_agent
    ) VALUES (
        :reference_id, :issue_type, :priority, :description, :address,
        :latitude, :longitude, :name, :phone, :email, :notifications,
        :ip_address, :user_agent
    )";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($insertData);

    $reportId = $pdo->lastInsertId();

    // Store file information if files were uploaded
    if (!empty($uploadedFiles)) {
        $fileHandler->saveFileInfo($pdo, $reportId, $uploadedFiles);
    }

    // Log the action
    $utils->logAction(
        $reportId, 
        null, 
        'report_submitted', 
        "New {$data['issue_type']} report submitted with priority {$data['priority']}"
    );

    // Send notification email if requested
    if ($insertData['notifications'] && !empty($insertData['email'])) {
        $notificationHandler = new NotificationHandler();
        $notificationHandler->sendConfirmationEmail(
            $insertData['email'], 
            $insertData['name'] ?? 'Valued Customer',
            $referenceId,
            $data['issue_type'],
            $data['description']
        );
    }

    // Trigger alert for urgent/high priority issues
    if (in_array($data['priority'], ['urgent', 'high'])) {
        $alertHandler = new AlertHandler();
        $alertHandler->sendPriorityAlert($reportId, $insertData);
    }

    // Prepare success response
    $response['success'] = true;
    $response['message'] = 'Your report has been submitted successfully! We will review it and take appropriate action.';
    $response['referenceId'] = $referenceId;
    
    if (!empty($uploadedFiles)) {
        $response['uploadedFiles'] = count($uploadedFiles);
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log("Form submission error: " . $e->getMessage() . " - " . print_r($_POST, true));
    
    // Log error to database if possible
    try {
        if (isset($utils)) {
            $utils->logAction(null, null, 'submission_error', $e->getMessage());
        }
    } catch (Exception $logError) {
        error_log("Failed to log error: " . $logError->getMessage());
    }
}

// Output response
echo json_encode($response);
exit;

/**
 * Form Validation Class
 */
class FormValidator {
    private $data;
    private $files;
    private $errors = [];
    private $validatedData = [];

    public function __construct($data, $files = []) {
        $this->data = $data;
        $this->files = $files;
    }

    public function validate() {
        $this->validateRequired();
        $this->validateIssueType();
        $this->validatePriority();
        $this->validateDescription();
        $this->validateLocation();
        $this->validateContactInfo();
        $this->validateFiles();

        return empty($this->errors);
    }

    private function validateRequired() {
        $required = ['issue_type', 'priority', 'description'];
        
        foreach ($required as $field) {
            if (empty($this->data[$field])) {
                $this->errors[$field] = ucfirst(str_replace('_', ' ', $field)) . ' is required.';
            } else {
                $this->validatedData[$field] = trim($this->data[$field]);
            }
        }
    }

    private function validateIssueType() {
        $validTypes = ['power_outage', 'broken_pole', 'damaged_wire', 'safety_concern', 'billing_issue', 'service_improvement', 'other'];
        
        if (isset($this->validatedData['issue_type']) && !in_array($this->validatedData['issue_type'], $validTypes)) {
            $this->errors['issue_type'] = 'Invalid issue type selected.';
        }
    }

    private function validatePriority() {
        $validPriorities = ['low', 'medium', 'high', 'urgent'];
        
        if (isset($this->validatedData['priority']) && !in_array($this->validatedData['priority'], $validPriorities)) {
            $this->errors['priority'] = 'Invalid priority level selected.';
        }
    }

    private function validateDescription() {
        if (isset($this->validatedData['description'])) {
            $description = $this->validatedData['description'];
            
            if (strlen($description) < 20) {
                $this->errors['description'] = 'Description must be at least 20 characters long.';
            } elseif (strlen($description) > 1000) {
                $this->errors['description'] = 'Description cannot exceed 1000 characters.';
            }
        }
    }

    private function validateLocation() {
        // Address (optional)
        if (!empty($this->data['address'])) {
            $this->validatedData['address'] = trim($this->data['address']);
            
            if (strlen($this->validatedData['address']) > 500) {
                $this->errors['address'] = 'Address cannot exceed 500 characters.';
            }
        }

        // Coordinates (optional but must be valid if provided)
        if (!empty($this->data['latitude']) && !empty($this->data['longitude'])) {
            $lat = filter_var($this->data['latitude'], FILTER_VALIDATE_FLOAT);
            $lng = filter_var($this->data['longitude'], FILTER_VALIDATE_FLOAT);
            
            if ($lat === false || $lng === false) {
                $this->errors['location'] = 'Invalid coordinates provided.';
            } elseif ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
                $this->errors['location'] = 'Coordinates out of valid range.';
            } else {
                $this->validatedData['latitude'] = $lat;
                $this->validatedData['longitude'] = $lng;
            }
        }
    }

    private function validateContactInfo() {
        // Name (optional)
        if (!empty($this->data['name'])) {
            $name = trim($this->data['name']);
            if (strlen($name) > 100) {
                $this->errors['name'] = 'Name cannot exceed 100 characters.';
            } else {
                $this->validatedData['name'] = $name;
            }
        }

        // Email (optional but must be valid if provided)
        if (!empty($this->data['email'])) {
            $email = filter_var(trim($this->data['email']), FILTER_VALIDATE_EMAIL);
            if ($email === false) {
                $this->errors['email'] = 'Invalid email address format.';
            } elseif (strlen($email) > 100) {
                $this->errors['email'] = 'Email address cannot exceed 100 characters.';
            } else {
                $this->validatedData['email'] = $email;
            }
        }

        // Phone (optional but must be valid if provided)
        if (!empty($this->data['phone'])) {
            $phone = preg_replace('/[^0-9+\-\(\)\s]/', '', trim($this->data['phone']));
            if (strlen(preg_replace('/[^0-9]/', '', $phone)) < 7) {
                $this->errors['phone'] = 'Phone number must contain at least 7 digits.';
            } elseif (strlen($phone) > 20) {
                $this->errors['phone'] = 'Phone number cannot exceed 20 characters.';
            } else {
                $this->validatedData['phone'] = $phone;
            }
        }

        // Notifications flag
        if (isset($this->data['notifications'])) {
            $this->validatedData['notifications'] = $this->data['notifications'];
        }
    }

    private function validateFiles() {
        if (!isset($this->files['photos']) || empty($this->files['photos']['name'][0])) {
            return; // No files uploaded
        }

        $files = $this->files['photos'];
        $fileCount = count($files['name']);
        
        if ($fileCount > 5) {
            $this->errors['photos'] = 'You can upload a maximum of 5 files.';
            return;
        }

        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        $maxSize = 5 * 1024 * 1024; // 5MB

        for ($i = 0; $i < $fileCount; $i++) {
            if ($files['error'][$i] !== UPLOAD_ERR_OK) {
                $this->errors['photos'] = "File upload error for file " . ($i + 1);
                continue;
            }

            if (!in_array($files['type'][$i], $allowedTypes)) {
                $this->errors['photos'] = "Invalid file type for file " . ($i + 1) . ". Only images are allowed.";
                continue;
            }

            if ($files['size'][$i] > $maxSize) {
                $this->errors['photos'] = "File " . ($i + 1) . " is too large. Maximum size is 5MB.";
                continue;
            }
        }
    }

    public function getErrors() {
        return $this->errors;
    }

    public function getValidatedData() {
        return $this->validatedData;
    }
}

/**
 * File Upload Handler Class
 */
class FileUploadHandler {
    private $uploadDir;
    
    public function __construct() {
        $this->uploadDir = __DIR__ . '/../uploads/reports/';
        $this->createUploadDir();
    }

    private function createUploadDir() {
        if (!is_dir($this->uploadDir)) {
            mkdir($this->uploadDir, 0755, true);
        }
    }

    public function handleUploads($files, $referenceId) {
        $uploadedFiles = [];
        $fileCount = count($files['name']);

        for ($i = 0; $i < $fileCount; $i++) {
            if ($files['error'][$i] === UPLOAD_ERR_OK) {
                $originalName = $files['name'][$i];
                $tmpName = $files['tmp_name'][$i];
                $fileSize = $files['size'][$i];
                $fileType = $files['type'][$i];

                // Generate unique filename
                $extension = pathinfo($originalName, PATHINFO_EXTENSION);
                $newFilename = $referenceId . '_' . ($i + 1) . '_' . uniqid() . '.' . $extension;
                $targetPath = $this->uploadDir . $newFilename;

                if (move_uploaded_file($tmpName, $targetPath)) {
                    $uploadedFiles[] = [
                        'original_name' => $originalName,
                        'stored_name' => $newFilename,
                        'file_size' => $fileSize,
                        'file_type' => $fileType,
                        'upload_path' => $targetPath
                    ];
                }
            }
        }

        return $uploadedFiles;
    }

    public function saveFileInfo($pdo, $reportId, $files) {
        // Create files table if it doesn't exist
        $sql = "CREATE TABLE IF NOT EXISTS report_files (
            id INT(11) AUTO_INCREMENT PRIMARY KEY,
            report_id INT(11) NOT NULL,
            original_name VARCHAR(255) NOT NULL,
            stored_name VARCHAR(255) NOT NULL,
            file_size INT(11) NOT NULL,
            file_type VARCHAR(100) NOT NULL,
            upload_path VARCHAR(500) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
        
        $pdo->exec($sql);

        // Insert file information
        $stmt = $pdo->prepare("
            INSERT INTO report_files (report_id, original_name, stored_name, file_size, file_type, upload_path)
            VALUES (?, ?, ?, ?, ?, ?)
        ");

        foreach ($files as $file) {
            $stmt->execute([
                $reportId,
                $file['original_name'],
                $file['stored_name'],
                $file['file_size'],
                $file['file_type'],
                $file['upload_path']
            ]);
        }
    }
}

/**
 * Notification Handler Class
 */
class NotificationHandler {
    public function sendConfirmationEmail($email, $name, $referenceId, $issueType, $description) {
        try {
            // Create notification record
            $database = new Database();
            $pdo = $database->getConnection();
            
            $subject = "Report Confirmation - Reference #{$referenceId}";
            $message = $this->buildConfirmationMessage($name, $referenceId, $issueType, $description);
            
            $stmt = $pdo->prepare("
                INSERT INTO notifications (report_id, email, type, subject, message)
                SELECT id, ?, 'status_update', ?, ? FROM reports WHERE reference_id = ?
            ");
            
            $stmt->execute([$email, $subject, $message, $referenceId]);
            
            // Here you would integrate with your email service
            // For now, we'll just log it
            error_log("Confirmation email queued for {$email} - Reference: {$referenceId}");
            
            return true;
        } catch (Exception $e) {
            error_log("Failed to send confirmation email: " . $e->getMessage());
            return false;
        }
    }

    private function buildConfirmationMessage($name, $referenceId, $issueType, $description) {
        return "Dear {$name},

Thank you for submitting your report to our Public Feedback System.

Report Details:
- Reference ID: {$referenceId}
- Issue Type: " . ucwords(str_replace('_', ' ', $issueType)) . "
- Description: " . substr($description, 0, 100) . "...

We have received your report and will review it promptly. You will receive updates as we progress with your case.

You can reference this report using ID: {$referenceId}

Best regards,
Public Feedback System Team";
    }
}

/**
 * Alert Handler Class for Priority Issues
 */
class AlertHandler {
    public function sendPriorityAlert($reportId, $data) {
        try {
            // Here you would implement real-time alerts for urgent issues
            // This could include SMS, email to administrators, or webhook notifications
            
            error_log("PRIORITY ALERT: {$data['priority']} priority {$data['issue_type']} report #{$data['reference_id']} submitted");
            
            // You could integrate with services like:
            // - Twilio for SMS alerts
            // - Slack/Discord webhooks
            // - Push notifications
            // - Email alerts to duty personnel
            
            return true;
        } catch (Exception $e) {
            error_log("Failed to send priority alert: " . $e->getMessage());
            return false;
        }
    }
}

?>