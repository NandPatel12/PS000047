<?php
/**
 * Get Report Status by Reference ID
 * Fetches detailed report information for status checking
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

// Include configuration if available
if (file_exists('../includes/config.php')) {
    require_once '../includes/config.php';
}

// Initialize response
$response = [
    'success' => false,
    'data' => null,
    'message' => ''
];

try {
    // Check if reference_id is provided
    if (!isset($_GET['reference_id']) || empty($_GET['reference_id'])) {
        throw new Exception('Reference ID is required');
    }
    
    $referenceId = trim($_GET['reference_id']);
    
    // Validate reference ID format
    if (!preg_match('/^[A-Za-z0-9]+$/', $referenceId)) {
        throw new Exception('Invalid reference ID format');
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

        // Search for report by reference ID
        $stmt = $pdo->prepare("SELECT * FROM reports WHERE reference_id = ? LIMIT 1");
        $stmt->execute([$referenceId]);
        $report = $stmt->fetch();
        
        if ($report) {
            // Report found in database
            $response['success'] = true;
            $response['data'] = $report;
            $response['message'] = 'Report found successfully';
            
            // Log the search activity
            try {
                $logStmt = $pdo->prepare("
                    INSERT INTO activity_logs (report_id, action, description, ip_address, created_at)
                    VALUES (?, 'status_check', 'Report status checked', ?, NOW())
                ");
                $logStmt->execute([
                    $report['id'], 
                    $_SERVER['REMOTE_ADDR'] ?? 'unknown'
                ]);
            } catch (Exception $logError) {
                // Log error but don't fail the request
                error_log("Failed to log activity: " . $logError->getMessage());
            }
            
        } else {
            // Check if it might be a sample/demo reference ID
            if (preg_match('/^REP202501\d{3}$/', $referenceId)) {
                // Generate sample data for demo purposes
                $sampleData = generateSampleReport($referenceId);
                $response['success'] = true;
                $response['data'] = $sampleData;
                $response['message'] = 'Sample report data (for demonstration)';
            } else {
                throw new Exception('Report not found with this reference ID');
            }
        }

    } catch (PDOException $e) {
        // Database connection failed, check if it's a demo reference
        error_log("Database connection error: " . $e->getMessage());
        
        if (preg_match('/^REP202501\d{3}$/', $referenceId)) {
            // Generate sample data for demo purposes
            $sampleData = generateSampleReport($referenceId);
            $response['success'] = true;
            $response['data'] = $sampleData;
            $response['message'] = 'Sample report data (database not available)';
        } else {
            throw new Exception('Database connection failed. Please try again later.');
        }
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log("Get report status error: " . $e->getMessage());
}

// Output response
echo json_encode($response);
exit;

/**
 * Generate sample report data for demo purposes
 */
function generateSampleReport($referenceId) {
    $reportNumber = intval(substr($referenceId, -3));
    $types = ['power_outage', 'broken_pole', 'damaged_wire', 'safety_concern', 'billing_issue'];
    $priorities = ['low', 'medium', 'high', 'urgent'];
    $statuses = ['reported', 'in_progress', 'resolved'];
    
    $daysAgo = rand(1, 30);
    $createdDate = date('Y-m-d H:i:s', time() - ($daysAgo * 24 * 60 * 60));
    $updatedDate = date('Y-m-d H:i:s', time() - (max(0, $daysAgo - rand(1, 5)) * 24 * 60 * 60));
    
    $issueType = $types[($reportNumber - 1) % count($types)];
    $outageArea = null;
    $poleNumber = null;
    $wirePoleNumber = null;
    $billNumber = null;
    
    // Add dynamic fields based on issue type
    switch ($issueType) {
        case 'power_outage':
            $outageArea = ($reportNumber % 2 === 0) ? 'home' : 'area';
            break;
        case 'broken_pole':
            $poleNumber = 'EP-' . sprintf('%03d', $reportNumber + 100) . '-' . chr(65 + ($reportNumber % 26));
            break;
        case 'damaged_wire':
            $wirePoleNumber = 'EP-' . sprintf('%03d', $reportNumber + 200) . '-' . chr(65 + ($reportNumber % 26));
            break;
        case 'billing_issue':
            $billNumber = 'BILL-2024-' . sprintf('%02d', ($reportNumber % 12) + 1) . '-' . sprintf('%06d', 100000 + $reportNumber);
            break;
    }
    
    return [
        'id' => $reportNumber,
        'reference_id' => $referenceId,
        'issue_type' => $issueType,
        'priority' => $priorities[($reportNumber - 1) % count($priorities)],
        'status' => $statuses[($reportNumber - 1) % count($statuses)],
        'description' => "Sample description for report {$referenceId}. This is a detailed description of the issue that was reported by the user. The issue requires immediate attention and proper resolution.",
        'address' => "Sample Address {$reportNumber}, Demo City, State 12345",
        'latitude' => number_format(40.7128 + (($reportNumber - 50) / 1000), 6),
        'longitude' => number_format(-74.0060 + (($reportNumber - 50) / 1000), 6),
        'name' => "Demo User {$reportNumber}",
        'email' => "user{$reportNumber}@example.com",
        'phone' => "+1234567" . sprintf('%03d', $reportNumber),
        'outage_area' => $outageArea,
        'pole_number' => $poleNumber,
        'wire_pole_number' => $wirePoleNumber,
        'bill_number' => $billNumber,
        'notifications' => 1,
        'ip_address' => '192.168.1.' . (100 + ($reportNumber % 50)),
        'user_agent' => 'Mozilla/5.0 (Demo Browser)',
        'created_at' => $createdDate,
        'updated_at' => $updatedDate
    ];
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