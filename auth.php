<?php
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';
// Handle different authentication actions based on the 'action' parameter in the GET request.
if ($action === 'session') {
    // Check if the user is already logged in by verifying if the 'account' key exists in the session.
    if (!empty($_SESSION['account'])) {
        $sessionStudentId = (string)($_SESSION['account']['id'] ?? '');
        try {
            $stmt = db()->prepare('SELECT student_id, full_name, email, section, account_status FROM accounts WHERE student_id = ? LIMIT 1');
            $stmt->execute([$sessionStudentId]);
            $account = $stmt->fetch();
        } catch (Throwable $e) {
            error_log('STIPS session database error: ' . $e->getMessage());
            json_response(['ok' => false, 'message' => 'Unable to verify your account right now. Please try again later.'], 500);
        }
        // Disabled or deleted accounts lose their existing session on the next page load.
        if (!$account || $account['account_status'] !== 'active') {
            unset($_SESSION['account']);
            json_response(['ok' => false, 'csrf' => stips_csrf_token()]);
        }
        // Refresh the session profile from the database in case the record changed.
        $_SESSION['account'] = [
            'id' => $account['student_id'],
            'name' => $account['full_name'],
            'email' => $account['email'],
            'section' => $account['section'],
        ];
        json_response(['ok' => true, 'account' => $_SESSION['account'], 'csrf' => stips_csrf_token()]);
    }
    json_response(['ok' => false, 'csrf' => stips_csrf_token()]);
}

// Handle login and logout actions.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'message' => 'Invalid request.'], 405);
}

// Validate the CSRF token to ensure that the request is legitimate and not a cross-site request forgery attempt.
if (!stips_csrf_valid($_POST['csrf'] ?? null)) {
    json_response(['ok' => false, 'message' => 'Your session expired. Refresh the page and try again.'], 403);
}

// Handle the login action.
if ($action === 'login') {
    $identifier = trim((string)($_POST['identifier'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    // Validate the input fields for login.
    if ($identifier === '' || $password === '') {
        json_response(['ok' => false, 'message' => "Sorry, we can't find your account."], 401);
    }
    try {
        $stmt = db()->prepare("SELECT student_id, full_name, email, section, password_hash, account_status FROM accounts WHERE student_id = :id OR LOWER(email) = LOWER(:email) LIMIT 1");
        $stmt->execute(['id' => $identifier, 'email' => $identifier]);
        $account = $stmt->fetch();
    } catch (Throwable $e) {
        error_log('STIPS login database error: ' . $e->getMessage());
        json_response(['ok' => false, 'message' => 'Unable to verify your account right now. Please try again later.'], 500);
    }
    // Check if the account exists and is active.
    if (!$account || $account['account_status'] !== 'active') {
    json_response(['ok' => false, 'message' => "Sorry, we can't find your account."], 401);
    }

    // Verify the provided password against the stored password hash.
    if (!password_verify($password, $account['password_hash'])) {
    json_response(['ok' => false, 'message' => "Sorry, your password is incorrect."], 401);
    }
    session_regenerate_id(true);
    // Only one portal identity per browser session.
    unset($_SESSION['staff']);
    $_SESSION['account'] = [
        'id' => $account['student_id'],
        'name' => $account['full_name'],
        'email' => $account['email'],
        'section' => $account['section'],
    ];
    json_response(['ok' => true, 'message' => 'Account Verified!', 'account' => $_SESSION['account']]);
}

// Handle the logout action.
if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(['ok' => true]);
}
json_response(['ok' => false, 'message' => 'Unknown action.'], 400);
