<?php
/**
 * Database Configuration for Public Feedback System
 * Contains database connection settings and initialization
 */

// Database configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'public_feedback_system');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

// Error reporting settings
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Set timezone
date_default_timezone_set('UTC');

/**
 * Database Connection Class
 */
class Database {
    private $host = DB_HOST;
    private $db_name = DB_NAME;
    private $username = DB_USER;
    private $password = DB_PASS;
    private $charset = DB_CHARSET;
    private $pdo = null;

    /**
     * Get database connection
     */
    public function getConnection() {
        if ($this->pdo === null) {
            try {
                $dsn = "mysql:host={$this->host};dbname={$this->db_name};charset={$this->charset}";
                $options = [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES {$this->charset}",
                ];

                $this->pdo = new PDO($dsn, $this->username, $this->password, $options);
            } catch (PDOException $e) {
                throw new Exception("Database connection failed: " . $e->getMessage());
            }
        }

        return $this->pdo;
    }

    /**
     * Close database connection
     */
    public function closeConnection() {
        $this->pdo = null;
    }

    /**
     * Initialize database and create tables if they don't exist
     */
    public function initializeDatabase() {
        try {
            $pdo = $this->getConnection();
            
            // Create reports table
            $this->createReportsTable($pdo);
            
            // Create admin users table
            $this->createAdminUsersTable($pdo);
            
            // Create system logs table
            $this->createSystemLogsTable($pdo);
            
            // Create notifications table
            $this->createNotificationsTable($pdo);
            
            // Insert default admin user
            $this->createDefaultAdmin($pdo);
            
            return true;
        } catch (Exception $e) {
            error_log("Database initialization failed: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Create reports table
     */
    private function createReportsTable($pdo) {
        $sql = "CREATE TABLE IF NOT EXISTS reports (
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

        $pdo->exec($sql);
    }

    /**
     * Create admin users table
     */
    private function createAdminUsersTable($pdo) {
        $sql = "CREATE TABLE IF NOT EXISTS admin_users (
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

        $pdo->exec($sql);
    }

    /**
     * Create system logs table
     */
    private function createSystemLogsTable($pdo) {
        $sql = "CREATE TABLE IF NOT EXISTS system_logs (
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
            INDEX idx_created_at (created_at),
            FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE SET NULL,
            FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

        $pdo->exec($sql);
    }

    /**
     * Create notifications table
     */
    private function createNotificationsTable($pdo) {
        $sql = "CREATE TABLE IF NOT EXISTS notifications (
            id INT(11) AUTO_INCREMENT PRIMARY KEY,
            report_id INT(11) NOT NULL,
            email VARCHAR(100) NOT NULL,
            type ENUM('status_update', 'assignment', 'resolution', 'follow_up') NOT NULL,
            subject VARCHAR(200) NOT NULL,
            message TEXT NOT NULL,
            sent_at TIMESTAMP NULL DEFAULT NULL,
            status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
            error_message TEXT DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_report_id (report_id),
            INDEX idx_email (email),
            INDEX idx_status (status),
            INDEX idx_created_at (created_at),
            FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

        $pdo->exec($sql);
    }

    /**
     * Create default admin user
     */
    private function createDefaultAdmin($pdo) {
        // Check if admin user already exists
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM admin_users WHERE username = ?");
        $stmt->execute(['admin']);
        
        if ($stmt->fetchColumn() == 0) {
            // Create default admin user
            $defaultPassword = 'admin123'; // This should be changed immediately
            $passwordHash = password_hash($defaultPassword, PASSWORD_DEFAULT);
            
            $stmt = $pdo->prepare("
                INSERT INTO admin_users (username, email, password_hash, full_name, role) 
                VALUES (?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                'admin',
                'admin@feedback.local',
                $passwordHash,
                'System Administrator',
                'admin'
            ]);
            
            error_log("Default admin user created - Username: admin, Password: {$defaultPassword}");
        }
    }
}

/**
 * Utility functions for database operations
 */
class DatabaseUtils {
    private $db;

    public function __construct() {
        $this->db = new Database();
    }

    /**
     * Generate unique reference ID for reports
     */
    public function generateReferenceId() {
        $prefix = 'REP';
        $timestamp = date('Ymd');
        $random = str_pad(mt_rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        return $prefix . $timestamp . $random;
    }

    /**
     * Log system action
     */
    public function logAction($reportId, $adminUserId, $action, $description, $oldValues = null, $newValues = null) {
        try {
            $pdo = $this->db->getConnection();
            $stmt = $pdo->prepare("
                INSERT INTO system_logs (report_id, admin_user_id, action, description, old_values, new_values, ip_address, user_agent)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $reportId,
                $adminUserId,
                $action,
                $description,
                $oldValues ? json_encode($oldValues) : null,
                $newValues ? json_encode($newValues) : null,
                $_SERVER['REMOTE_ADDR'] ?? null,
                $_SERVER['HTTP_USER_AGENT'] ?? null
            ]);
            
            return true;
        } catch (Exception $e) {
            error_log("Failed to log action: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Get database statistics
     */
    public function getStats() {
        try {
            $pdo = $this->db->getConnection();
            
            $stats = [];
            
            // Total reports
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM reports");
            $stats['total_reports'] = $stmt->fetchColumn();
            
            // Reports by status
            $stmt = $pdo->query("SELECT status, COUNT(*) as count FROM reports GROUP BY status");
            $stats['by_status'] = $stmt->fetchAll();
            
            // Reports by priority
            $stmt = $pdo->query("SELECT priority, COUNT(*) as count FROM reports GROUP BY priority");
            $stats['by_priority'] = $stmt->fetchAll();
            
            // Reports by type
            $stmt = $pdo->query("SELECT issue_type, COUNT(*) as count FROM reports GROUP BY issue_type");
            $stats['by_type'] = $stmt->fetchAll();
            
            // Recent reports (last 7 days)
            $stmt = $pdo->query("SELECT COUNT(*) as count FROM reports WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
            $stats['recent_reports'] = $stmt->fetchColumn();
            
            return $stats;
        } catch (Exception $e) {
            error_log("Failed to get stats: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Test database connection
     */
    public function testConnection() {
        try {
            $pdo = $this->db->getConnection();
            $stmt = $pdo->query("SELECT 1");
            return true;
        } catch (Exception $e) {
            return false;
        }
    }
}

// Global database instance
$database = new Database();

// Initialize database on first run
if (!file_exists(__DIR__ . '/../../.db_initialized')) {
    if ($database->initializeDatabase()) {
        file_put_contents(__DIR__ . '/../../.db_initialized', date('Y-m-d H:i:s'));
    }
}

?>