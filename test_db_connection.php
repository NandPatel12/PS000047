<?php
/**
 * Database Connection Test Script
 * Use this to diagnose database connection issues
 */

// Enable error reporting
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

echo "<h2>Database Connection Test</h2>\n";
echo "<hr>\n";

// Test 1: Check if MySQL extension is loaded
echo "<h3>1. PHP MySQL Extension Check</h3>\n";
if (extension_loaded('pdo_mysql')) {
    echo "✅ PDO MySQL extension is loaded\n<br>";
} else {
    echo "❌ PDO MySQL extension is NOT loaded\n<br>";
    echo "Please enable pdo_mysql extension in php.ini\n<br>";
}

// Test 2: Check basic MySQL connection
echo "<h3>2. MySQL Server Connection Test</h3>\n";
try {
    $pdo = new PDO('mysql:host=localhost', 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    echo "✅ Successfully connected to MySQL server\n<br>";
    
    // Test 3: Check if database exists
    echo "<h3>3. Database Existence Check</h3>\n";
    $stmt = $pdo->query("SHOW DATABASES LIKE 'public_feedback_system'");
    if ($stmt->rowCount() > 0) {
        echo "✅ Database 'public_feedback_system' exists\n<br>";
    } else {
        echo "❌ Database 'public_feedback_system' does NOT exist\n<br>";
        echo "Creating database...\n<br>";
        
        try {
            $pdo->exec("CREATE DATABASE public_feedback_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            echo "✅ Database 'public_feedback_system' created successfully\n<br>";
        } catch (Exception $e) {
            echo "❌ Failed to create database: " . $e->getMessage() . "\n<br>";
        }
    }
    
    // Test 4: Check database connection with database name
    echo "<h3>4. Database Connection Test</h3>\n";
    try {
        $pdo = new PDO('mysql:host=localhost;dbname=public_feedback_system;charset=utf8mb4', 'root', '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        echo "✅ Successfully connected to database 'public_feedback_system'\n<br>";
        
        // Test 5: Check if tables exist
        echo "<h3>5. Database Tables Check</h3>\n";
        $tables = ['reports', 'admin_users', 'system_logs', 'notifications'];
        foreach ($tables as $table) {
            $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
            if ($stmt->rowCount() > 0) {
                echo "✅ Table '$table' exists\n<br>";
            } else {
                echo "❌ Table '$table' does NOT exist\n<br>";
            }
        }
        
    } catch (Exception $e) {
        echo "❌ Failed to connect to database: " . $e->getMessage() . "\n<br>";
    }
    
} catch (Exception $e) {
    echo "❌ Failed to connect to MySQL server: " . $e->getMessage() . "\n<br>";
    echo "<strong>Possible solutions:</strong>\n<br>";
    echo "1. Make sure XAMPP is running\n<br>";
    echo "2. Start Apache and MySQL from XAMPP Control Panel\n<br>";
    echo "3. Check if MySQL is running on port 3306\n<br>";
    echo "4. Verify MySQL credentials (default: user=root, password=empty)\n<br>";
}

// Test 6: Check XAMPP services
echo "<h3>6. XAMPP Services Check</h3>\n";
echo "Please verify the following:\n<br>";
echo "• XAMPP Control Panel is open\n<br>";
echo "• Apache service is running (green)\n<br>";
echo "• MySQL service is running (green)\n<br>";
echo "• No port conflicts (3306 for MySQL, 80/443 for Apache)\n<br>";

echo "<hr>\n";
echo "<p><strong>Next Steps:</strong></p>\n";
echo "<ol>\n";
echo "<li>If XAMPP services are not running, start them from XAMPP Control Panel</li>\n";
echo "<li>If database doesn't exist, run the database_setup.sql file</li>\n";
echo "<li>If tables don't exist, the system will auto-create them on first run</li>\n";
echo "</ol>\n";
?>