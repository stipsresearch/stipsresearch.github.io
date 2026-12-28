<?php
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/config.php';
const ADMIN_LOGIN_LOCKOUT_MINUTES = 3;
function h($v)
{
    return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
}
$error = '';
$success = '';
$studentStatusError = '';
$studentStatusSuccess = '';
$staffError = '';
$staffSuccess = '';
$staffStatusError = '';
$staffStatusSuccess = '';
$adminError = '';
$adminSuccess = '';
$adminStatusError = '';
$adminStatusSuccess = '';
// Handle admin login, logout, and account creation
try {
    // Admin logout
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'admin_logout') {
        // Validate CSRF token for logout
        if (!stips_csrf_valid($_POST['csrf'] ?? null)) {
            http_response_code(403);
            exit('Session expired. Refresh and try again.');
        }
        unset($_SESSION['admin_id'], $_SESSION['admin_username']);
        session_regenerate_id(true);
        unset($_SESSION['csrf_token']);
        header('Location: admin.php');
        exit;
    }
    // Handle CSRF validation for admin login, account creation, and account status update actions
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && in_array(($_POST['action'] ?? ''), ['admin_login', 'create_account', 'update_account_status', 'create_staff_account', 'update_staff_status', 'create_admin_account', 'update_admin_status'], true) && !stips_csrf_valid($_POST['csrf'] ?? null)) {
        http_response_code(403);
        $csrfMessage = 'Session expired. Refresh and try again.';
        $action = (string)($_POST['action'] ?? '');
        if ($action === 'create_staff_account') $staffError = $csrfMessage;
        elseif ($action === 'update_staff_status') $staffStatusError = $csrfMessage;
        elseif ($action === 'create_admin_account') $adminError = $csrfMessage;
        elseif ($action === 'update_admin_status') $adminStatusError = $csrfMessage;
        elseif ($action === 'update_account_status') $studentStatusError = $csrfMessage;
        else $error = $csrfMessage;
    }
    // Re-check that a signed-in administrator is still active on every protected action.
    // Disabling an account therefore ends any active session on the next request.
    if (!empty($_SESSION['admin_id'])) {
        try {
            $sessionStatusStmt = db()->prepare('SELECT account_status FROM admins WHERE id = ? LIMIT 1');
            $sessionStatusStmt->execute([$_SESSION['admin_id']]);
            $sessionStatus = $sessionStatusStmt->fetch();
            if (!$sessionStatus || $sessionStatus['account_status'] !== 'active') {
                unset($_SESSION['admin_id'], $_SESSION['admin_username']);
                session_regenerate_id(true);
                unset($_SESSION['csrf_token']);
                header('Location: admin.php');
                exit;
            }
        } catch (Throwable $e) {
            // Legacy table without account_status: keep existing behavior until SQL is imported.
        }
    }
    // Admin login
    if ($error === '' && $_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'admin_login') {
        // Validate the administrator login credentials and implement rate limiting to prevent brute-force attacks.
        if (ADMIN_SETUP_KEY === 'REPLACE_WITH_A_LONG_RANDOM_SECRET' || strlen(ADMIN_SETUP_KEY) < 12) {
            $error = 'Set a long, random ADMIN_SETUP_KEY in config.php (at least 12 characters).';
        } else {
            $ipHash = hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), ADMIN_SETUP_KEY);
            $limit = db()->prepare('SELECT attempts, first_attempt, locked_until FROM admin_login_attempts WHERE ip_hash = ? LIMIT 1');
            $limit->execute([$ipHash]);
            $attemptState = $limit->fetch();
            $isLocked = $attemptState && !empty($attemptState['locked_until']) && strtotime($attemptState['locked_until']) > time();
            // If the IP is locked, do not check credentials and inform the user about the lockout.
            if ($isLocked) {
                $error = 'Too many unsuccessful attempts. Please wait ' . ADMIN_LOGIN_LOCKOUT_MINUTES . ' minutes before trying again.';
            } else {
                $stmt = db()->prepare('SELECT id, username, password_hash FROM admins WHERE username = ? LIMIT 1');
                $stmt->execute([trim((string)($_POST['username'] ?? ''))]);
                $a = $stmt->fetch();
                // Disabled administrators cannot sign in. The separate check keeps login working
                // even before the updated database.sql has added the account_status column.
                $adminActive = true;
                if ($a) {
                    try {
                        $statusStmt = db()->prepare('SELECT account_status FROM admins WHERE id = ? LIMIT 1');
                        $statusStmt->execute([$a['id']]);
                        $statusRow = $statusStmt->fetch();
                        if ($statusRow && $statusRow['account_status'] !== 'active') {
                            $adminActive = false;
                        }
                    } catch (Throwable $e) {
                        // Legacy table without account_status: allow the existing admin login behavior.
                    }
                }
                // If the credentials are correct, log in the administrator and clear any previous failed attempts for this IP.
                if ($a && $adminActive && password_verify((string)($_POST['password'] ?? ''), $a['password_hash'])) {
                    db()->prepare('DELETE FROM admin_login_attempts WHERE ip_hash = ?')->execute([$ipHash]);
                    session_regenerate_id(true);
                    $_SESSION['admin_id'] = $a['id'];
                    $_SESSION['admin_username'] = $a['username'];
                    header('Location: admin.php');
                    exit;
                }
                // If the credentials are incorrect, increment the failed attempt count and set a lockout if necessary.
                $now = new DateTimeImmutable('now');
                $withinWindow = $attemptState && (strtotime($attemptState['first_attempt']) >= $now->modify('-' . ADMIN_LOGIN_LOCKOUT_MINUTES . ' minutes')->getTimestamp());
                $attempts = $withinWindow ? ((int)$attemptState['attempts'] + 1) : 1;
                $firstAttempt = $withinWindow ? $attemptState['first_attempt'] : $now->format('Y-m-d H:i:s');
                $lockedUntil = $attempts >= 5 ? $now->modify('+' . ADMIN_LOGIN_LOCKOUT_MINUTES . ' minutes')->format('Y-m-d H:i:s') : null;
                $save = db()->prepare(
                    'INSERT INTO admin_login_attempts (ip_hash, attempts, first_attempt, locked_until) VALUES (?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE attempts = VALUES(attempts), first_attempt = VALUES(first_attempt), locked_until = VALUES(locked_until)');
                $save->execute([$ipHash, $attempts, $firstAttempt, $lockedUntil]);
                $error = $lockedUntil ? 'Too many unsuccessful attempts. Please wait ' . ADMIN_LOGIN_LOCKOUT_MINUTES . ' minutes before trying again.' : 'Invalid administrator username or password.';
            }
        }
    }
    // Create a new student account
    if ($error === '' && !empty($_SESSION['admin_id']) && $_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'create_account') {
        $studentId = trim((string)($_POST['student_id'] ?? ''));
        $name = trim((string)($_POST['full_name'] ?? ''));
        $email = trim((string)($_POST['email'] ?? ''));
        $section = trim((string)($_POST['section'] ?? ''));
        $password = (string)($_POST['password'] ?? '');
        // Validate the input fields for creating a new student account.
        if (!preg_match('/^(\d{9}|\d{11}|\d{13})$/', $studentId)) $error = 'Student ID must contain 9, 11, or 13 digits.';
        elseif ($name === '' || $section === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $error = 'Enter a name, valid email, and section.';
        elseif (strlen($password) < 8) $error = 'Password must contain at least 8 characters.';
        else {
            $stmt = db()->prepare('INSERT INTO accounts (student_id, full_name, email, section, password_hash) VALUES (?, ?, ?, ?, ?)');
            try {
                $stmt->execute([$studentId, $name, $email, $section, password_hash($password, PASSWORD_DEFAULT)]);
                $success = 'Account created successfully. The user can now sign in.';
            } catch (PDOException $e) {
                $error = ($e->getCode() === '23000') ? 'That student ID or email is already registered.' : 'Could not create the account. Check the database settings.';
            }
        }
    }
    // Update the status of an existing student account (active or disabled)
    if (
        $studentStatusError === '' &&
        !empty($_SESSION['admin_id']) &&
        $_SERVER['REQUEST_METHOD'] === 'POST' &&
        ($_POST['action'] ?? '') === 'update_account_status'
    ) {
        $studentId = trim((string)($_POST['student_id'] ?? ''));
        $newStatus = $_POST['new_status'] ?? '';

        // Validate the new account status
        if (!in_array($newStatus, ['active', 'disabled'], true)) {
            $studentStatusError = 'Invalid account status.';
        } elseif ($studentId === '') {
            $studentStatusError = 'Student ID is required.';
        } else {
            // Read the current status first so the message reflects whether anything actually changed.
            $check = db()->prepare('SELECT account_status FROM accounts WHERE student_id = ?');
            $check->execute([$studentId]);
            $account = $check->fetch();

            if (!$account) {
                $studentStatusError = 'Student account not found.';
            } elseif ($account['account_status'] === $newStatus) {
                $studentStatusSuccess = 'Account already has this status.';
            } else {
                $stmt = db()->prepare(
                    'UPDATE accounts SET account_status = ? WHERE student_id = ?'
                );
                $stmt->execute([$newStatus, $studentId]);
                $studentStatusSuccess = 'Account status updated successfully.';
            }
        }
    }
    // Create a new Proware Staff account (administrator only)
    if ($staffError === '' && !empty($_SESSION['admin_id']) && $_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'create_staff_account') {
        $staffId = trim((string)($_POST['staff_id'] ?? ''));
        $name = trim((string)($_POST['full_name'] ?? ''));
        $email = trim((string)($_POST['email'] ?? ''));
        $password = (string)($_POST['password'] ?? '');
        // Validate the input fields for creating a new Proware Staff account.
        if (!preg_match('/^[A-Za-z0-9_-]{3,40}$/', $staffId)) $staffError = 'Staff ID must be 3-40 letters, numbers, hyphens, or underscores (for example STAFF-001).';
        elseif ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $staffError = 'Enter a full name and a valid email address.';
        elseif (strlen($password) < 8) $staffError = 'Password must contain at least 8 characters.';
        else {
            $stmt = db()->prepare('INSERT INTO staff (staff_id, full_name, email, password_hash) VALUES (?, ?, ?, ?)');
            try {
                $stmt->execute([$staffId, $name, $email, password_hash($password, PASSWORD_DEFAULT)]);
                $staffSuccess = 'Proware Staff account created successfully.';
            } catch (PDOException $e) {
                $staffError = ($e->getCode() === '23000') ? 'That Staff ID or email is already registered.' : 'Could not create the staff account. Import the updated database.sql and check the database settings.';
            }
        }
    }
    // Update the status of an existing Proware Staff account (active or disabled)
    if (
        $staffStatusError === '' &&
        !empty($_SESSION['admin_id']) &&
        $_SERVER['REQUEST_METHOD'] === 'POST' &&
        ($_POST['action'] ?? '') === 'update_staff_status'
    ) {
        $staffId = trim((string)($_POST['staff_id'] ?? ''));
        $newStatus = $_POST['new_status'] ?? '';

        if (!in_array($newStatus, ['active', 'disabled'], true)) {
            $staffStatusError = 'Invalid account status.';
        } elseif ($staffId === '') {
            $staffStatusError = 'Staff ID is required.';
        } else {
            // Read the current status first so the message reflects whether anything actually changed.
            $check = db()->prepare('SELECT account_status FROM staff WHERE staff_id = ?');
            $check->execute([$staffId]);
            $staffAccount = $check->fetch();

            if (!$staffAccount) {
                $staffStatusError = 'Proware Staff account not found.';
            } elseif ($staffAccount['account_status'] === $newStatus) {
                $staffStatusSuccess = 'Staff account already has this status.';
            } else {
                $stmt = db()->prepare('UPDATE staff SET account_status = ? WHERE staff_id = ?');
                $stmt->execute([$newStatus, $staffId]);
                $staffStatusSuccess = 'Staff account status updated successfully.';
            }
        }
    }
    // Create an additional Administrator account (administrator only)
    if ($adminError === '' && !empty($_SESSION['admin_id']) && $_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'create_admin_account') {
        $username = trim((string)($_POST['username'] ?? ''));
        $password = (string)($_POST['password'] ?? '');
        if (!preg_match('/^[A-Za-z0-9_.-]{3,80}$/', $username)) {
            $adminError = 'Admin username must be 3-80 letters, numbers, dots, hyphens, or underscores.';
        } elseif (strlen($password) < 12) {
            $adminError = 'Administrator password must contain at least 12 characters.';
        } else {
            $stmt = db()->prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)');
            try {
                $stmt->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
                $adminSuccess = 'Administrator account created successfully.';
            } catch (PDOException $e) {
                $adminError = ($e->getCode() === '23000') ? 'That administrator username is already registered.' : 'Could not create the administrator account. Import the updated database.sql and check the database settings.';
            }
        }
    }
    // Update the status of an existing Administrator account (active or disabled)
    if (
        $adminStatusError === '' &&
        !empty($_SESSION['admin_id']) &&
        $_SERVER['REQUEST_METHOD'] === 'POST' &&
        ($_POST['action'] ?? '') === 'update_admin_status'
    ) {
        $targetAdminId = (int)($_POST['admin_id'] ?? 0);
        $newStatus = $_POST['new_status'] ?? '';

        if (!in_array($newStatus, ['active', 'disabled'], true)) {
            $adminStatusError = 'Invalid account status.';
        } elseif ($targetAdminId <= 0) {
            $adminStatusError = 'Administrator account is required.';
        } elseif ($newStatus === 'disabled' && $targetAdminId === (int)$_SESSION['admin_id']) {
            $adminStatusError = 'You cannot disable your own administrator account.';
        } else {
            try {
                // Lock the check and update inside a transaction so two admins cannot
                // disable the last active administrator at the same moment.
                db()->beginTransaction();
                try {
                    if ($newStatus === 'disabled') {
                        // The primary administrator account can never be disabled.
                        $primaryStmt = db()->prepare('SELECT is_primary FROM admins WHERE id = ? LIMIT 1');
                        $primaryStmt->execute([$targetAdminId]);
                        $primaryRow = $primaryStmt->fetch();
                        if ($primaryRow && !empty($primaryRow['is_primary'])) {
                            $adminStatusError = 'The primary administrator account cannot be disabled.';
                            db()->rollBack();
                        }
                    }
                    if ($adminStatusError === '') {
                        $activeStmt = db()->query("SELECT COUNT(*) FROM admins WHERE account_status = 'active' FOR UPDATE");
                        $activeCount = (int)$activeStmt->fetchColumn();
                        if ($newStatus === 'disabled' && $activeCount <= 1) {
                            $adminStatusError = 'At least one active administrator must remain.';
                            db()->rollBack();
                        } else {
                            $stmt = db()->prepare('UPDATE admins SET account_status = ? WHERE id = ?');
                            $stmt->execute([$newStatus, $targetAdminId]);

                            $check = db()->prepare('SELECT account_status FROM admins WHERE id = ?');
                            $check->execute([$targetAdminId]);
                            $adminAccount = $check->fetch();

                            if ($adminAccount && $adminAccount['account_status'] === $newStatus) {
                                $adminStatusSuccess = 'Administrator account status updated successfully.';
                            } else {
                                $adminStatusError = 'Administrator account not found.';
                            }
                            db()->commit();
                        }
                    }
                } catch (Throwable $e) {
                    if (db()->inTransaction()) db()->rollBack();
                    throw $e;
                }
            } catch (Throwable $e) {
                if ($adminStatusError === '') {
                    $adminStatusError = 'Could not update the administrator account. Import the updated database.sql and try again.';
                }
            }
        }
    }
    $accounts = !empty($_SESSION['admin_id']) ? db()->query('SELECT student_id, full_name, email, section, account_status, created_at FROM accounts ORDER BY created_at DESC')->fetchAll() : [];
    $staffAccounts = [];
    if (!empty($_SESSION['admin_id'])) {
        try {
            $staffAccounts = db()->query('SELECT staff_id, full_name, email, account_status, created_at FROM staff ORDER BY created_at DESC')->fetchAll();
        } catch (Throwable $e) {
            $missingStaff = 'Staff table is not available yet. Import the updated database.sql into your database.';
            if ($staffError === '') $staffError = $missingStaff;
            if ($staffStatusError === '') $staffStatusError = $missingStaff;
        }
    }
    $adminAccounts = [];
    $activeAdminCount = 0;
    if (!empty($_SESSION['admin_id'])) {
        try {
            $adminAccounts = db()->query('SELECT id, username, account_status, is_primary, created_at FROM admins ORDER BY created_at DESC')->fetchAll();
            foreach ($adminAccounts as $row) {
                if ($row['account_status'] === 'active') $activeAdminCount++;
            }
        } catch (Throwable $e) {
            $missingAdmin = 'Administrator status columns are not available yet. Import the updated database.sql into your database.';
            if ($adminError === '') $adminError = $missingAdmin;
            if ($adminStatusError === '') $adminStatusError = $missingAdmin;
        }
    }
} catch (Throwable $e) {
    $error = 'Database connection failed. Check config.php and import database.sql.';
}
?>
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>STIPS Admin</title>
<style>
    body {
        font: 15px Arial, sans-serif;
        background: #f3f6fa;
        margin: 0;
        color: #172033
    }

    .wrap {
        max-width: 1000px;
        margin: 36px auto;
        padding: 0 16px
    }

    .panel {
        background: #fff;
        border-radius: 12px;
        padding: 24px;
        margin-bottom: 20px;
        box-shadow: 0 6px 24px #0000000c;
        scroll-margin-top: 16px
    }

    h1,
    h2 {
        color: #0a397b
    }

    label {
        display: block;
        font-weight: 600;
        margin: 10px 0 5px
    }

    input {
        width: 100%;
        box-sizing: border-box;
        padding: 11px;
        border: 1px solid #ccd4df;
        border-radius: 7px
    }

    button,
    .btn {
        display: inline-block;
        background: #0a397b;
        color: #fff;
        border: 0;
        border-radius: 7px;
        padding: 12px 16px;
        cursor: pointer;
        text-decoration: none;
        margin-top: 14px
    }

    .admin-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    }

    .admin-toolbar p {
        margin: 0;
    }

    .admin-toolbar form {
        margin: 0;
    }

    .admin-toolbar button {
    margin-top: 0;
    }

    table th:last-child,
    table td:last-child {
        text-align: center;
        vertical-align: middle;
    }


    .account-action-form {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 0;
    }

    .account-action-form button {
    margin-top: 0;
    }

    .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px
    }

    .msg {
        padding: 10px;
        border-radius: 6px;
        background: #eef6ff
    }

    .success-msg, 
    .error-msg {
        overflow: hidden;
        max-height: 100px;
        animation: fadeOut 0.5s ease 5s forwards;
    }

    @keyframes fadeOut {
        to {
            opacity: 0;
            max-height: 0;
            padding-top: 0;
            padding-bottom: 0;
            margin-top: 0;
            margin-bottom: 0;
            visibility: hidden;
        }
    }

    .err {
        background: #fff0f0;
        color: #9d1c1c
    }

    table {
        width: 100%;
        border-collapse: collapse
    }

    td,
    th {
        text-align: left;
        padding: 10px;
        border-bottom: 1px solid #e4e9f0
    }

    .tablewrap {
        overflow: auto
    }

    @media(max-width:650px) {
        .grid {
            grid-template-columns: 1fr
        }
    }
