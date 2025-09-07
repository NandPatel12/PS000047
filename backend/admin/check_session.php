<?php
/**
 * Session Check API
 * Verifies if admin is logged in and session is valid
 */

session_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

// Initialize response
$response = [
    'success' => false,
    'authenticated' => false,
    'message' => '',
    'data' => null
];

try {
    // Check if admin session exists and is valid
    if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
        
        // Check session timeout (optional - 24 hours)
        $sessionTimeout = 24 * 60 * 60; // 24 hours in seconds
        $currentTime = time();
        
        if (isset($_SESSION['admin_last_activity'])) {
            $timeSinceLastActivity = $currentTime - $_SESSION['admin_last_activity'];
            
            if ($timeSinceLastActivity > $sessionTimeout) {
                // Session expired
                session_unset();
                session_destroy();
                throw new Exception('Session expired. Please login again.');
            }
        }
        
        // Update last activity time
        $_SESSION['admin_last_activity'] = $currentTime;
        
        $response['success'] = true;
        $response['authenticated'] = true;
        $response['message'] = 'Session is valid';
        $response['data'] = [
            'username' => $_SESSION['admin_username'] ?? 'Unknown',
            'role' => $_SESSION['admin_role'] ?? 'admin',
            'login_time' => isset($_SESSION['admin_login_time']) ? date('Y-m-d H:i:s', $_SESSION['admin_login_time']) : 'Unknown',
            'last_activity' => date('Y-m-d H:i:s', $_SESSION['admin_last_activity']),
            'session_id' => session_id()
        ];
        
    } else {
        throw new Exception('No valid admin session found');
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    $response['authenticated'] = false;
}

// Output response
echo json_encode($response);
exit;
?>