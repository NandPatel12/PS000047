<?php
/**
 * Update Report Status API
 * Allows admin to update report status with restrictions
 */

session_start();

// Check if user is logged in as admin
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized access. Please login as admin.'
    ]);
    exit;
}

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, PUT');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

// Include configuration
if (file_exists('../../includes/config.php')) {
    require_once '../../includes/config.php';
}

// Initialize response
$response = [
    'success' => false,
    'message' => '',
    'data' => null
];

try {
    // Check if request method is POST or PUT
    if (!in_array($_SERVER['REQUEST_METHOD'], ['POST', 'PUT'])) {
        throw new Exception('Invalid request method. Only POST and PUT are allowed.');
    }

    // Get input data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid JSON input');
    }

    // Validate required fields
    if (empty($input['reference_id'])) {
        throw new Exception('Reference ID is required');
    }
    
    if (empty($input['new_status'])) {
        throw new Exception('New status is required');
    }

    $referenceId = trim($input['reference_id']);
    $newStatus = trim($input['new_status']);
    $adminNotes = isset($input['admin_notes']) ? trim($input['admin_notes']) : '';

    // Validate status values
    $validStatuses = ['reported', 'in_progress', 'resolved', 'closed'];
    if (!in_array($newStatus, $validStatuses)) {
        throw new Exception('Invalid status. Allowed values: ' . implode(', ', $validStatuses));
    }

    // Try to connect to database
    try {
        $pdo = new PDO(
            'mysql:host=localhost;dbname=public_feedback_system;charset=utf8mb4',
            'root',
            '',
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );

        // First, get the current report to check existing status
        $stmt = $pdo->prepare("SELECT * FROM reports WHERE reference_id = ? LIMIT 1");
        $stmt->execute([$referenceId]);
        $report = $stmt->fetch();
        
        if (!$report) {
            throw new Exception('Report not found with this reference ID');
        }

        // Business rule: Once resolved, status cannot be changed
        if ($report['status'] === 'resolved' && $newStatus !== 'resolved') {
            throw new Exception('Cannot change status from "Resolved". Resolved reports are final.');
        }

        // Business rule: Can only move forward in workflow (with some exceptions)
        $statusHierarchy = [
            'reported' => 0,
            'in_progress' => 1,
            'resolved' => 2,
            'closed' => 2  // Closed and resolved are at same level
        ];

        $currentLevel = $statusHierarchy[$report['status']];
        $newLevel = $statusHierarchy[$newStatus];

        // Allow moving from in_progress back to reported, but not from resolved
        if ($report['status'] === 'resolved' && $newStatus !== 'resolved') {
            throw new Exception('Cannot change status from "Resolved". This status is permanent.');
        }

        // Update the report status
        $updateFields = [
            'status' => $newStatus,
            'updated_at' => date('Y-m-d H:i:s')
        ];

        // Add admin notes if provided
        if (!empty($adminNotes)) {
            $updateFields['admin_notes'] = $adminNotes;
        }

        // Set resolved_at timestamp when status becomes resolved
        if ($newStatus === 'resolved' && $report['status'] !== 'resolved') {
            $updateFields['resolved_at'] = date('Y-m-d H:i:s');
        }

        // Build update query
        $setClause = [];
        $values = [];
        foreach ($updateFields as $field => $value) {
            $setClause[] = "$field = ?";
            $values[] = $value;
        }
        $values[] = $referenceId; // For WHERE clause

        $sql = "UPDATE reports SET " . implode(', ', $setClause) . " WHERE reference_id = ?";
        $stmt = $pdo->prepare($sql);
        $success = $stmt->execute($values);

        if ($success && $stmt->rowCount() > 0) {
            // Log the action
            try {
                $logStmt = $pdo->prepare("
                    INSERT INTO activity_logs (report_id, action, description, ip_address, created_at)
                    VALUES (?, 'status_update', ?, ?, NOW())
                ");
                $logDescription = "Status updated from '{$report['status']}' to '{$newStatus}' by admin";
                if (!empty($adminNotes)) {
                    $logDescription .= " (Notes: " . substr($adminNotes, 0, 100) . ")";
                }
                $logStmt->execute([
                    $report['id'], 
                    $logDescription,
                    $_SERVER['REMOTE_ADDR'] ?? 'unknown'
                ]);
            } catch (Exception $logError) {
                error_log("Failed to log status update: " . $logError->getMessage());
            }

            // Send notification if user has notifications enabled
            if ($report['notifications'] && !empty($report['email'])) {
                try {
                    sendStatusUpdateNotification($pdo, $report, $newStatus, $adminNotes);
                } catch (Exception $notifyError) {
                    error_log("Failed to send notification: " . $notifyError->getMessage());
                }
            }

            // Get updated report data
            $stmt = $pdo->prepare("SELECT * FROM reports WHERE reference_id = ? LIMIT 1");
            $stmt->execute([$referenceId]);
            $updatedReport = $stmt->fetch();

            $response['success'] = true;
            $response['message'] = "Report status updated successfully from '{$report['status']}' to '{$newStatus}'";
            $response['data'] = $updatedReport;
            
        } else {
            throw new Exception('Failed to update report status. No changes made.');
        }

    } catch (PDOException $e) {
        error_log("Database error: " . $e->getMessage());
        throw new Exception('Database connection failed. Please try again later.');
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log("Update status error: " . $e->getMessage());
}

// Output response
echo json_encode($response);
exit;

/**
 * Send status update notification to user
 */
function sendStatusUpdateNotification($pdo, $report, $newStatus, $adminNotes = '') {
    $subject = "Report Status Update - Reference #{$report['reference_id']}";
    $statusLabels = [
        'reported' => 'Reported',
        'in_progress' => 'In Progress',
        'resolved' => 'Resolved',
        'closed' => 'Closed'
    ];
    
    $message = "Dear {$report['name']},\n\n";
    $message .= "Your report (Reference: {$report['reference_id']}) status has been updated:\n\n";
    $message .= "New Status: {$statusLabels[$newStatus]}\n";
    $message .= "Issue Type: " . ucwords(str_replace('_', ' ', $report['issue_type'])) . "\n";
    
    if (!empty($adminNotes)) {
        $message .= "Admin Notes: {$adminNotes}\n";
    }
    
    $message .= "\nYou can check your report status anytime using your reference number.\n\n";
    $message .= "Thank you for using our Public Feedback System.\n";
    $message .= "Best regards,\nPublic Feedback Team";

    // Insert notification record
    $stmt = $pdo->prepare("
        INSERT INTO notifications (report_id, email, type, subject, message)
        VALUES (?, ?, 'status_update', ?, ?)
    ");
    
    $stmt->execute([
        $report['id'],
        $report['email'],
        $subject,
        $message
    ]);
}

// Create activity logs table if it doesn't exist
function createActivityLogsTable($pdo) {
    try {
        $sql = "CREATE TABLE IF NOT EXISTS activity_logs (
            id INT(11) AUTO_INCREMENT PRIMARY KEY,
            report_id INT(11) NULL,
            action VARCHAR(50) NOT NULL,
            description TEXT,
            ip_address VARCHAR(45),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_report_id (report_id),
            INDEX idx_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
        
        $pdo->exec($sql);
    } catch (Exception $e) {
        error_log("Failed to create activity_logs table: " . $e->getMessage());
    }
}
?>