</style>
<div class="wrap">
    <h1>STIPS Account Administration</h1>
    <!-- If the admin is not logged in, show the login form; otherwise, show the account creation form and list of registered accounts -->
    <?php if (empty($_SESSION['admin_id'])): ?><div class="panel">
            <h2>Administrator sign in</h2>
            <?php if ($error): ?>
                <p class="msg err error-msg"><?= h($error) ?></p>
                <?php endif; ?>
                <form method="post">
                    <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                <input type="hidden" name="action" value="admin_login">
                <label>Username</label>
                <input name="username" required>
                <label>Password</label>
                <input type="password" name="password" required>
                <button>Sign in</button></form>
        </div>
    <!-- If the admin is logged in, show the account management interface -->
    <?php else: ?>
        <div class="admin-toolbar">
            <p>Signed in as <?= h($_SESSION['admin_username']) ?></p>
            <form method="post">
                <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                <input type="hidden" name="action" value="admin_logout">
                <button type="submit">Log out</button>
            </form>
        </div>

        <div class="panel" id="panel-create-student">
            <h2>Create a student account</h2>
            <?php if ($error): ?>
                <p class="msg err error-msg"><?= h($error) ?></p>
                <?php endif; ?>
                <?php if ($success): ?>
                    <p class="msg success-msg"><?= h($success) ?></p>
                    <?php endif; ?>
                    <form method="post" action="admin.php#panel-create-student">
                        <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                        <input type="hidden" name="action" value="create_account">
                <div class="grid">
                    <div><label>Student ID (9, 11, or 13 digits)</label><input name="student_id" pattern="(\d{9}|\d{11}|\d{13})" required></div>
                    <div><label>Full name</label><input name="full_name" required></div>
                    <div><label>Email</label><input name="email" type="email" required></div>
                    <div><label>Section</label><input name="section" required></div>
                    <div><label>Initial password (minimum 8 characters)</label><input name="password" type="password" minlength="8" required></div>
                </div><button>Create account</button>
            </form>
        </div>
        <div class="panel" id="panel-create-staff">
            <h2>Create a Proware Staff account</h2>
            <?php if ($staffError): ?>
                <p class="msg err error-msg"><?= h($staffError) ?></p>
            <?php endif; ?>
            <?php if ($staffSuccess): ?>
                <p class="msg success-msg"><?= h($staffSuccess) ?></p>
            <?php endif; ?>
            <form method="post" action="admin.php#panel-create-staff">
                <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                <input type="hidden" name="action" value="create_staff_account">
                <div class="grid">
                    <div><label>Staff ID (e.g. STAFF-001)</label><input name="staff_id" pattern="[A-Za-z0-9_-]{3,40}" required></div>
                    <div><label>Full name</label><input name="full_name" required></div>
                    <div><label>Email</label><input name="email" type="email" required></div>
                    <div><label>Initial password (minimum 8 characters)</label><input name="password" type="password" minlength="8" required></div>
                </div><button>Create staff account</button>
            </form>
        </div>
        <div class="panel" id="panel-create-admin">
            <h2>Create an Administrator account</h2>
            <?php if ($adminError): ?>
                <p class="msg err"><?= h($adminError) ?></p>
            <?php endif; ?>
            <?php if ($adminSuccess): ?>
                <p class="msg success-msg"><?= h($adminSuccess) ?></p>
            <?php endif; ?>
            <form method="post" action="admin.php#panel-create-admin">
                <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                <input type="hidden" name="action" value="create_admin_account">
                <div class="grid">
                    <div><label>Administrator username</label><input name="username" pattern="[A-Za-z0-9_.-]{3,80}" required></div>
                    <div><label>Initial password (minimum 12 characters)</label><input name="password" type="password" minlength="12" required></div>
                </div><button>Create administrator account</button>
            </form>
        </div>
        <div class="panel" id="panel-students">
            <h2>Registered accounts</h2>
            <?php if ($studentStatusError): ?>
                <p class="msg err"><?= h($studentStatusError) ?></p>
            <?php endif; ?>
            <?php if ($studentStatusSuccess): ?>
                <p class="msg success-msg"><?= h($studentStatusSuccess) ?></p>
            <?php endif; ?>
            <div class="tablewrap">
                <table>
                    <thead>
                        <tr>
                            <th>Student ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Section</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <!-- Display the list of registered student accounts in a table format, escaping output to prevent XSS attacks -->
                    <tbody><?php foreach ($accounts as $a): ?><tr>
                                <td><?= h($a['student_id']) ?></td>
                                <td><?= h($a['full_name']) ?></td>
                                <td><?= h($a['email']) ?></td>
                                <td><?= h($a['section']) ?></td>
                                <td><?= h(ucfirst($a['account_status'])) ?></td>
                                <td>
                                    <form method="post" class="account-action-form" action="admin.php#panel-students">
                                        <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                                        <input type="hidden" name="action" value="update_account_status">
                                        <input type="hidden" name="student_id" value="<?= h($a['student_id']) ?>">

                                        <?php if ($a['account_status'] === 'active'): ?>
                                            <input type="hidden" name="new_status" value="disabled">
                                            <button type="submit">Disable</button>
                                        <?php else: ?>
                                            <input type="hidden" name="new_status" value="active">
                                            <button type="submit">Re-enable</button>
                                        <?php endif; ?>
                                    </form>
                                </td>
                            </tr><?php endforeach; ?></tbody>
                </table>
            </div>
        </div>
        <div class="panel" id="panel-staff">
            <h2>Proware Staff accounts</h2>
            <?php if ($staffStatusError): ?>
                <p class="msg err"><?= h($staffStatusError) ?></p>
            <?php endif; ?>
            <?php if ($staffStatusSuccess): ?>
                <p class="msg success-msg"><?= h($staffStatusSuccess) ?></p>
            <?php endif; ?>
            <div class="tablewrap">
                <table>
                    <thead>
                        <tr>
                            <th>Staff ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody><?php foreach ($staffAccounts as $s): ?><tr>
                                <td><?= h($s['staff_id']) ?></td>
                                <td><?= h($s['full_name']) ?></td>
                                <td><?= h($s['email']) ?></td>
                                <td><?= h(ucfirst($s['account_status'])) ?></td>
                                <td>
                                    <form method="post" class="account-action-form" action="admin.php#panel-staff">
                                        <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                                        <input type="hidden" name="action" value="update_staff_status">
                                        <input type="hidden" name="staff_id" value="<?= h($s['staff_id']) ?>">

                                        <?php if ($s['account_status'] === 'active'): ?>
                                            <input type="hidden" name="new_status" value="disabled">
                                            <button type="submit">Disable</button>
                                        <?php else: ?>
                                            <input type="hidden" name="new_status" value="active">
                                            <button type="submit">Re-enable</button>
                                        <?php endif; ?>
                                    </form>
                                </td>
                            </tr><?php endforeach; ?></tbody>
                </table>
            </div>
        </div>
        <div class="panel" id="panel-admins">
            <h2>Administrator accounts</h2>
            <?php if ($adminStatusError): ?>
                <p class="msg err"><?= h($adminStatusError) ?></p>
            <?php endif; ?>
            <?php if ($adminStatusSuccess): ?>
                <p class="msg success-msg"><?= h($adminStatusSuccess) ?></p>
            <?php endif; ?>
            <div class="tablewrap">
                <table>
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody><?php foreach ($adminAccounts as $ad): ?><tr>
                                <td><?= h($ad['username']) ?><?php if (!empty($ad['is_primary'])): ?> <span style="font-size:0.75rem; font-weight:700; color:#9d1c1c;">(Primary)</span><?php endif; ?><?php if ((int)$ad['id'] === (int)$_SESSION['admin_id']): ?> <span style="font-size:0.75rem; font-weight:700; color:#0a397b;">(You)</span><?php endif; ?></td>
                                <td><?= h(ucfirst($ad['account_status'])) ?></td>
                                <td>
                                    <?php if ((int)$ad['id'] === (int)$_SESSION['admin_id']): ?>
                                        <span style="font-size:0.85rem; color:#667;">Current account</span>
                                    <?php elseif (!empty($ad['is_primary']) && $ad['account_status'] === 'active'): ?>
                                        <span style="font-size:0.85rem; color:#667;">Protected primary account</span>
                                    <?php else: ?>
                                        <form method="post" class="account-action-form" action="admin.php#panel-admins">
                                            <input type="hidden" name="csrf" value="<?= h(stips_csrf_token()) ?>">
                                            <input type="hidden" name="action" value="update_admin_status">
                                            <input type="hidden" name="admin_id" value="<?= (int)$ad['id'] ?>">

                                            <?php if ($ad['account_status'] === 'active'): ?>
                                                <?php if ($activeAdminCount > 1): ?>
                                                    <input type="hidden" name="new_status" value="disabled">
                                                    <button type="submit">Disable</button>
                                                <?php else: ?>
                                                    <span style="font-size:0.85rem; color:#667;">Last active admin</span>
                                                <?php endif; ?>
                                            <?php else: ?>
                                                <input type="hidden" name="new_status" value="active">
                                                <button type="submit">Re-enable</button>
                                            <?php endif; ?>
                                        </form>
                                    <?php endif; ?>
                                </td>
                            </tr><?php endforeach; ?></tbody>
                </table>
            </div>
        </div><?php endif; ?>
</div>

</html>