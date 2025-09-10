<?php
/**
 * Simple Reports API for Admin Dashboard
 * Returns reports data in JSON format
 */

// Set content type and CORS headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

// Initialize response array
$response = [
    'success' => false,
    'data' => [],
    'message' => ''
];

try {
    // Check if a specific reference ID is requested
    $referenceId = isset($_GET['reference_id']) ? trim($_GET['reference_id']) : null;
    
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

        if ($referenceId) {
            // Fetch specific report by reference ID
            $stmt = $pdo->prepare("SELECT * FROM reports WHERE reference_id = ? LIMIT 1");
            $stmt->execute([$referenceId]);
            $report = $stmt->fetch();
            
            if ($report) {
                $response['success'] = true;
                $response['data'] = [$report]; // Wrap in array for consistency
                $response['message'] = 'Report fetched successfully from database';
            } else {
                throw new Exception('Report not found with reference ID: ' . $referenceId);
            }
        } else {
            // Fetch all reports from database
            $stmt = $pdo->query("SELECT * FROM reports ORDER BY created_at DESC LIMIT 50");
            $reports = $stmt->fetchAll();
            
            if (!empty($reports)) {
                $response['success'] = true;
                $response['data'] = $reports;
                $response['message'] = 'Reports fetched successfully from database';
            } else {
                throw new Exception('No reports found in database');
            }
        }

    } catch (PDOException $e) {
        // Database connection failed, use sample data
        error_log("Database error: " . $e->getMessage());
        
        if ($referenceId) {
            // Generate sample data for specific reference ID
            $reportNumber = intval(substr($referenceId, -3)) ?: 1;
            $types = ['power_outage', 'broken_pole', 'damaged_wire', 'safety_concern', 'billing_issue'];
            $priorities = ['low', 'medium', 'high', 'urgent'];
            $statuses = ['reported', 'in_progress', 'resolved'];
            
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
                    $billNumber = 'BILL-2024-' . sprintf('%02d', ($reportNumber % 12) + 1) . '-' . sprintf('%06d', $reportNumber * 1000);
                    break;
            }
            
            $sampleReport = [
                'id' => $reportNumber,
                'reference_id' => $referenceId,
                'issue_type' => $issueType,
                'priority' => $priorities[($reportNumber - 1) % count($priorities)],
                'status' => $statuses[($reportNumber - 1) % count($statuses)],
                'description' => "Sample description for report {$referenceId}. This is a detailed description of the issue that was reported by the user.",
                'address' => "Sample Address {$reportNumber}, City, State",
                'name' => "User {$reportNumber}",
                'email' => "user{$reportNumber}@example.com",
                'phone' => "+1234567" . sprintf('%03d', $reportNumber),
                'outage_area' => $outageArea,
                'pole_number' => $poleNumber,
                'wire_pole_number' => $wirePoleNumber,
                'bill_number' => $billNumber,
                'created_at' => date('Y-m-d H:i:s', time() - ($reportNumber * 24 * 60 * 60)),
                'updated_at' => date('Y-m-d H:i:s', time() - (($reportNumber - 1) * 12 * 60 * 60)),
                'latitude' => number_format(40.7128 + (rand(-100, 100) / 1000), 6),
                'longitude' => number_format(-74.0060 + (rand(-100, 100) / 1000), 6),
                'notifications' => rand(0, 1)
            ];
            
            $response['success'] = true;
            $response['data'] = [$sampleReport];
            $response['message'] = 'Using sample data for specific report (database not available)';
        } else {
            // Generate sample data for all reports
            $sampleReports = [];
            $types = ['power_outage', 'broken_pole', 'damaged_wire', 'safety_concern', 'billing_issue'];
            $priorities = ['low', 'medium', 'high', 'urgent'];
            $statuses = ['reported', 'in_progress', 'resolved'];
            
            for ($i = 1; $i <= 25; $i++) {
                $issueType = $types[array_rand($types)];
                $outageArea = null;
                $poleNumber = null;
                $wirePoleNumber = null;
                $billNumber = null;
                
                // Add dynamic fields based on issue type
                switch ($issueType) {
                    case 'power_outage':
                        $outageArea = rand(0, 1) ? 'home' : 'area';
                        break;
                    case 'broken_pole':
                        $poleNumber = 'EP-' . sprintf('%03d', rand(1, 999)) . '-' . chr(65 + rand(0, 25));
                        break;
                    case 'damaged_wire':
                        $wirePoleNumber = 'EP-' . sprintf('%03d', rand(1, 999)) . '-' . chr(65 + rand(0, 25));
                        break;
                    case 'billing_issue':
                        $billNumber = 'BILL-2024-' . sprintf('%02d', rand(1, 12)) . '-' . sprintf('%06d', rand(100000, 999999));
                        break;
                }
                
                $sampleReports[] = [
                    'id' => $i,
                    'reference_id' => 'REP202501' . sprintf('%03d', $i),
                    'issue_type' => $issueType,
                    'priority' => $priorities[array_rand($priorities)],
                    'status' => $statuses[array_rand($statuses)],
                    'description' => "Sample description for report {$i}. This is a detailed description of the issue that was reported by the user.",
                    'address' => "Sample Address {$i}, City, State",
                    'name' => "User {$i}",
                    'email' => "user{$i}@example.com",
                    'phone' => "+1234567" . sprintf('%03d', $i),
                    'outage_area' => $outageArea,
                    'pole_number' => $poleNumber,
                    'wire_pole_number' => $wirePoleNumber,
                    'bill_number' => $billNumber,
                    'created_at' => date('Y-m-d H:i:s', time() - rand(0, 7 * 24 * 60 * 60)),
                    'updated_at' => date('Y-m-d H:i:s', time() - rand(0, 24 * 60 * 60)),
                    'latitude' => number_format(40.7128 + (rand(-100, 100) / 1000), 6),
                    'longitude' => number_format(-74.0060 + (rand(-100, 100) / 1000), 6),
                    'notifications' => rand(0, 1)
                ];
            }
            
            $response['success'] = true;
            $response['data'] = $sampleReports;
            $response['message'] = 'Using sample data (database not available)';
        }
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log("Reports API error: " . $e->getMessage());
}

// Return JSON response
echo json_encode($response);
exit;
?>