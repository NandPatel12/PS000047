<?php
/**
 * Admin Authentication API
 * Handles admin login and session management
 */

session_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

// Initialize response
$response = [
    'success' => false,
    'message' => '',
    'data' => null
];

try {
    // Check if request method is POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method. Only POST is allowed.');
    }

    // Get input data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        // Try to get from POST data as fallback
        $input = $_POST;
    }
    
    if (empty($input)) {
        throw new Exception('No input data received');
    }

    // Validate required fields
    if (empty($input['username']) || empty($input['password'])) {
        throw new Exception('Username and password are required');
    }

    $username = trim($input['username']);
    $password = trim($input['password']);

    // Validate credentials (you can modify these or add database validation)
    $validCredentials = [
        'admin@live.com' => 'admin#admin',
        'admin' => 'admin123',
        'administrator' => 'admin123'
    ];

    $isValidLogin = false;
    $adminRole = 'admin';

    // Check against valid credentials
    if (isset($validCredentials[$username]) && $validCredentials[$username] === $password) {
        $isValidLogin = true;
    }

    if ($isValidLogin) {
        // Set session variables
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_username'] = $username;
        $_SESSION['admin_role'] = $adminRole;
        $_SESSION['admin_login_time'] = time();
        $_SESSION['admin_last_activity'] = time();

        // Regenerate session ID for security
        session_regenerate_id(true);

        $response['success'] = true;
        $response['message'] = 'Login successful';
        $response['data'] = [
            'username' => $username,
            'role' => $adminRole,
            'login_time' => date('Y-m-d H:i:s'),
            'session_id' => session_id()
        ];

        // Log successful login
        error_log("Admin login successful: {$username} from IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));

    } else {
        // Log failed login attempt
        error_log("Admin login failed: {$username} from IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
        
        throw new Exception('Invalid username or password');
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log("Authentication error: " . $e->getMessage());
}

// Output response
echo json_encode($response);
exit;
?>