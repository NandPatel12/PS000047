<?php
/**
 * Database Update Script
 * Adds missing dynamic fields to existing reports table
 */

try {
    $pdo = new PDO('mysql:host=localhost;dbname=public_feedback_system;charset=utf8mb4', 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    
    echo "Connected to database successfully.\n";
    
    // Check if dynamic fields exist
    $stmt = $pdo->query("DESCRIBE reports");
    $columns = $stmt->fetchAll();
    $existingColumns = array_column($columns, 'Field');
    
    $newFields = [
        'outage_area' => "ADD COLUMN outage_area ENUM('home', 'area') DEFAULT NULL COMMENT 'For power outage: home or area affected'",
        'pole_number' => "ADD COLUMN pole_number VARCHAR(50) DEFAULT NULL COMMENT 'For broken pole: pole identification number'",
        'wire_pole_number' => "ADD COLUMN wire_pole_number VARCHAR(50) DEFAULT NULL COMMENT 'For damaged wire: nearest pole number'",
        'bill_number' => "ADD COLUMN bill_number VARCHAR(100) DEFAULT NULL COMMENT 'For billing issue: customer bill number'"
    ];
    
    $fieldsAdded = 0;
    foreach ($newFields as $fieldName => $alterSQL) {
        if (!in_array($fieldName, $existingColumns)) {
            try {
                $pdo->exec("ALTER TABLE reports " . $alterSQL);
                echo "✅ Added field: $fieldName\n";
                $fieldsAdded++;
            } catch (Exception $e) {
                echo "❌ Failed to add field $fieldName: " . $e->getMessage() . "\n";
            }
        } else {
            echo "✅ Field $fieldName already exists\n";
        }
    }
    
    if ($fieldsAdded > 0) {
        echo "\n🎉 Database updated successfully! Added $fieldsAdded new fields.\n";
    } else {
        echo "\n✅ Database is already up to date.\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo "\nPlease make sure:\n";
    echo "1. XAMPP is running\n";
    echo "2. MySQL service is started\n";
    echo "3. Database 'public_feedback_system' exists\n";
}
?>