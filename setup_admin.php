<?php
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/config.php';
$message = '';
// Check if an administrator already exists in the database.
try {
    $count = (int)db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
    // If an administrator already exists, return a 403 (Forbidden) response and exit the script to prevent further access to the setup page.
    if ($count > 0) {
        http_response_code(403);
        exit('An administrator already exists. For security, this setup page is disabled.');
    }
    // Handle the POST request for creating the initial administrator.
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && !stips_csrf_valid($_POST['csrf'] ?? null)) {
        http_response_code(403);
        $message = 'Your session expired. Refresh the page and try again.';
    }
    // Handle the POST request for creating the initial administrator.
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && $message === '') {
        $key = (string)($_POST['setup_key'] ?? '');
        $username = trim((string)($_POST['username'] ?? ''));
        $password = (string)($_POST['password'] ?? '');
        // Validate the provided setup key, username, and password.
        if (ADMIN_SETUP_KEY === 'REPLACE_WITH_A_LONG_RANDOM_SECRET' || strlen(ADMIN_SETUP_KEY) < 12) {
            $message = 'Set a long, random ADMIN_SETUP_KEY in config.php (at least 12 characters).';
        } elseif (!hash_equals(ADMIN_SETUP_KEY, $key)) {
            $message = 'Setup key is incorrect.';
        } elseif ($username === '' || strlen($password) < 12) {
            $message = 'Enter a username and a password with at least 12 characters.';
        } else {
            $stmt = db()->prepare('INSERT INTO admins (username, password_hash, is_primary) VALUES (?, ?, 1)');
            $stmt->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
            $message = 'Admin created. Delete setup_admin.php from your server now, then sign in at admin.php.';
        }
    }
} catch (Throwable $e) {
    $message = 'Database setup failed. Check config.php and import database.sql.';
}
?>
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>STIPS Admin Setup</title>
<style>
    body {
        font: 16px Arial, sans-serif;
        background: #f3f6fa;
        display: grid;
        place-items: center;
        min-height: 100vh;
        margin: 0
    }

    .box {
        background: white;
        padding: 28px;
        border-radius: 12px;
        max-width: 440px;
        width: calc(100% - 56px);
        box-shadow: 0 8px 30px #0001
    }

    input,
    button {
        box-sizing: border-box;
        width: 100%;
        padding: 12px;
        margin: 7px 0 14px;
        border: 1px solid #ccd4df;
        border-radius: 7px
    }

    button {
        background: #0a397b;
        color: white;
        border: 0;
        font-weight: bold;
        cursor: pointer
    }

    .msg {
        color: #0a397b
    }
</style>
<!-- Display the initial admin setup form, allowing the user to enter the setup key, admin username, and password. -->
<div class="box">
    <h2>STIPS — Initial Admin Setup</h2>
    <p>Create the first administrator. This page only works before an admin exists.</p><?php if ($message): ?><p class="msg"><?= htmlspecialchars($message, ENT_QUOTES, 'UTF-8') ?></p><?php endif; ?><form method="post"><input type="hidden" name="csrf" value="<?= htmlspecialchars(stips_csrf_token(), ENT_QUOTES, 'UTF-8') ?>"><label>Setup key</label><input name="setup_key" type="password" required><label>Admin username</label><input name="username" required><label>Admin password (12+ characters)</label><input name="password" type="password" minlength="12" required><button>Create admin</button></form>
</div>

</html>