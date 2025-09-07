<?php
/**
 * Setup Verification Script for Public Feedback System
 * Checks system requirements and configuration
 */

header('Content-Type: text/html; charset=UTF-8');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Setup Verification - Public Feedback System</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        body {
            background: linear-gradient(135deg, #e0fbfc 0%, #3d5a80 100%);
            min-height: 100vh;
        }
        .check-item {
            padding: 10px;
            margin: 5px 0;
            border-radius: 8px;
            border: 1px solid #98c1d9;
        }
        .check-pass {
            background-color: rgba(152, 193, 217, 0.2);
            border-color: #98c1d9;
            color: #293241;
        }
        .check-fail {
            background-color: rgba(238, 108, 77, 0.2);
            border-color: #ee6c4d;
            color: #293241;
        }
        .check-warning {
            background-color: rgba(238, 108, 77, 0.15);
            border-color: #ee6c4d;
            color: #293241;
        }
        .card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(61, 90, 128, 0.3);
        }
        .btn-primary {
            background: linear-gradient(45deg, #3d5a80, #293241);
            border: none;
            color: white;
        }
        .btn-primary:hover {
            background: linear-gradient(45deg, #ee6c4d, #98c1d9);
            color: white;
        }
        .btn-success {
            background: linear-gradient(45deg, #98c1d9, #3d5a80);
            border: none;
            color: white;
        }
        .btn-success:hover {
            background: linear-gradient(45deg, #3d5a80, #293241);
            color: white;
        }
    </style>
</head>
<body class="bg-light">
    <div class="container my-5">
        <div class="row">
            <div class="col-12">
                <div class="text-center mb-5">
                    <h1 class="display-4">
                        <i class="fas fa-cogs text-primary me-3"></i>
                        Setup Verification
                    </h1>
                    <p class="lead">Public Feedback System - Installation Check</p>
                </div>
            </div>
        </div>

        <div class="row">
            <div class="col-lg-6 mb-4">
                <div class="card shadow">
                    <div class="card-header bg-primary text-white">
                        <h5 class="mb-0">
                            <i class="fas fa-server me-2"></i>
                            PHP Configuration
                        </h5>
                    </div>
                    <div class="card-body">
                        <?php
                        // PHP Version Check
                        $phpVersion = phpversion();
                        $phpVersionOk = version_compare($phpVersion, '7.4.0', '>=');
                        echo '<div class="check-item ' . ($phpVersionOk ? 'check-pass' : 'check-fail') . '">';
                        echo '<i class="fas fa-' . ($phpVersionOk ? 'check' : 'times') . ' me-2"></i>';
                        echo '<strong>PHP Version:</strong> ' . $phpVersion;
                        echo $phpVersionOk ? ' ✓' : ' (Requires 7.4+)';
                        echo '</div>';

                        // PDO Extension
                        $pdoOk = extension_loaded('pdo') && extension_loaded('pdo_mysql');
                        echo '<div class="check-item ' . ($pdoOk ? 'check-pass' : 'check-fail') . '">';
                        echo '<i class="fas fa-' . ($pdoOk ? 'check' : 'times') . ' me-2"></i>';
                        echo '<strong>PDO MySQL:</strong> ' . ($pdoOk ? 'Available' : 'Not Available');
                        echo '</div>';

                        // JSON Extension
                        $jsonOk = extension_loaded('json');
                        echo '<div class="check-item ' . ($jsonOk ? 'check-pass' : 'check-fail') . '">';
                        echo '<i class="fas fa-' . ($jsonOk ? 'check' : 'times') . ' me-2"></i>';
                        echo '<strong>JSON Extension:</strong> ' . ($jsonOk ? 'Available' : 'Not Available');
                        echo '</div>';

                        // File Upload
                        $uploadOk = ini_get('file_uploads');
                        echo '<div class="check-item ' . ($uploadOk ? 'check-pass' : 'check-warning') . '">';
                        echo '<i class="fas fa-' . ($uploadOk ? 'check' : 'exclamation-triangle') . ' me-2"></i>';
                        echo '<strong>File Uploads:</strong> ' . ($uploadOk ? 'Enabled' : 'Disabled');
                        echo '</div>';

                        // Max Upload Size
                        $maxUpload = ini_get('upload_max_filesize');
                        echo '<div class="check-item check-pass">';
                        echo '<i class="fas fa-info me-2"></i>';
                        echo '<strong>Max Upload Size:</strong> ' . $maxUpload;
                        echo '</div>';
                        ?>
                    </div>
                </div>
            </div>

            <div class="col-lg-6 mb-4">
                <div class="card shadow">
                    <div class="card-header bg-success text-white">
                        <h5 class="mb-0">
                            <i class="fas fa-database me-2"></i>
                            Database Connection
                        </h5>
                    </div>
                    <div class="card-body">
                        <?php
                        // Database Connection Test
                        try {
                            if (file_exists('includes/config.php')) {
                                require_once 'includes/config.php';
                                
                                echo '<div class="check-item check-pass">';
                                echo '<i class="fas fa-check me-2"></i>';
                                echo '<strong>Config File:</strong> Found';
                                echo '</div>';

                                try {
                                    $database = new Database();
                                    $pdo = $database->getConnection();
                                    
                                    echo '<div class="check-item check-pass">';
                                    echo '<i class="fas fa-check me-2"></i>';
                                    echo '<strong>Database Connection:</strong> Successful';
                                    echo '</div>';

                                    // Check if tables exist
                                    $stmt = $pdo->query("SHOW TABLES LIKE 'reports'");
                                    $tablesExist = $stmt->rowCount() > 0;
                                    
                                    echo '<div class="check-item ' . ($tablesExist ? 'check-pass' : 'check-warning') . '">';
                                    echo '<i class="fas fa-' . ($tablesExist ? 'check' : 'exclamation-triangle') . ' me-2"></i>';
                                    echo '<strong>Database Tables:</strong> ' . ($tablesExist ? 'Created' : 'Not Found');
                                    echo '</div>';

                                    if ($tablesExist) {
                                        $stmt = $pdo->query("SELECT COUNT(*) FROM reports");
                                        $reportCount = $stmt->fetchColumn();
                                        
                                        echo '<div class="check-item check-pass">';
                                        echo '<i class="fas fa-info me-2"></i>';
                                        echo '<strong>Sample Data:</strong> ' . $reportCount . ' reports in database';
                                        echo '</div>';
                                    }

                                } catch (Exception $e) {
                                    echo '<div class="check-item check-fail">';
                                    echo '<i class="fas fa-times me-2"></i>';
                                    echo '<strong>Database Connection:</strong> Failed<br>';
                                    echo '<small>' . htmlspecialchars($e->getMessage()) . '</small>';
                                    echo '</div>';
                                }
                                
                            } else {
                                echo '<div class="check-item check-fail">';
                                echo '<i class="fas fa-times me-2"></i>';
                                echo '<strong>Config File:</strong> Not Found (includes/config.php)';
                                echo '</div>';
                            }
                        } catch (Exception $e) {
                            echo '<div class="check-item check-fail">';
                            echo '<i class="fas fa-times me-2"></i>';
                            echo '<strong>Configuration Error:</strong> ' . htmlspecialchars($e->getMessage());
                            echo '</div>';
                        }
                        ?>
                    </div>
                </div>
            </div>
        </div>

        <div class="row">
            <div class="col-lg-6 mb-4">
                <div class="card shadow">
                    <div class="card-header bg-warning text-dark">
                        <h5 class="mb-0">
                            <i class="fas fa-folder me-2"></i>
                            File System
                        </h5>
                    </div>
                    <div class="card-body">
                        <?php
                        // Check required directories and files
                        $requiredPaths = [
                            'frontend/index.html' => 'Public Form',
                            'backend/submit_report.php' => 'Form Handler',
                            'backend/admin/dashboard.html' => 'Admin Dashboard',
                            'backend/admin/login.html' => 'Admin Login',
                            'assets/css/style.css' => 'Stylesheets',
                            'assets/js/main.js' => 'JavaScript Files',
                            'includes/config.php' => 'Configuration'
                        ];

                        foreach ($requiredPaths as $path => $description) {
                            $exists = file_exists($path);
                            echo '<div class="check-item ' . ($exists ? 'check-pass' : 'check-fail') . '">';
                            echo '<i class="fas fa-' . ($exists ? 'check' : 'times') . ' me-2"></i>';
                            echo '<strong>' . $description . ':</strong> ' . ($exists ? 'Found' : 'Missing');
                            echo '</div>';
                        }

                        // Check write permissions
                        $writablePaths = [
                            '.' => 'Root Directory',
                            'uploads' => 'Uploads Directory (if exists)'
                        ];

                        foreach ($writablePaths as $path => $description) {
                            if ($path === 'uploads' && !is_dir($path)) {
                                echo '<div class="check-item check-warning">';
                                echo '<i class="fas fa-exclamation-triangle me-2"></i>';
                                echo '<strong>' . $description . ':</strong> Will be created when needed';
                                echo '</div>';
                            } else {
                                $writable = is_writable($path);
                                echo '<div class="check-item ' . ($writable ? 'check-pass' : 'check-warning') . '">';
                                echo '<i class="fas fa-' . ($writable ? 'check' : 'exclamation-triangle') . ' me-2"></i>';
                                echo '<strong>' . $description . ':</strong> ' . ($writable ? 'Writable' : 'Not Writable');
                                echo '</div>';
                            }
                        }
                        ?>
                    </div>
                </div>
            </div>

            <div class="col-lg-6 mb-4">
                <div class="card shadow">
                    <div class="card-header bg-info text-white">
                        <h5 class="mb-0">
                            <i class="fas fa-shield-alt me-2"></i>
                            Security Check
                        </h5>
                    </div>
                    <div class="card-body">
                        <?php
                        // Security checks
                        $displayErrors = ini_get('display_errors');
                        echo '<div class="check-item ' . ($displayErrors ? 'check-warning' : 'check-pass') . '">';
                        echo '<i class="fas fa-' . ($displayErrors ? 'exclamation-triangle' : 'check') . ' me-2"></i>';
                        echo '<strong>Display Errors:</strong> ' . ($displayErrors ? 'Enabled (disable for production)' : 'Disabled');
                        echo '</div>';

                        $httpsUsed = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on';
                        echo '<div class="check-item ' . ($httpsUsed ? 'check-pass' : 'check-warning') . '">';
                        echo '<i class="fas fa-' . ($httpsUsed ? 'check' : 'exclamation-triangle') . ' me-2"></i>';
                        echo '<strong>HTTPS:</strong> ' . ($httpsUsed ? 'Enabled' : 'Not Enabled (recommended for production)');
                        echo '</div>';

                        $sessionSecure = ini_get('session.cookie_secure');
                        echo '<div class="check-item ' . ($sessionSecure || !$httpsUsed ? 'check-pass' : 'check-warning') . '">';
                        echo '<i class="fas fa-' . ($sessionSecure || !$httpsUsed ? 'check' : 'exclamation-triangle') . ' me-2"></i>';
                        echo '<strong>Session Security:</strong> ' . ($sessionSecure ? 'Secure cookies enabled' : 'Standard configuration');
                        echo '</div>';

                        // Check for default credentials warning
                        echo '<div class="check-item check-warning">';
                        echo '<i class="fas fa-exclamation-triangle me-2"></i>';
                        echo '<strong>Default Credentials:</strong> Remember to change admin password!';
                        echo '</div>';
                        ?>
                    </div>
                </div>
            </div>
        </div>

        <!-- Quick Actions -->
        <div class="row">
            <div class="col-12">
                <div class="card shadow">
                    <div class="card-header bg-dark text-white">
                        <h5 class="mb-0">
                            <i class="fas fa-play me-2"></i>
                            Quick Actions
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-3 mb-2">
                                <a href="frontend/index.html" class="btn btn-primary w-100">
                                    <i class="fas fa-user me-2"></i>
                                    Test Public Form
                                </a>
                            </div>
                            <div class="col-md-3 mb-2">
                                <a href="backend/admin/login.html" class="btn btn-success w-100">
                                    <i class="fas fa-shield-alt me-2"></i>
                                    Admin Login
                                </a>
                            </div>
                            <div class="col-md-3 mb-2">
                                <a href="test.html" class="btn btn-warning w-100">
                                    <i class="fas fa-cogs me-2"></i>
                                    Run System Tests
                                </a>
                            </div>
                            <div class="col-md-3 mb-2">
                                <a href="?refresh=1" class="btn btn-info w-100">
                                    <i class="fas fa-sync-alt me-2"></i>
                                    Refresh Check
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Instructions -->
        <div class="row mt-4">
            <div class="col-12">
                <div class="card shadow">
                    <div class="card-header bg-secondary text-white">
                        <h5 class="mb-0">
                            <i class="fas fa-book me-2"></i>
                            Next Steps
                        </h5>
                    </div>
                    <div class="card-body">
                        <ol>
                            <li><strong>Fix any failed checks above</strong> - Ensure all required components are working</li>
                            <li><strong>Import database schema</strong> - Run <code>database_setup.sql</code> if tables are missing</li>
                            <li><strong>Update configuration</strong> - Modify <code>includes/config.php</code> with your database settings</li>
                            <li><strong>Set file permissions</strong> - Ensure web server can read/write necessary files</li>
                            <li><strong>Test the system</strong> - Use the quick actions above to test functionality</li>
                            <li><strong>Secure for production</strong> - Change default passwords and disable debug mode</li>
                        </ol>
                        
                        <div class="alert alert-info mt-3">
                            <h6 class="alert-heading">
                                <i class="fas fa-info-circle me-2"></i>
                                Default Admin Credentials
                            </h6>
                            <p class="mb-1"><strong>Username:</strong> admin</p>
                            <p class="mb-0"><strong>Password:</strong> admin123</p>
                            <small class="text-muted">Change these immediately for security!</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>