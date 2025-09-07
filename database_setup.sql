-- Public Feedback System Database Schema
-- Run this script to create the database and tables manually

-- Create database
CREATE DATABASE IF NOT EXISTS public_feedback_system 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE public_feedback_system;

-- Create reports table
CREATE TABLE IF NOT EXISTS reports (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create admin users table
CREATE TABLE IF NOT EXISTS admin_users (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create system logs table
CREATE TABLE IF NOT EXISTS system_logs (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (password: admin123)
INSERT INTO admin_users (username, email, password_hash, full_name, role) 
VALUES (
    'admin', 
    'admin@feedback.local', 
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
    'System Administrator', 
    'admin'
) ON DUPLICATE KEY UPDATE username = username;

-- Insert sample data for testing (optional)
INSERT INTO reports (reference_id, issue_type, priority, description, address, latitude, longitude, name, email, status) VALUES
('REP20250101001', 'power_outage', 'high', 'Power outage affecting entire residential block. Started around 8 PM last night.', '123 Main Street, Downtown', 40.7128, -74.0060, 'John Doe', 'john@example.com', 'reported'),
('REP20250101002', 'broken_pole', 'urgent', 'Electricity pole damaged by storm, leaning dangerously over the road.', 'Corner of Oak Ave and Pine St', 40.7589, -73.9851, 'Jane Smith', 'jane@example.com', 'in_progress'),
('REP20250101003', 'safety_concern', 'medium', 'Exposed electrical wires near playground area. Children might be at risk.', 'Central Park, Near Playground', 40.7812, -73.9665, 'Mike Johnson', 'mike@example.com', 'reported'),
('REP20250101004', 'service_improvement', 'low', 'Suggest installing more street lights in this area for better visibility.', 'Elm Street between 5th and 6th Ave', 40.7505, -73.9934, 'Sarah Wilson', 'sarah@example.com', 'reported'),
('REP20250101005', 'billing_issue', 'medium', 'My electricity bill seems unusually high this month compared to previous months.', '456 Second Avenue, Apt 4B', 40.7282, -73.9942, 'David Brown', 'david@example.com', 'resolved');

-- Create a view for report statistics
CREATE OR REPLACE VIEW report_stats AS
SELECT 
    COUNT(*) as total_reports,
    SUM(CASE WHEN status = 'reported' THEN 1 ELSE 0 END) as new_reports,
    SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_reports,
    SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports,
    SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent_reports,
    SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority_reports,
    SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN 1 ELSE 0 END) as reports_last_24h,
    SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as reports_last_7d
FROM reports;

-- Create a view for recent activities
CREATE OR REPLACE VIEW recent_activities AS
SELECT 
    'report' as activity_type,
    id as item_id,
    reference_id as reference,
    CONCAT('New ', issue_type, ' report: ', LEFT(description, 50), '...') as activity_description,
    created_at as activity_time
FROM reports
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)

UNION ALL

SELECT 
    'log' as activity_type,
    id as item_id,
    CAST(report_id AS CHAR) as reference,
    CONCAT(action, ': ', COALESCE(description, 'No description')) as activity_description,
    created_at as activity_time
FROM system_logs
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)

ORDER BY activity_time DESC
LIMIT 20;

-- Create indexes for better performance
CREATE INDEX idx_reports_status_priority ON reports(status, priority);
CREATE INDEX idx_reports_created_date ON reports(DATE(created_at));
CREATE INDEX idx_logs_action_date ON system_logs(action, created_at);

-- Grant permissions (adjust as needed for your setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON public_feedback_system.* TO 'feedback_user'@'localhost';
-- FLUSH PRIVILEGES;

SELECT 'Database setup completed successfully!' as message;