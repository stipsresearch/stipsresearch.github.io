-- Create the accounts table
CREATE TABLE IF NOT EXISTS accounts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    section VARCHAR(60) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    account_status ENUM('active', 'disabled') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    account_status ENUM('active', 'disabled') NOT NULL DEFAULT 'active',
    is_primary TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- Create the admin_login_attempts table
CREATE TABLE IF NOT EXISTS admin_login_attempts (
    ip_hash CHAR(64) NOT NULL PRIMARY KEY,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    first_attempt DATETIME NOT NULL,
    locked_until DATETIME NULL
) ENGINE=InnoDB;

-- Add account_status to an existing admins table only if the column is missing.
-- Existing administrator records are preserved and default to 'active'.
SET @stips_has_admin_status = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'admins'
      AND COLUMN_NAME = 'account_status'
);
SET @stips_sql = IF(
    @stips_has_admin_status = 0,
    'ALTER TABLE admins ADD COLUMN account_status ENUM(''active'', ''disabled'') NOT NULL DEFAULT ''active''',
    'SELECT ''admins.account_status already exists'' AS status'
);
PREPARE stips_stmt FROM @stips_sql;
EXECUTE stips_stmt;
DEALLOCATE PREPARE stips_stmt;

-- Add is_primary to an existing admins table only if the column is missing,
-- then protect the oldest administrator if no primary admin is marked yet.
SET @stips_has_admin_primary = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'admins'
      AND COLUMN_NAME = 'is_primary'
);
SET @stips_sql = IF(
    @stips_has_admin_primary = 0,
    'ALTER TABLE admins ADD COLUMN is_primary TINYINT(1) NOT NULL DEFAULT 0',
    'SELECT ''admins.is_primary already exists'' AS status'
);
PREPARE stips_stmt FROM @stips_sql;
EXECUTE stips_stmt;
DEALLOCATE PREPARE stips_stmt;

UPDATE admins SET is_primary = 1
WHERE id = (SELECT MIN(id) FROM (SELECT id FROM admins) AS stips_oldest)
  AND NOT EXISTS (SELECT 1 FROM (SELECT is_primary FROM admins WHERE is_primary = 1) AS stips_primary);

-- Proware Staff accounts (separate from administrators and students)
CREATE TABLE IF NOT EXISTS staff (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    staff_id VARCHAR(40) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    account_status ENUM('active', 'disabled') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Rate limiting for Proware Staff logins
CREATE TABLE IF NOT EXISTS staff_login_attempts (
    ip_hash CHAR(64) NOT NULL PRIMARY KEY,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    first_attempt DATETIME NOT NULL,
    locked_until DATETIME NULL
) ENGINE=InnoDB;
