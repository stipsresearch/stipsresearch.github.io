# STIPS — STI Proware Stock Checker

STIPS is a PHP + MySQL web application for checking STI Proware merchandise stock.
It includes separate sign-in portals for **Students**, **Proware Staff**, and **Administrators**.

## Requirements

- PHP 8.1 or newer (with `pdo_mysql`)
- MySQL 5.7+ or MariaDB
- Apache/Nginx with PHP, or PHP's built-in server for local testing

## Setup

1. **Create the database** and import `database.sql`.
   This creates the `accounts`, `admins`, `staff`, and login-attempt tables without any sample accounts.

2. **Configure the app.**
   Copy `config.example.php` to `config.php`, then fill in:

   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` — your MySQL connection details
   - `ADMIN_SETUP_KEY` — a long random secret (at least 12 characters; 32+ recommended)

   `config.php` is ignored by Git and must never be committed or shared.

3. **Serve the project folder** through PHP, then open `index.php`.

4. **Create the first administrator.**
   Open `setup_admin.php` once, enter the setup key and an admin username/password (12+ characters).
   After the first admin exists, this page can no longer create accounts.

5. **Create other accounts.**
   Sign in at `admin.php` to create and manage student and Proware Staff accounts.

## Account roles

| Role | Sign-in page | Can do |
|---|---|---|
| Student | `index.php` (Student tab) | Browse stock, prices, sizes, and availability |
| Proware Staff | `index.php` (Proware Staff tab) | Manage merchandise stock and details |
| Administrator | `admin.php` | Create/enable/disable student and staff accounts |

## Security notes

- Passwords are stored as hashes via `password_hash()` and verified with `password_verify()`.
- Sign-in and account-management forms are protected by a session-bound CSRF token.
- Sessions are regenerated on login/logout and expire after 30 minutes of inactivity.
- Login attempts are rate-limited using the `ADMIN_SETUP_KEY` secret.
- Never commit `config.php`, database credentials, or the setup key.

## Project structure

| File | Purpose |
|---|---|
| `index.php` | Student/staff login and main application page |
| `app.js`, `stips-client.js` | Frontend logic and frontend-to-PHP requests |
| `styles.css` | Application styling |
| `auth.php` | Student session, login, and logout API |
| `staff-auth.php` | Staff session, login, and logout API |
| `admin.php` | Administrator login and account management |
| `setup_admin.php` | One-time first-administrator setup |
| `session.php` | Session configuration and CSRF helpers |
| `config.example.php` | Configuration template |
| `database.sql` | Database schema |
