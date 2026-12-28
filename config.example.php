<?php
// config.example.php
// Copy this file to config.php and fill in your database credentials and a long random secret for
// ADMIN_SETUP_KEY. Do not commit config.php to version control.
define('DB_HOST', 'YOUR_HOSTING_MYSQL_HOST');
define('DB_PORT', '3306');
define('DB_NAME', 'YOUR_HOSTING_DATABASE_NAME');
define('DB_USER', 'YOUR_HOSTING_DATABASE_USERNAME');
define('DB_PASS', 'YOUR_HOSTING_DATABASE_PASSWORD');

// Set a long random secret for the admin setup key.
define('ADMIN_SETUP_KEY', 'REPLACE_WITH_A_LONG_RANDOM_SECRET');

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

function json_response(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
