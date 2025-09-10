<?php
/**
 * Database Setup and Fix Script
 * This script will create the database, tables, and sample data
 */

// Enable error reporting for debugging
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Database Setup - Public Feedback System</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { background: linear-gradient(135deg, #e0fbfc 0%, #3d5a80 100%); min-height: 100vh; }
        .card { background: rgba(255, 255, 255, 0.95); border-radius: 15px; }
        .status-success { color: #28a745; }
        .status-error { color: #dc3545; }
        .status-warning { color: #ffc107; }
    </style>
</head>
<body>
    <div class="container mt-5">
        <div class="row justify-content-center">
            <div class="col-lg-10">
                <div class="card shadow">
                    <div class="card-header bg-primary text-white">
                        <h3 class="mb-0"><i class="fas fa-database me-2"></i>Database Setup & Diagnostic</h3>
                    </div>
                    <div class="card-body">
                        <?php
                        
                        echo "<h4>Database Connection & Setup Process</h4><hr>";
                        
                        // Step 1: Check PHP Extensions
                        echo "<div class='mb-3'>";
                        echo "<h5>1. PHP Extensions Check</h5>";
                        if (extension_loaded('pdo_mysql')) {
                            echo "<p class='status-success'>✅ PDO MySQL extension is loaded</p>";
                        } else {
                            echo "<p class='status-error'>❌ PDO MySQL extension is NOT loaded</p>";
                            echo "<div class='alert alert-danger'>Please enable pdo_mysql extension in php.ini</div>";
                            exit;
                        }
                        echo "</div>";
                        
                        // Step 2: Test MySQL Server Connection
                        echo "<div class='mb-3'>";
                        echo "<h5>2. MySQL Server Connection</h5>";
                        try {
                            $pdo = new PDO('mysql:host=localhost', 'root', '', [
                                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
                            ]);
                            echo "<p class='status-success'>✅ Successfully connected to MySQL server</p>";
                        } catch (Exception $e) {
                            echo "<p class='status-error'>❌ Failed to connect to MySQL server: " . $e->getMessage() . "</p>";
                            echo "<div class='alert alert-danger'>";
                            echo "<strong>Solution:</strong><br>";
                            echo "1. Make sure XAMPP is running<br>";
                            echo "2. Start MySQL service from XAMPP Control Panel<br>";
                            echo "3. Check if MySQL is running on port 3306<br>";
                            echo "</div>";
                            exit;
                        }
                        echo "</div>";
                        
                        // Step 3: Create Database
                        echo "<div class='mb-3'>";
                        echo "<h5>3. Database Creation</h5>";
                        try {
                            $stmt = $pdo->query("SHOW DATABASES LIKE 'public_feedback_system'");
                            if ($stmt->rowCount() > 0) {
                                echo "<p class='status-success'>✅ Database 'public_feedback_system' already exists</p>";
                            } else {
                                echo "<p class='status-warning'>⚠️ Database 'public_feedback_system' does not exist. Creating...</p>";
                                $pdo->exec("CREATE DATABASE public_feedback_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                                echo "<p class='status-success'>✅ Database 'public_feedback_system' created successfully</p>";
                            }
                        } catch (Exception $e) {
                            echo "<p class='status-error'>❌ Failed to create database: " . $e->getMessage() . "</p>";
                            exit;
                        }
                        echo "</div>";
                        
                        // Step 4: Connect to Database and Create Tables
                        echo "<div class='mb-3'>";
                        echo "<h5>4. Database Tables Setup</h5>";
                        try {
                            $pdo = new PDO('mysql:host=localhost;dbname=public_feedback_system;charset=utf8mb4', 'root', '', [
                                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                                PDO::ATTR_EMULATE_PREPARES => false,
                            ]);
                            echo "<p class='status-success'>✅ Connected to database 'public_feedback_system'</p>";
                            
                            // Create reports table with dynamic fields
                            $reportsSQL = "CREATE TABLE IF NOT EXISTS reports (
                                id INT(11) AUTO_INCREMENT PRIMARY KEY,
                                reference_id VARCHAR(20) NOT NULL UNIQUE,
                                issue_type ENUM('power_outage', 'broken_pole', 'damaged_wire', 'safety_concern', 'billing_issue', 'service_improvement', 'other') NOT NULL,
                                priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL,
                                description TEXT NOT NULL,
                                address VARCHAR(500) DEFAULT NULL,
                                latitude DECIMAL(10, 8) DEFAULT NULL,
                                longitude DECIMAL(11, 8) DEFAULT NULL,
                                name VARCHAR(100) DEFAULT NULL,
                                phone VARCHAR(20) DEFAULT NULL,
                                email VARCHAR(100) DEFAULT NULL,
                                notifications TINYINT(1) DEFAULT 0,
                                -- Dynamic form fields based on issue type
                                outage_area ENUM('home', 'area') DEFAULT NULL COMMENT 'For power outage: home or area affected',
                                pole_number VARCHAR(50) DEFAULT NULL COMMENT 'For broken pole: pole identification number',
                                wire_pole_number VARCHAR(50) DEFAULT NULL COMMENT 'For damaged wire: nearest pole number',
                                bill_number VARCHAR(100) DEFAULT NULL COMMENT 'For billing issue: customer bill number',
                                status ENUM('reported', 'in_progress', 'resolved', 'closed', 'cancelled') DEFAULT 'reported',
                                admin_notes TEXT DEFAULT NULL,
                                assigned_to VARCHAR(100) DEFAULT NULL,
                                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                resolved_at TIMESTAMP NULL DEFAULT NULL,
                                ip_address VARCHAR(45) DEFAULT NULL,
                                user_agent TEXT DEFAULT NULL,
                                INDEX idx_reference_id (reference_id),
                                INDEX idx_status (status),
                                INDEX idx_priority (priority),
                                INDEX idx_issue_type (issue_type),
                                INDEX idx_created_at (created_at),
                                INDEX idx_location (latitude, longitude)
                            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
                            
                            $pdo->exec($reportsSQL);
                            echo "<p class='status-success'>✅ Reports table created/verified</p>";
                            
                            // Create admin users table
                            $adminSQL = "CREATE TABLE IF NOT EXISTS admin_users (
                                id INT(11) AUTO_INCREMENT PRIMARY KEY,
                                username VARCHAR(50) NOT NULL UNIQUE,
                                email VARCHAR(100) NOT NULL UNIQUE,
                                password_hash VARCHAR(255) NOT NULL,
                                full_name VARCHAR(100) NOT NULL,
                                role ENUM('admin', 'moderator', 'viewer') DEFAULT 'viewer',
                                is_active TINYINT(1) DEFAULT 1,
                                last_login TIMESTAMP NULL DEFAULT NULL,
                                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                INDEX idx_username (username),
                                INDEX idx_email (email),
                                INDEX idx_role (role)
                            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
                            
                            $pdo->exec($adminSQL);
                            echo "<p class='status-success'>✅ Admin users table created/verified</p>";
                            
                            // Create system logs table
                            $logsSQL = "CREATE TABLE IF NOT EXISTS system_logs (
                                id INT(11) AUTO_INCREMENT PRIMARY KEY,
                                report_id INT(11) DEFAULT NULL,
                                admin_user_id INT(11) DEFAULT NULL,
                                action VARCHAR(100) NOT NULL,
                                description TEXT DEFAULT NULL,
                                old_values JSON DEFAULT NULL,
                                new_values JSON DEFAULT NULL,
                                ip_address VARCHAR(45) DEFAULT NULL,
                                user_agent TEXT DEFAULT NULL,
                                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                INDEX idx_report_id (report_id),
                                INDEX idx_admin_user_id (admin_user_id),
                                INDEX idx_action (action),
                                INDEX idx_created_at (created_at)
                            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
                            
                            $pdo->exec($logsSQL);
                            echo "<p class='status-success'>✅ System logs table created/verified</p>";
                            
                        } catch (Exception $e) {
                            echo "<p class='status-error'>❌ Failed to create tables: " . $e->getMessage() . "</p>";
                            exit;
                        }
                        echo "</div>";
                        
                        // Step 5: Create Default Admin User
                        echo "<div class='mb-3'>";
                        echo "<h5>5. Default Admin User Setup</h5>";
                        try {
                            // Check if admin user exists
                            $stmt = $pdo->prepare("SELECT COUNT(*) FROM admin_users WHERE email = ?");
                            $stmt->execute(['admin@live.com']);
                            
                            if ($stmt->fetchColumn() == 0) {
                                // Create admin user with the specified credentials
                                $passwordHash = password_hash('admin#admin', PASSWORD_DEFAULT);
                                $stmt = $pdo->prepare("INSERT INTO admin_users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)");
                                $stmt->execute(['admin', 'admin@live.com', $passwordHash, 'System Administrator', 'admin']);
                                echo "<p class='status-success'>✅ Default admin user created</p>";
                                echo "<div class='alert alert-info'><strong>Admin Credentials:</strong><br>Email: admin@live.com<br>Password: admin#admin</div>";
                            } else {
                                echo "<p class='status-success'>✅ Admin user already exists</p>";
                            }
                        } catch (Exception $e) {
                            echo "<p class='status-error'>❌ Failed to create admin user: " . $e->getMessage() . "</p>";
                        }
                        echo "</div>";
                        
                        // Step 6: Add Sample Data
                        echo "<div class='mb-3'>";
                        echo "<h5>6. Sample Data Setup</h5>";
                        try {
                            // Check if sample data exists
                            $stmt = $pdo->query("SELECT COUNT(*) FROM reports");
                            $reportCount = $stmt->fetchColumn();
                            
                            if ($reportCount < 5) {
                                echo "<p class='status-warning'>⚠️ Adding sample data...</p>";
                                
                                // Insert sample data with dynamic fields
                                $sampleData = [
                                    ['REP20250101001', 'power_outage', 'high', 'Power outage affecting entire residential block. Started around 8 PM last night.', '123 Main Street, Downtown', 40.7128, -74.0060, 'John Doe', 'john@example.com', '+1234567001', 'reported', 'area', null, null, null],
                                    ['REP20250101002', 'broken_pole', 'urgent', 'Electricity pole damaged by storm, leaning dangerously over the road.', 'Corner of Oak Ave and Pine St', 40.7589, -73.9851, 'Jane Smith', 'jane@example.com', '+1234567002', 'in_progress', null, 'EP-045-B', null, null],
                                    ['REP20250101003', 'damaged_wire', 'high', 'Power line cable is hanging low after the storm, almost touching the road.', '789 Third Street, Residential Area', 40.7356, -73.9910, 'Lisa Green', 'lisa@example.com', '+1234567003', 'reported', null, null, 'EP-112-A', null],
                                    ['REP20250101004', 'billing_issue', 'medium', 'My electricity bill seems unusually high this month compared to previous months.', '456 Second Avenue, Apt 4B', 40.7282, -73.9942, 'David Brown', 'david@example.com', '+1234567004', 'resolved', null, null, null, 'BILL-2024-12-789456'],
                                    ['REP20250101005', 'power_outage', 'medium', 'My house has been without power since this morning.', '321 Fourth Avenue, House 12', 40.7423, -73.9871, 'Robert Taylor', 'robert@example.com', '+1234567005', 'in_progress', null, 'home', null, null]
                                ];
                                
                                $insertSQL = "INSERT INTO reports (reference_id, issue_type, priority, description, address, latitude, longitude, name, email, phone, status, outage_area, pole_number, wire_pole_number, bill_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                                $stmt = $pdo->prepare($insertSQL);
                                
                                foreach ($sampleData as $data) {
                                    $stmt->execute($data);
                                }
                                
                                echo "<p class='status-success'>✅ Sample data added successfully (5 reports)</p>";
                            } else {
                                echo "<p class='status-success'>✅ Database already contains {$reportCount} reports</p>";
                            }
                        } catch (Exception $e) {
                            echo "<p class='status-warning'>⚠️ Could not add sample data: " . $e->getMessage() . "</p>";
                        }
                        echo "</div>";
                        
                        // Step 7: Final Test
                        echo "<div class='mb-3'>";
                        echo "<h5>7. Final Connection Test</h5>";
                        try {
                            $stmt = $pdo->query("SELECT COUNT(*) as total FROM reports");
                            $result = $stmt->fetch();
                            echo "<p class='status-success'>✅ Database is working correctly!</p>";
                            echo "<p class='status-success'>📊 Total reports in database: {$result['total']}</p>";
                        } catch (Exception $e) {
                            echo "<p class='status-error'>❌ Final test failed: " . $e->getMessage() . "</p>";
                        }
                        echo "</div>";
                        
                        ?>
                        
                        <div class="alert alert-success">
                            <h4>✅ Database Setup Complete!</h4>
                            <p>Your database is now ready to use. The system should now work without showing the "Database connection failed" error.</p>
                            <hr>
                            <p><strong>Next Steps:</strong></p>
                            <ol>
                                <li>Go to <a href="frontend/index.html">frontend/index.html</a> to test the public form</li>
                                <li>Go to <a href="backend/admin/dashboard.html">backend/admin/dashboard.html</a> to test the admin dashboard</li>
                                <li>Use admin credentials: <code>admin@live.com</code> / <code>admin#admin</code></li>
                            </ol>
                        </div>
                        
                        <div class="text-center">
                            <a href="frontend/index.html" class="btn btn-primary me-2">Test Public Form</a>
                            <a href="backend/admin/dashboard.html" class="btn btn-success">Test Admin Dashboard</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>