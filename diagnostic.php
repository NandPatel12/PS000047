<?php
/**
 * Quick Database Diagnostic Script
 * Run this to check what's causing the database connection error
 */

header('Content-Type: application/json');

$response = [
    'success' => false,
    'status' => 'checking',
    'tests' => [],
    'message' => ''
];

try {
    // Test 1: PHP MySQL Extension
    $response['tests']['php_extension'] = extension_loaded('pdo_mysql') ? 'PASS' : 'FAIL';
    
    // Test 2: MySQL Server Connection
    try {
        $pdo = new PDO('mysql:host=localhost', 'root', '', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        $response['tests']['mysql_server'] = 'PASS';
        
        // Test 3: Database Existence
        $stmt = $pdo->query("SHOW DATABASES LIKE 'public_feedback_system'");
        if ($stmt->rowCount() > 0) {
            $response['tests']['database_exists'] = 'PASS';
            
            // Test 4: Database Connection
            try {
                $pdo = new PDO('mysql:host=localhost;dbname=public_feedback_system;charset=utf8mb4', 'root', '', [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]);
                $response['tests']['database_connection'] = 'PASS';
                
                // Test 5: Tables Check
                $tables = ['reports', 'admin_users'];
                $tablesExist = 0;
                foreach ($tables as $table) {
                    $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
                    if ($stmt->rowCount() > 0) {
                        $tablesExist++;
                    }
                }
                $response['tests']['tables_exist'] = $tablesExist >= 2 ? 'PASS' : 'PARTIAL';
                
                // Test 6: Check for dynamic fields
                try {
                    $stmt = $pdo->query("DESCRIBE reports");
                    $columns = $stmt->fetchAll();
                    $hasNewFields = false;
                    foreach ($columns as $column) {
                        if (in_array($column['Field'], ['outage_area', 'pole_number', 'wire_pole_number', 'bill_number'])) {
                            $hasNewFields = true;
                            break;
                        }
                    }
                    $response['tests']['dynamic_fields'] = $hasNewFields ? 'PASS' : 'MISSING';
                } catch (Exception $e) {
                    $response['tests']['dynamic_fields'] = 'ERROR';
                }
                
                $response['success'] = true;
                $response['message'] = 'Database connection is working properly';
                
            } catch (Exception $e) {
                $response['tests']['database_connection'] = 'FAIL';
                $response['message'] = 'Cannot connect to database: ' . $e->getMessage();
            }
        } else {
            $response['tests']['database_exists'] = 'FAIL';
            $response['message'] = 'Database public_feedback_system does not exist';
        }
        
    } catch (Exception $e) {
        $response['tests']['mysql_server'] = 'FAIL';
        $response['message'] = 'Cannot connect to MySQL server: ' . $e->getMessage();
    }
    
} catch (Exception $e) {
    $response['message'] = 'Diagnostic failed: ' . $e->getMessage();
}

echo json_encode($response, JSON_PRETTY_PRINT);
?>