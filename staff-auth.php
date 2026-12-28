<?php
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/config.php';

const STAFF_LOGIN_LOCKOUT_MINUTES = 3;

$action = $_GET['action'] ?? '';

// Return the signed-in staff profile, re-checking MySQL so disabled or deleted accounts lose access.
if ($action === 'session') {
    if (!empty($_SESSION['staff'])) {
        $sessionStaffId = (string)($_SESSION['staff']['id'] ?? '');
        try {
            $stmt = db()->prepare('SELECT staff_id, full_name, email, account_status FROM staff WHERE staff_id = ? LIMIT 1');
            $stmt->execute([$sessionStaffId]);
            $staffRow = $stmt->fetch();
        } catch (Throwable $e) {
            error_log('STIPS staff session database error: ' . $e->getMessage());
            json_response(['ok' => false, 'message' => 'Unable to verify your account right now. Please try again later.'], 500);
        }
        if (!$staffRow || $staffRow['account_status'] !== 'active') {
            unset($_SESSION['staff']);
            json_response(['ok' => false, 'csrf' => stips_csrf_token()]);
        }
        // Refresh the profile from the database in case the record changed.
        $_SESSION['staff'] = [
            'id' => $staffRow['staff_id'],
            'name' => $staffRow['full_name'],
            'email' => $staffRow['email'],
        ];
        json_response(['ok' => true, 'staff' => $_SESSION['staff'], 'csrf' => stips_csrf_token()]);
    }
    json_response(['ok' => false, 'csrf' => stips_csrf_token()]);
}

// Login and logout must be POST requests.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'message' => 'Invalid request.'], 405);
}

// Validate the session-bound CSRF token for every POST.
if (!stips_csrf_valid($_POST['csrf'] ?? null)) {
    json_response(['ok' => false, 'message' => 'Your session expired. Refresh the page and try again.'], 403);
}

// Handle the staff login action.
if ($action === 'login') {
    $identifier = trim((string)($_POST['identifier'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    if ($identifier === '' || $password === '') {
        json_response(['ok' => false, 'message' => "Sorry, we can't find your account."], 401);
    }

    // The rate-limit key is derived from ADMIN_SETUP_KEY, exactly like the admin login.
    if (ADMIN_SETUP_KEY === 'REPLACE_WITH_A_LONG_RANDOM_SECRET' || strlen(ADMIN_SETUP_KEY) < 12) {
        json_response(['ok' => false, 'message' => 'Proware Staff sign-in is not configured yet. Ask an administrator to check config.php.'], 503);
    }

    try {
        $ipHash = hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), ADMIN_SETUP_KEY);
        $limit = db()->prepare('SELECT attempts, first_attempt, locked_until FROM staff_login_attempts WHERE ip_hash = ? LIMIT 1');
        $limit->execute([$ipHash]);
        $attemptState = $limit->fetch();
    } catch (Throwable $e) {
        error_log('STIPS staff login database error: ' . $e->getMessage());
        json_response(['ok' => false, 'message' => 'Unable to verify your account right now. Please try again later.'], 500);
    }

    $isLocked = $attemptState && !empty($attemptState['locked_until']) && strtotime($attemptState['locked_until']) > time();
    if ($isLocked) {
        json_response(['ok' => false, 'message' => 'Too many unsuccessful attempts. Please wait ' . STAFF_LOGIN_LOCKOUT_MINUTES . ' minutes before trying again.'], 429);
    }

    try {
        // Staff credentials are checked against the staff table only, never the students or admins table.
        $stmt = db()->prepare("SELECT staff_id, full_name, email, password_hash, account_status FROM staff WHERE staff_id = :id OR LOWER(email) = LOWER(:email) LIMIT 1");
        $stmt->execute(['id' => $identifier, 'email' => $identifier]);
        $staff = $stmt->fetch();
    } catch (Throwable $e) {
        error_log('STIPS staff login database error: ' . $e->getMessage());
        json_response(['ok' => false, 'message' => 'Unable to verify your account right now. Please try again later.'], 500);
    }

    $passwordOk = $staff ? password_verify($password, $staff['password_hash']) : false;
    $staffActive = $staff && $staff['account_status'] === 'active';

    // Disabled staff and wrong passwords receive the same generic error.
    if ($staffActive && $passwordOk) {
        try {
            db()->prepare('DELETE FROM staff_login_attempts WHERE ip_hash = ?')->execute([$ipHash]);
        } catch (Throwable $e) {
            error_log('STIPS staff login attempts database error: ' . $e->getMessage());
        }
        session_regenerate_id(true);
        unset($_SESSION['account']);
        $_SESSION['staff'] = [
            'id' => $staff['staff_id'],
            'name' => $staff['full_name'],
            'email' => $staff['email'],
        ];
        json_response(['ok' => true, 'message' => 'Account Verified!', 'staff' => $_SESSION['staff'], 'csrf' => stips_csrf_token()]);
    }

    // Record the failed attempt and apply the lockout after 5 failures within the window.
    $lockedUntil = null;
    try {
        $now = new DateTimeImmutable('now');
        $withinWindow = $attemptState && (strtotime($attemptState['first_attempt']) >= $now->modify('-' . STAFF_LOGIN_LOCKOUT_MINUTES . ' minutes')->getTimestamp());
        $attempts = $withinWindow ? ((int)$attemptState['attempts'] + 1) : 1;
        $firstAttempt = $withinWindow ? $attemptState['first_attempt'] : $now->format('Y-m-d H:i:s');
        $lockedUntil = $attempts >= 5 ? $now->modify('+' . STAFF_LOGIN_LOCKOUT_MINUTES . ' minutes')->format('Y-m-d H:i:s') : null;
        $save = db()->prepare(
            'INSERT INTO staff_login_attempts (ip_hash, attempts, first_attempt, locked_until) VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE attempts = VALUES(attempts), first_attempt = VALUES(first_attempt), locked_until = VALUES(locked_until)'
        );
        $save->execute([$ipHash, $attempts, $firstAttempt, $lockedUntil]);
    } catch (Throwable $e) {
        error_log('STIPS staff login attempts database error: ' . $e->getMessage());
    }

    if ($lockedUntil) {
        json_response(['ok' => false, 'message' => 'Too many unsuccessful attempts. Please wait ' . STAFF_LOGIN_LOCKOUT_MINUTES . ' minutes before trying again.'], 429);
    }
    json_response(['ok' => false, 'message' => 'Invalid Staff ID/email or password.'], 401);
}

// Handle the staff logout action.
if ($action === 'logout') {
    unset($_SESSION['staff'], $_SESSION['account']);
    session_regenerate_id(true);
    unset($_SESSION['csrf_token']);
    json_response(['ok' => true]);
}

json_response(['ok' => false, 'message' => 'Unknown action.'], 400);
