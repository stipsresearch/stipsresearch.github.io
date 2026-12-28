<?php
require_once __DIR__ . '/session.php';

$csrfToken = stips_csrf_token();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="stips-csrf" content="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">
    <title>STIPS - STI Proware Stock Checker</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>

    <!-- Login View -->
    <div id="login-view" class="page-view active login-view">
        <div class="login-card grid grid-2">
            <!-- Left Welcome Banner -->
            <div class="login-banner">
                <div class="login-banner-text">
                    <div class="stips-wordmark">STIPS</div>
                    <p class="stips-tagline">Check Merchandise Stock</p>
                    <p>Check uniform availability, size stocks, and get personalized size recommendations before visiting the STI Ortigas-Cainta Proware Shop.</p>
                </div>
                <div class="login-banner-footer">
                    &copy; 2026 STIPS &bull; STI Ortigas-Cainta Proware
                </div>
            </div>

            <!-- Right Login Form -->
            <div class="login-form-side">
                <div class="login-header">
                    <h3>Welcome Back</h3>
                    <p>Select your account role and sign in to continue.</p>
                </div>

                <!-- Role Switcher (Student vs Staff) -->
                <div class="role-tabs" role="tablist">
                    <button type="button" class="role-tab active" id="role-btn-student" onclick="selectLoginRole('student')">Student</button>
                    <button type="button" class="role-tab" id="role-btn-staff" onclick="selectLoginRole('staff')">Proware Staff</button>
                </div>

                <form id="login-form" onsubmit="event.preventDefault(); handleLogin();">
                    <div class="form-group">
                        <label for="student-username" id="login-id-label">Student ID / Email</label>
                        <input type="text" id="student-username" class="input-control" placeholder="Enter your Student ID or email" autocomplete="username" required>
                    </div>
                    <div class="form-group">
                        <label for="student-password">Portal Password</label>
                        <input type="password" id="student-password" class="input-control" placeholder="Enter your password" autocomplete="current-password" required>
                    </div>

                    <div class="login-options">
                        <label class="checkbox-container">
                            <input type="checkbox" id="remember-me" checked> Remember me
                        </label>
                        <a href="#" class="forgot-pass" onclick="showNotification('Password reset instructions sent to your STI email.', 'info'); return false;">Forgot password?</a>
                    </div>

                    <div class="login-actions">
                        <button type="submit" id="login-submit-btn" class="btn btn-primary w-full" style="height: 48px;">
                            Sign In
                        </button>

                        <div class="divider">OR SIGN IN WITH</div>

                        <button type="button" class="btn microsoft-btn w-full" style="height: 48px;" onclick="handleMicrosoftLogin()">
                            <svg width="20" height="20" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M0 0H11V11H0V0Z" fill="#F25022"/>
                                <path d="M12 0H23V11H12V0Z" fill="#7FBA00"/>
                                <path d="M0 12H11V23H0V12Z" fill="#00A4EF"/>
                                <path d="M12 12H23V23H12V12Z" fill="#FFB900"/>
                            </svg>
                            Sign in with Microsoft
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Main App Portal -->
    <div id="portal-view" class="page-view">

        <!-- Top Header & Navigation -->
        <header>
            <div class="header-top">
                <div class="container flex align-center justify-between gap-2">
                    <!-- STIPS Brand Name -->
                    <div class="portal-title" onclick="switchPage('home')">
                        <span class="stips-badge-mark">STIPS</span>
                        <span class="stips-sub-mark">PROWARE STOCK</span>
                    </div>

                    <!-- Global Search Bar -->
                    <div class="search-bar">
                        <input type="text" id="global-search" placeholder="Search uniforms, neckties, P.E. wear, sizes..." onkeyup="handleGlobalSearch(event)">
                        <svg viewBox="0 0 24 24"><path d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/></svg>
                    </div>

                    <!-- Header Icons: Notifications, Saved Items, User Profile -->
                    <div class="nav-actions">
                        <!-- Notifications Bell -->
                        <div style="position: relative;">
                            <button class="btn-icon" title="Notifications" onclick="toggleDropdown('dropdown-notifications')">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                                <span class="badge-dot" id="noti-dot"></span>
                            </button>
                            <div class="header-dropdown-panel" id="dropdown-notifications">
                                <div class="dropdown-header-row">
                                    <h4>Stock Alerts</h4>
                                    <span style="font-size: 0.75rem; color: var(--sti-blue); cursor: pointer;" onclick="clearNotifications()">Clear all</span>
                                </div>
                                <div class="dropdown-items-list" id="notifications-list"></div>
                            </div>
                        </div>

                        <!-- Saved Items / Watchlist -->
                        <div style="position: relative;">
                            <button class="btn-icon" title="Saved Items" onclick="toggleDropdown('dropdown-saved')">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                <span class="badge-count" id="saved-count">0</span>
                            </button>
                            <div class="header-dropdown-panel" id="dropdown-saved">
                                <div class="dropdown-header-row">
                                    <h4>Saved Items</h4>
                                    <span class="badge badge-gold" id="saved-badge-qty">0 items</span>
                                </div>
                                <div class="dropdown-items-list" id="saved-dropdown-items"></div>
                                <div class="dropdown-footer">
                                    <button class="btn btn-primary w-full" onclick="switchPage('stock'); toggleDropdown();">Check All Stock</button>
                                </div>
                            </div>
                        </div>

                        <!-- User Profile -->
                        <div style="position: relative;">
                            <button class="btn-icon" title="Account Profile" onclick="toggleDropdown('dropdown-profile')">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                            </button>
                            <div class="header-dropdown-panel" id="dropdown-profile" style="width: 280px;">
                                <div class="flex align-center gap-2" style="border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1rem;">
                                    <div class="student-avatar" style="width:48px; height:48px; font-size:1.1rem; border-width:2px;">ST</div>
                                    <div>
                                        <h4 style="font-size: 0.95rem; margin-bottom: 0.1rem;" id="user-display-name">Not signed in</h4>
                                        <p style="font-size: 0.75rem; color: var(--text-secondary);" id="user-display-id">No active account</p>
                                    </div>
                                </div>
                                <div class="flex flex-column gap-2" style="font-size: 0.85rem; font-weight: 500; color: var(--text-secondary);">
                                    <div class="flex justify-between">
                                        <span>Campus:</span>
                                        <span style="font-weight:700; color:var(--text-primary);">STI Ortigas-Cainta</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span>Section / Role:</span>
                                        <span style="font-weight:700; color:var(--text-primary);" id="user-display-section">&mdash;</span>
                                    </div>
                                    <div class="flex justify-between align-center">
                                        <span>Account Type:</span>
                                        <span class="badge badge-blue" id="user-display-role">Student</span>
                                    </div>
                                </div>
                                <div class="dropdown-footer">
                                    <button class="btn btn-dark w-full" style="padding: 0.5rem; font-size: 0.85rem;" onclick="handleLogout()">
                                        Log Out
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Page Navigation Menu -->
            <div class="header-bottom">
                <div class="container flex align-center justify-between">
                    <ul class="nav-menu">
                        <li class="nav-item active" id="nav-home" onclick="switchPage('home')">Home</li>
                        <li class="nav-item" id="nav-stock" onclick="switchPage('stock')">Stock Checker</li>
                        <li class="nav-item" id="nav-size-guide" onclick="switchPage('size-guide')">Size Recommender</li>
                        <li class="nav-item" id="nav-inventory" onclick="switchPage('inventory')">Manage Stock</li>
                        <li class="nav-item" id="nav-help" onclick="switchPage('help')">Help &amp; Info</li>
                    </ul>
                    <span class="tagline-pill">Check Merchandise Stock</span>
                </div>
            </div>
        </header>

        <!-- Main Page Container -->
        <main class="container" style="flex: 1; display: flex; flex-direction: column;">

            <!-- PAGE 1: HOME DASHBOARD -->
            <section id="page-home" class="page-view active">
                <div class="home-layout">
                    <!-- Left Column -->
                    <div style="display: flex; flex-direction: column; gap: 2rem;">
                        <!-- Slideshow Banner -->
                        <div class="promo-slider">
                            <div class="slide active" style="background-image: linear-gradient(rgba(10,57,123,0.85), rgba(10,57,123,0.5)), url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop');">
                                <div class="slide-content">
                                    <span class="badge badge-gold" style="margin-bottom: 1rem;">STI ORTIGAS-CAINTA PROWARE</span>
                                    <h2>STIPS Stock Checker</h2>
                                    <p>Check real-time school wear availability and sizes online before visiting the Proware Shop. Avoid long queues and wasted trips.</p>
                                    <button class="btn btn-secondary" onclick="switchPage('stock')">Check Merchandise Stock</button>
                                </div>
                                <div class="slide-overlay"></div>
                            </div>

                            <div class="slide" style="background-image: linear-gradient(rgba(5,28,62,0.9), rgba(10,57,123,0.5)), url('https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800&auto=format&fit=crop');">
                                <div class="slide-content">
                                    <span class="badge badge-blue" style="background-color:rgba(255,255,255,0.2); color:#FFF; margin-bottom: 1rem;">SMART FIT TOOL</span>
                                    <h2>Find Your Right Size</h2>
                                    <p>Use our height, weight, and body type size recommendation calculator and instantly see if your size is currently in stock.</p>
                                    <button class="btn btn-secondary" onclick="switchPage('size-guide')">Open Size Recommender</button>
                                </div>
                                <div class="slide-overlay"></div>
                            </div>

                            <div class="slide" style="background-image: linear-gradient(rgba(17,24,39,0.85), rgba(10,57,123,0.55)), url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop');">
                                <div class="slide-content">
                                    <span class="badge badge-gold" style="margin-bottom: 1rem;">INVENTORY TRACKING</span>
                                    <h2>Updated Proware Stocks</h2>
                                    <p>Track uniforms, neckties, pants, STI shirts, P.E. shirts, and P.E. pants by gender and size. Walk-in counter inquiries only.</p>
                                    <button class="btn btn-secondary" onclick="switchPage('help')">View Store Guidelines</button>
                                </div>
                                <div class="slide-overlay"></div>
                            </div>

                            <div class="slider-dots">
                                <div class="slider-dot active" onclick="setSlide(0)"></div>
                                <div class="slider-dot" onclick="setSlide(1)"></div>
                                <div class="slider-dot" onclick="setSlide(2)"></div>
                            </div>
                        </div>

                        <!-- Featured Proware Stock -->
                        <div>
                            <div class="section-header">
                                <h3>Featured Proware Stock</h3>
                                <a href="#" style="font-weight: 600; color: var(--sti-blue);" onclick="switchPage('stock'); return false;">View All Items &rarr;</a>
                            </div>
                            <div class="featured-grid" id="home-featured-grid"></div>
                        </div>
                    </div>

                    <!-- Right Side Panel -->
                    <div class="side-panel">
                        <!-- Live Inventory Status Summary -->
                        <div class="card payment-status-card">
                            <div class="status-indicator">
                                <div class="indicator-dot" style="background-color: var(--success); color: var(--success);"></div>
                                <span>PROWARE STOCK LIVE</span>
                            </div>
                            <h4 style="font-size: 0.9rem; opacity: 0.85; margin-bottom: 0.25rem;">TOTAL STOCK ON HAND</h4>
                            <h2 style="font-size: 2.2rem; font-weight: 800; color: var(--sti-yellow);" id="home-total-stock">0 pcs</h2>

                            <div class="payment-due-info">
                                <div class="flex justify-between" style="margin-bottom: 0.4rem;">
                                    <span>In Stock Items:</span>
                                    <strong style="color:#FFF;" id="home-instock-count">0</strong>
                                </div>
                                <div class="flex justify-between" style="margin-bottom: 0.4rem;">
                                    <span>Low Stock Alerts:</span>
                                    <strong style="color:var(--sti-yellow);" id="home-lowstock-count">0</strong>
                                </div>
                                <div class="flex justify-between" style="margin-bottom: 0.5rem;">
                                    <span>Out of Stock Variants:</span>
                                    <strong style="color:#FCA5A5;" id="home-outstock-count">0</strong>
                                </div>
                                <button class="btn btn-secondary w-full" style="margin-top: 0.75rem;" onclick="switchPage('size-guide')">Get Size Recommendation</button>
                            </div>
                        </div>

                        <!-- Proware Restock & Schedule Calendar -->
                        <div class="card calendar-widget">
                            <div class="calendar-header">
                                <span id="mini-calendar-month">September 2026</span>
                                <div class="flex gap-2">
                                    <button class="btn-icon" style="width:28px; height:28px;" onclick="changeCalendarMonth(-1)" aria-label="Previous month">&lsaquo;</button>
                                    <button class="btn-icon" style="width:28px; height:28px;" onclick="changeCalendarMonth(1)" aria-label="Next month">&rsaquo;</button>
                                </div>
                            </div>
                            <div class="calendar-grid" id="mini-calendar-grid"></div>
                            <div style="margin-top: 1rem; font-size: 0.75rem; border-top: 1px solid var(--border-color); padding-top: 0.75rem;">
                                <div class="flex align-center gap-2" style="margin-bottom: 0.25rem;">
                                    <span class="calendar-day active-deadline" style="width:14px; height:14px; border-radius:50%; font-size:0; aspect-ratio:1;"></span>
                                    <span>Scheduled Inventory / Restock Day</span>
                                </div>
                                <div class="flex align-center gap-2">
                                    <span class="calendar-day active-payment" style="width:14px; height:14px; border-radius:50%; font-size:0; aspect-ratio:1;"></span>
                                    <span>New Uniform Batch Arrival</span>
                                </div>
                            </div>
                        </div>

                        <!-- Proware Announcements -->
                        <div class="card announcements-widget">
                            <h4 class="filter-title" style="margin-bottom: 1rem;">Proware Announcements</h4>
                            <div class="announcement-list">
                                <div class="announcement-item">
                                    <div class="announcement-meta">
                                        <span class="badge badge-gold" style="font-size:0.6rem; padding: 2px 6px;">Restock</span>
                                        <span>STI Ortigas-Cainta</span>
                                    </div>
                                    <div class="announcement-title">Check Stock Before Visiting</div>
                                    <p class="announcement-desc">All uniform sizes are updated by Proware personnel. Verify availability online before lining up at the store.</p>
                                </div>
                                <div class="announcement-item">
                                    <div class="announcement-meta">
                                        <span class="badge badge-blue" style="font-size:0.6rem; padding: 2px 6px;">Store Info</span>
                                        <span>Mon - Fri</span>
                                    </div>
                                    <div class="announcement-title">Walk-In Store Hours</div>
                                    <p class="announcement-desc">Proware counter is open 8:00 AM - 5:00 PM. Online payments and online reservations are not offered.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- PAGE 2: STOCK CHECKER -->
            <section id="page-stock" class="page-view">
                <div class="shop-layout">
                    <!-- Filters Sidebar -->
                    <aside class="shop-sidebar card">
                        <!-- Item Category Filter -->
                        <div class="filter-section">
                            <h4 class="filter-title">Item Type</h4>
                            <div class="category-list">
                                <div class="category-btn active" onclick="filterByCategory('all', this)">
                                    <span>All Proware Items</span>
                                    <span class="badge badge-blue" id="cat-cnt-all">0</span>
                                </div>
                                <div class="category-btn" onclick="filterByCategory('uniforms', this)">
                                    <span>Uniforms</span>
                                    <span class="badge badge-blue" id="cat-cnt-uniforms">0</span>
                                </div>
                                <div class="category-btn" onclick="filterByCategory('neckties', this)">
                                    <span>Neckties</span>
                                    <span class="badge badge-blue" id="cat-cnt-neckties">0</span>
                                </div>
                                <div class="category-btn" onclick="filterByCategory('pants', this)">
                                    <span>Pants / Slacks</span>
                                    <span class="badge badge-blue" id="cat-cnt-pants">0</span>
                                </div>
                                <div class="category-btn" onclick="filterByCategory('shirts', this)">
                                    <span>STI Shirts</span>
                                    <span class="badge badge-blue" id="cat-cnt-shirts">0</span>
                                </div>
                                <div class="category-btn" onclick="filterByCategory('pe-shirts', this)">
                                    <span>P.E. Shirts</span>
                                    <span class="badge badge-blue" id="cat-cnt-pe-shirts">0</span>
                                </div>
                                <div class="category-btn" onclick="filterByCategory('pe-pants', this)">
                                    <span>P.E. Pants</span>
                                    <span class="badge badge-blue" id="cat-cnt-pe-pants">0</span>
                                </div>
                            </div>
                        </div>

                        <!-- Gender Filter -->
                        <div class="filter-section">
                            <h4 class="filter-title">Gender</h4>
                            <div class="gender-selector-grid">
                                <button class="size-btn gender-btn active" onclick="filterByGender('all', this)">All</button>
                                <button class="size-btn gender-btn" onclick="filterByGender('Male', this)">Male</button>
                                <button class="size-btn gender-btn" onclick="filterByGender('Female', this)">Female</button>
                                <button class="size-btn gender-btn" onclick="filterByGender('Unisex', this)">Unisex</button>
                            </div>
                        </div>

                        <!-- Size Filter -->
                        <div class="filter-section">
                            <h4 class="filter-title">Check Size Availability</h4>
                            <div class="size-selector-grid">
                                <button class="size-btn size-filter-btn active" onclick="filterBySize('all', this)">All</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('XS', this)">XS</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('S', this)">S</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('M', this)">M</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('L', this)">L</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('XL', this)">XL</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('2XL', this)">2XL</button>
                                <button class="size-btn size-filter-btn" onclick="filterBySize('One Size', this)">1SZ</button>
                            </div>
                        </div>

                        <!-- Stock Status Filter -->
                        <div class="filter-section">
                            <h4 class="filter-title">Availability Status</h4>
                            <select id="stock-status-filter" class="input-control" onchange="filterByStatus(this.value)">
                                <option value="all">All Statuses</option>
                                <option value="in-stock">In Stock Only</option>
                                <option value="low-stock">Low Stock Only</option>
                                <option value="out-of-stock">Out of Stock Only</option>
                            </select>
                        </div>

                        <button class="btn btn-outline w-full" style="margin-top: 1rem;" onclick="resetFilters()">Reset Filters</button>
                    </aside>

                    <!-- Stock Items Grid -->
                    <div>
                        <div class="section-header">
                            <h3>Proware Stock Availability</h3>
                            <span style="font-weight: 500; font-size: 0.9rem; color: var(--text-secondary);" id="stock-results-count">Showing 0 items</span>
                        </div>
                        <div class="featured-grid" id="stock-products-grid" style="grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));"></div>
                    </div>
                </div>
            </section>

            <!-- PAGE 3: SIZE RECOMMENDER & SIZE GUIDE -->
            <section id="page-size-guide" class="page-view" style="padding: 2rem 0;">
                <div class="section-header">
                    <h3>STI Proware Size Recommender</h3>
                    <span class="badge badge-blue">STI Ortigas-Cainta Fit Guide</span>
                </div>

                <div class="size-rec-layout">
                    <!-- Calculator Form -->
                    <div class="card">
                        <h4 class="filter-title" style="margin-bottom: 0.5rem;">Enter Your Measurements</h4>
                        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1.5rem;">
                            Get your recommended uniform or P.E. size and immediately check whether it is currently in stock.
                        </p>

                        <form id="size-rec-form" onsubmit="event.preventDefault(); calculateSizeRecommendation();">
                            <div class="grid grid-2 gap-2" style="margin-bottom: 1rem;">
                                <div class="form-group" style="margin-bottom: 0;">
                                    <label for="rec-height">Height (cm)</label>
                                    <input type="number" id="rec-height" class="input-control" min="130" max="210" value="168" required>
                                    <small style="color: var(--text-muted); font-size: 0.75rem;" id="rec-height-ft">Approx. 5'6"</small>
                                </div>
                                <div class="form-group" style="margin-bottom: 0;">
                                    <label for="rec-weight">Weight (kg)</label>
                                    <input type="number" id="rec-weight" class="input-control" min="35" max="150" value="62" required>
                                    <small style="color: var(--text-muted); font-size: 0.75rem;">Used for chest/waist fit</small>
                                </div>
                            </div>

                            <div class="grid grid-2 gap-2" style="margin-bottom: 1rem;">
                                <div class="form-group" style="margin-bottom: 0;">
                                    <label for="rec-gender">Gender Fit</label>
                                    <select id="rec-gender" class="input-control">
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Unisex">Unisex (Shirts / P.E.)</option>
                                    </select>
                                </div>
                                <div class="form-group" style="margin-bottom: 0;">
                                    <label for="rec-fit">Fit Preference</label>
                                    <select id="rec-fit" class="input-control">
                                        <option value="regular">Regular Fit (Standard)</option>
                                        <option value="loose">Loose / Relaxed Fit</option>
                                    </select>
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="rec-item">School Wear Item</label>
                                <select id="rec-item" class="input-control">
                                    <option value="uniforms">Academic Polo / Blouse Uniform</option>
                                    <option value="pants">Academic Slacks / Skirt</option>
                                    <option value="shirts">STI Washday Shirt</option>
                                    <option value="pe-shirts">P.E. Dry-Fit Shirt</option>
                                    <option value="pe-pants">P.E. Jogger Pants</option>
                                </select>
                            </div>

                            <button type="submit" class="btn btn-primary w-full" style="height: 46px;">
                                Calculate Recommended Size &amp; Check Stock
                            </button>
                        </form>
                    </div>

                    <!-- Recommendation Output + Live Stock Match -->
                    <div class="card size-result-card" id="size-rec-result">
                        <!-- Populated by JS -->
                    </div>
                </div>

                <!-- Full Size Reference Chart -->
                <div class="card" style="margin-top: 2rem;">
                    <div class="section-header" style="margin-bottom: 1rem;">
                        <h3 style="font-size: 1.25rem;">Standard STI Proware Size Chart</h3>
                    </div>
                    <div class="table-responsive">
                        <table class="payments-table">
                            <thead>
                                <tr>
                                    <th>Size</th>
                                    <th>Height Range</th>
                                    <th>Weight Range</th>
                                    <th>Chest (Tops)</th>
                                    <th>Waist (Pants/Skirt)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><strong>XS</strong></td>
                                    <td>148 - 157 cm (4'10" - 5'2")</td>
                                    <td>40 - 49 kg</td>
                                    <td>34 - 36 in</td>
                                    <td>26 - 28 in</td>
                                </tr>
                                <tr>
                                    <td><strong>S</strong></td>
                                    <td>158 - 165 cm (5'2" - 5'5")</td>
                                    <td>50 - 58 kg</td>
                                    <td>36 - 38 in</td>
                                    <td>28 - 30 in</td>
                                </tr>
                                <tr>
                                    <td><strong>M</strong></td>
                                    <td>165 - 173 cm (5'5" - 5'8")</td>
                                    <td>59 - 68 kg</td>
                                    <td>38 - 40 in</td>
                                    <td>30 - 32 in</td>
                                </tr>
                                <tr>
                                    <td><strong>L</strong></td>
                                    <td>173 - 180 cm (5'8" - 5'11")</td>
                                    <td>69 - 80 kg</td>
                                    <td>40 - 42 in</td>
                                    <td>32 - 34 in</td>
                                </tr>
                                <tr>
                                    <td><strong>XL</strong></td>
                                    <td>180 - 186 cm (5'11" - 6'1")</td>
                                    <td>81 - 92 kg</td>
                                    <td>42 - 44 in</td>
                                    <td>34 - 36 in</td>
                                </tr>
                                <tr>
                                    <td><strong>2XL</strong></td>
                                    <td>186+ cm (6'1"+)</td>
                                    <td>93+ kg</td>
                                    <td>44 - 47 in</td>
                                    <td>36 - 39 in</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <!-- PAGE 4: MANAGE STOCK (STAFF INVENTORY) -->
            <section id="page-inventory" class="page-view" style="padding: 2rem 0;">
                <div class="section-header wrap gap-2">
                    <h3>Proware Stock Management</h3>
                    <div class="flex gap-2 wrap">
                        <select id="report-period-select" class="input-control" style="width: auto; padding: 0.45rem 0.75rem;" onchange="renderInventoryManager()">
                            <option value="Daily">Daily Stock Report</option>
                            <option value="Weekly">Weekly Stock Report</option>
                            <option value="Monthly">Monthly Stock Report</option>
                        </select>
                        <button class="btn btn-secondary" style="padding: 0.5rem 1rem;" onclick="printStockReport()">Print / Save Report</button>
                    </div>
                </div>

                <!-- Staff Reminder Banner -->
                <div class="card staff-reminder-banner" id="staff-reminder-box" style="margin-bottom: 1.5rem;">
                    <!-- Populated dynamically by JS -->
                </div>

                <!-- Summary Metrics -->
                <div class="grid grid-4 gap-2 inventory-kpi-grid" style="margin-bottom: 1.5rem;" id="inventory-kpi-grid"></div>

                <!-- Editable Stock Table -->
                <div class="card">
                    <div class="flex justify-between align-center wrap gap-2" style="margin-bottom: 1rem;">
                        <div>
                            <h4 class="filter-title" style="margin-bottom: 0.25rem;">Update Size Quantities</h4>
                            <p style="font-size: 0.85rem; color: var(--text-secondary);">Changes save automatically and update the Student Stock Checker in real time.</p>
                        </div>
                        <button class="btn btn-outline" style="padding: 0.45rem 0.9rem; font-size: 0.85rem;" onclick="resetAllStockDefaults()">Reset Demo Stock</button>
                    </div>

                    <div id="inventory-manager-list" class="inventory-manager-list"></div>
                </div>
            </section>

            <!-- PAGE 5: HELP & ABOUT STIPS -->
            <section id="page-help" class="page-view help-view">
                <div class="help-hero-banner">
                    <h2>STIPS Help &amp; Guidelines</h2>
                    <p style="max-width: 600px; margin-bottom: 1.5rem; color: rgba(255,255,255,0.85);">
                        STI Ortigas-Cainta Proware Stock Checker &amp; Size Recommendation Guide
                    </p>
                    <div class="help-search">
                        <input type="text" id="faq-search-input" placeholder="Search FAQs about uniform stock, sizes, or store hours..." onkeyup="handleFAQSearch(this.value)">
                        <svg viewBox="0 0 24 24"><path d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/></svg>
                    </div>
                </div>

                <div class="faq-container">
                    <div class="section-header justify-center" style="margin-bottom: 2rem;">
                        <h3>Frequently Asked Questions</h3>
                    </div>
                    <div id="faq-accordion-list"></div>
                </div>
            </section>
        </main>

        <!-- Compact Footer -->
        <footer>
            <div class="container" style="padding-top: 1.25rem; padding-bottom: 1.25rem;">
                <div class="flex align-center justify-between wrap" style="gap: 1rem;">
                    <div class="flex gap-4 wrap" style="font-size:0.85rem;">
                        <a href="#" onclick="switchPage('home'); return false;">Home</a>
                        <a href="#" onclick="switchPage('stock'); return false;">Stock Checker</a>
                        <a href="#" onclick="switchPage('size-guide'); return false;">Size Recommender</a>
                        <a href="#" id="footer-inventory-link" onclick="switchPage('inventory'); return false;">Manage Stock</a>
                        <a href="#" onclick="switchPage('help'); return false;">Help</a>
                    </div>
                    <span style="font-size:0.78rem; color:rgba(255,255,255,0.5);">
                        &copy; 2026 STIPS &bull; STI Ortigas-Cainta Proware Stock Checker
                    </span>
                </div>
            </div>
        </footer>
    </div>

    <!-- PRODUCT STOCK & SIZE DETAILS MODAL -->
    <div class="modal-overlay" id="product-details-modal" onclick="handleModalBackdropClick(event, 'product-details-modal')">
        <div class="modal-content">
            <button class="close-modal-btn" onclick="closeProductModal()" aria-label="Close modal">&times;</button>
            <div class="product-popup-layout">
                <!-- Left Image Preview -->
                <div class="popup-img-side" id="popup-product-img"></div>

                <!-- Right Product Stock Details -->
                <div class="popup-info-side">
                    <div class="flex gap-2 align-center" style="margin-bottom: 0.35rem;">
                        <span class="product-cat" id="popup-product-cat" style="margin-bottom:0;">UNIFORMS</span>
                        <span class="badge badge-blue" id="popup-product-gender" style="font-size:0.65rem;">Male</span>
                    </div>
                    <h2 class="popup-name" id="popup-product-name">STI Academic Polo Uniform</h2>

                    <div class="flex align-center gap-2" style="margin-bottom:1rem;">
                        <span class="badge badge-success" id="popup-product-stock">IN STOCK</span>
                        <span style="font-size: 0.85rem; color: var(--text-secondary);" id="popup-product-stock-desc">Available for walk-in pickup</span>
                    </div>

                    <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.25rem; line-height:1.5;" id="popup-product-desc"></p>

                    <!-- Size Selection & Exact Quantity -->
                    <div style="margin-bottom:1rem;">
                        <div class="flex justify-between" style="font-weight:700; font-size:0.9rem; margin-bottom:0.5rem;">
                            <span>Check Stock by Size:</span>
                            <span id="popup-selected-size-stock" style="color:var(--sti-blue);">M &bull; 18 pcs</span>
                        </div>
                        <div class="flex gap-2 wrap" id="popup-size-options"></div>
                    </div>

                    <!-- Height to Size Reference Table -->
                    <div class="size-guide-box">
                        <div class="size-guide-title">Quick Size Recommendation Reference</div>
                        <table class="size-guide-table">
                            <thead>
                                <tr>
                                    <th>Height Range</th>
                                    <th>Body Type</th>
                                    <th>Suggested Size</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>5'0" - 5'4" (152 - 163 cm)</td>
                                    <td>Slim to Regular</td>
                                    <td><strong>XS / S</strong></td>
                                </tr>
                                <tr>
                                    <td>5'5" - 5'8" (165 - 173 cm)</td>
                                    <td>Regular</td>
                                    <td><strong>M</strong></td>
                                </tr>
                                <tr>
                                    <td>5'9"+ (175 cm and above)</td>
                                    <td>Athletic to Broad</td>
                                    <td><strong>L / XL / 2XL</strong></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Non-transactional Actions: Save to Watchlist or Open Size Recommender -->
                    <div class="flex gap-2 align-center" style="margin-top:auto;">
                        <button class="btn btn-primary" style="flex:1; height: 46px;" onclick="closeProductModal(); switchPage('size-guide');">
                            Find My Exact Size
                        </button>
                        <button class="btn btn-outline btn-icon" id="popup-saved-heart" title="Save item" onclick="togglePopupSavedItem()" style="width:46px; height:46px; border-radius:var(--radius-md);">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Floating Toast Notifications -->
    <div class="toast-container" id="toast-holder"></div>

    <script src="stips-client.js?v=4"></script>
    <script src="app.js?v=4"></script>
</body>
</html>
