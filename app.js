// STIPS (STI Proware Stock) - Stock Checker & Size Recommendation App

// Default Proware inventory items for STI Ortigas-Cainta
// Put your .png image files in the same folder as index.html using the filenames below
const DEFAULT_PRODUCTS = [
    {
        id: "prod-polo-male",
        name: "STI Academic Polo Uniform (Male)",
        category: "uniforms",
        gender: "Male",
        desc: "Official STI male button-up polo uniform with breathable cotton-blend fabric and embroidered collar accent.",
        sizes: { XS: 8, S: 22, M: 16, L: 12, XL: 4, "2XL": 2 },
        image: "school-top-uniform.png"
    },
    {
        id: "prod-blouse-female",
        name: "STI Academic Blouse Uniform (Female)",
        category: "uniforms",
        gender: "Female",
        desc: "Official STI female academic blouse uniform tailored for daily campus wear with yellow trim collar.",
        sizes: { XS: 10, S: 19, M: 14, L: 3, XL: 0, "2XL": 2 },
        image: "school-blouse-uniform.png"
    },
    {
        id: "prod-necktie",
        name: "STI Official Necktie",
        category: "neckties",
        gender: "Unisex",
        desc: "Official navy blue and gold striped STI academic necktie worn with the daily college uniform.",
        sizes: { "One Size": 28 },
        image: "school-necktie.png"
    },
    {
        id: "prod-pants-male",
        name: "STI Academic Slacks / Pants (Male)",
        category: "pants",
        gender: "Male",
        desc: "Official dark charcoal-navy tailored academic slacks for male students.",
        sizes: { XS: 4, S: 14, M: 9, L: 3, XL: 0, "2XL": 5 },
        image: "school-pants-male.png"
    },
    {
        id: "prod-pants-female",
        name: "STI Academic Slacks / Skirt (Female)",
        category: "pants",
        gender: "Female",
        desc: "Official dark navy academic slacks and pleated skirt option for female students.",
        sizes: { XS: 6, S: 15, M: 11, L: 2, XL: 4, "2XL": 2 },
        image: "school-pants-female.png"
    },
    {
        id: "prod-sti-shirt",
        name: "STI Official Washday Shirt",
        category: "shirts",
        gender: "Unisex",
        desc: "Official STI blue cotton washday t-shirt with yellow front crest print.",
        sizes: { XS: 12, S: 25, M: 20, L: 14, XL: 7, "2XL": 3 },
        image: "school-shirt.png"
    },
    {
        id: "prod-pe-shirt",
        name: "STI P.E. Dry-Fit Shirt",
        category: "pe-shirts",
        gender: "Unisex",
        desc: "Official physical education athletic jersey shirt in STI gold with navy side accents.",
        sizes: { XS: 5, S: 18, M: 3, L: 0, XL: 7, "2XL": 2 },
        image: "schoolpe.png"
    },
    {
        id: "prod-pe-pants",
        name: "STI P.E. Jogger Pants",
        category: "pe-pants",
        gender: "Unisex",
        desc: "Official navy blue P.E. drawstring jogger pants with bright yellow side stripes.",
        sizes: { XS: 4, S: 12, M: 15, L: 5, XL: 0, "2XL": 0 },
        image: "schoolpe-pants.png"
    }
];

// Frequently asked questions for STI Ortigas-Cainta Proware
const FAQS_DB = [
    {
        q: "Does STIPS support online payments or online ordering?",
        a: "No. STIPS is strictly a stock checker and size recommendation system for STI Ortigas-Cainta Proware. All purchases are handled directly at the campus Proware counter."
    },
    {
        q: "How do I know if my size is available before going to the Proware Shop?",
        a: "Go to the Stock Checker tab and filter by item type, gender, and your size (or use the Size Recommender tab to find your size first). Each size pill shows the exact remaining count."
    },
    {
        q: "How does the Size Recommender work?",
        a: "Enter your height (cm), weight (kg), gender fit, and fit preference. The system calculates your suggested size (XS to 2XL) and immediately checks whether that size is in stock."
    },
    {
        q: "How do Proware staff update stock counts?",
        a: "Sign in with a Proware Staff account, then open the Manage Stock tab to adjust size quantities and print stock reports."
    },
    {
        q: "When is the STI Ortigas-Cainta Proware Shop open?",
        a: "The Proware counter operates Monday to Friday from 8:00 AM to 5:00 PM. Please verify stock availability in STIPS before lining up."
    }
];

const LOW_STOCK_THRESHOLD = 5;
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Main app state
let PRODUCTS_DB = cloneProducts(DEFAULT_PRODUCTS);

let AppState = {
    currentUser: {
        role: "student", // "student" or "staff"
        name: "",
        id: "",
        email: "",
        section: ""
    },
    loginRole: "student",
    savedItems: [],
    currentView: "home",
    selectedFilters: {
        category: "all",
        gender: "all",
        size: "all",
        status: "all",
        query: ""
    },
    calendarDate: {
        year: 2026,
        month: 8 // September (0-based index)
    },
    popupProductId: null,
    popupSelectedSize: null,
    notifications: createDefaultNotifications()
};

// Clone default products cleanly
function cloneProducts(list) {
    return list.map(item => ({
        ...item,
        sizes: { ...item.sizes }
    }));
}

function createDefaultNotifications() {
    return [
        { id: "not-1", date: "Today", text: "Welcome to STIPS! Check Proware stock & size recommendations before visiting." }
    ];
}

// Initialize app on page load
document.addEventListener("DOMContentLoaded", () => {
    loadSavedData();
    syncUserProfileUI();
    syncRoleNavigation();
    renderAllViews();
    calculateSizeRecommendation();
    startSlideLoop();

    // Update height in feet/inches hint live
    const heightInput = document.getElementById("rec-height");
    if (heightInput) {
        heightInput.addEventListener("input", updateHeightFeetPreview);
        updateHeightFeetPreview();
    }

    // Close modal when pressing Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeProductModal();
        }
    });

    // Restore a database-backed student or staff session when the page reloads.
    restoreSession();
});

function getUserStorageKey(baseKey) {
    const user = AppState.currentUser;
    const userId = user && user.id;
    if (!userId) return null;
    // Staff data uses its own namespace so a staff ID can never collide with a student ID.
    return user.role === "staff" ? `${baseKey}:staff:${userId}` : `${baseKey}:${userId}`;
}

// Saved items and notifications belong to one signed-in student on this browser.
function loadUserScopedData() {
    AppState.savedItems = [];
    AppState.notifications = createDefaultNotifications();

    const savedKey = getUserStorageKey("stips_saved_items");
    const notificationsKey = getUserStorageKey("stips_notifications");
    if (!savedKey || !notificationsKey) return;

    try {
        const savedList = localStorage.getItem(savedKey);
        if (savedList) {
            const parsedList = JSON.parse(savedList);
            if (Array.isArray(parsedList)) {
                AppState.savedItems = parsedList;
            }
        }

        const savedNotis = localStorage.getItem(notificationsKey);
        if (savedNotis) {
            const parsedNotis = JSON.parse(savedNotis);
            if (Array.isArray(parsedNotis)) {
                AppState.notifications = parsedNotis;
            }
        }
    } catch (err) {
        console.warn("Could not load account data:", err);
    }
}

function saveUserScopedData(baseKey, value) {
    const storageKey = getUserStorageKey(baseKey);
    if (!storageKey) return;

    try {
        localStorage.setItem(storageKey, JSON.stringify(value));
    } catch (err) {
        console.warn("Could not save account data:", err);
    }
}

// Load saved stock and student-scoped data.
function loadSavedData() {
    try {
        const savedStock = localStorage.getItem("stips_inventory_sizes");
        if (savedStock) {
            const parsed = JSON.parse(savedStock);
            PRODUCTS_DB.forEach(prod => {
                if (parsed[prod.id]) {
                    prod.sizes = { ...parsed[prod.id] };
                }
            });
        }
    } catch (err) {
        console.warn("Could not load saved stock:", err);
    }

    loadUserScopedData();
}

function saveInventoryToStorage() {
    const sizeMap = {};
    PRODUCTS_DB.forEach(prod => {
        sizeMap[prod.id] = prod.sizes;
    });
    localStorage.setItem("stips_inventory_sizes", JSON.stringify(sizeMap));
}

// Re-render all visible sections
function renderAllViews() {
    renderHomeSummary();
    renderHomeFeaturedProducts();
    renderStockProducts();
    renderInventoryManager();
    updateSavedUI();
    renderNotifications();
    updateMiniCalendar();
    renderFAQs();
}

// Compute stock totals and status for a product (or a specific size)
function getProductTotalStock(product) {
    return Object.values(product.sizes).reduce((sum, qty) => sum + Number(qty || 0), 0);
}

function getStockStatusInfo(qty) {
    if (qty <= 0) {
        return { key: "out-of-stock", label: "Out of Stock", badgeClass: "badge-danger", pillClass: "out" };
    }
    if (qty <= LOW_STOCK_THRESHOLD) {
        return { key: "low-stock", label: "Low Stock", badgeClass: "badge-warning", pillClass: "low" };
    }
    return { key: "in-stock", label: "In Stock", badgeClass: "badge-success", pillClass: "in" };
}

function getProductDisplayStatus(product, sizeFilter = "all") {
    if (sizeFilter !== "all") {
        const qty = product.sizes[sizeFilter] || 0;
        return { qty, ...getStockStatusInfo(qty) };
    }

    const totalQty = getProductTotalStock(product);
    if (totalQty === 0) {
        return { qty: 0, ...getStockStatusInfo(0) };
    }

    // If any size is low or out, reflect overall availability clearly
    const values = Object.values(product.sizes);
    const hasLow = values.some(q => q > 0 && q <= LOW_STOCK_THRESHOLD);
    const allInStock = values.every(q => q > LOW_STOCK_THRESHOLD);

    if (allInStock) {
        return { qty: totalQty, key: "in-stock", label: "In Stock", badgeClass: "badge-success", pillClass: "in" };
    }
    if (hasLow || totalQty <= 15) {
        return { qty: totalQty, key: "low-stock", label: "Limited Sizes", badgeClass: "badge-warning", pillClass: "low" };
    }
    return { qty: totalQty, key: "in-stock", label: "In Stock", badgeClass: "badge-success", pillClass: "in" };
}

// Render product image (stays blank if the .png file is not added yet)
function getProductImageMarkup(product) {
    if (!product.image) return "";
    return `<img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'">`;
}

// Page router
function switchPage(pageId) {
    if (pageId === "login") {
        // A signed-in student cannot bypass logout by navigating back to the login view.
        if (AppState.currentUser.id) return;
    } else if (!AppState.currentUser.id) {
        showNotification("Please sign in to continue.", "warning");
        pageId = "login";
    } else if (pageId === "inventory" && AppState.currentUser.role !== "staff") {
        // UI guard only.
        showNotification("Proware Staff access is required to manage stock.", "warning");
        return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    document.querySelectorAll(".page-view").forEach(container => {
        container.classList.remove("active");
        if (container.id !== "login-view" && container.id !== "portal-view") {
            container.style.display = "none";
        }
    });

    AppState.currentView = pageId;

    if (pageId === "login") {
        document.getElementById("portal-view").classList.remove("active");
        document.getElementById("login-view").style.display = "flex";
        setTimeout(() => document.getElementById("login-view").classList.add("active"), 40);
        return;
    }

    const targetNav = document.getElementById(`nav-${pageId}`);
    if (targetNav) targetNav.classList.add("active");

    document.getElementById("portal-view").classList.add("active");

    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) {
        targetPage.style.display = "flex";
        setTimeout(() => targetPage.classList.add("active"), 40);
    }

    if (pageId === "size-guide") {
        calculateSizeRecommendation();
    } else if (pageId === "inventory") {
        renderInventoryManager();
    }

    toggleDropdown();
}

// Role selection & student authentication
// The tabs only prepare the form. auth.php verifies student credentials on the server.
function selectLoginRole(role) {
    const selectedRole = role === "staff" ? "staff" : "student";
    AppState.loginRole = selectedRole;

    document.getElementById("role-btn-student").classList.toggle("active", selectedRole === "student");
    document.getElementById("role-btn-staff").classList.toggle("active", selectedRole === "staff");

    const idInput = document.getElementById("student-username");
    const passwordInput = document.getElementById("student-password");
    const idLabel = document.getElementById("login-id-label");

    idLabel.innerText = selectedRole === "staff" ? "Staff ID / Email" : "Student ID / Email";
    idInput.placeholder = selectedRole === "staff"
        ? "Enter your Staff ID or email"
        : "Enter your Student ID or email";
    idInput.value = "";
    passwordInput.value = "";
}

function syncRoleNavigation() {
    // Staff features stay hidden until the server has verified a staff session.
    const canManageStock = AppState.currentUser.role === "staff" && Boolean(AppState.currentUser.id);

    const navInventory = document.getElementById("nav-inventory");
    if (navInventory) navInventory.style.display = canManageStock ? "" : "none";

    const footerInventoryLink = document.getElementById("footer-inventory-link");
    if (footerInventoryLink) footerInventoryLink.style.display = canManageStock ? "" : "none";
}

function setLoginBusy(isBusy) {
    const submitButton = document.getElementById("login-submit-btn");
    if (!submitButton) return;

    if (!submitButton.dataset.defaultLabel) {
        submitButton.dataset.defaultLabel = submitButton.textContent;
    }

    submitButton.disabled = isBusy;
    submitButton.textContent = isBusy ? "Signing In..." : submitButton.dataset.defaultLabel;
}

function enterStudentPortal(account, welcome = false) {
    AppState.currentUser = {
        role: "student",
        name: account.name || "",
        id: account.id || "",
        email: account.email || "",
        section: account.section || ""
    };

    loadUserScopedData();
    syncUserProfileUI();
    syncRoleNavigation();
    renderAllViews();
    calculateSizeRecommendation();

    const loginView = document.getElementById("login-view");
    const portalView = document.getElementById("portal-view");
    loginView.classList.remove("active");
    loginView.style.display = "none";
    portalView.style.display = "";
    switchPage("home");

    if (welcome) {
        showNotification("Signed in successfully.", "success");
    }
}

function enterStaffPortal(staff, welcome = false) {
    AppState.currentUser = {
        role: "staff",
        name: staff.name || "",
        id: staff.id || "",
        email: staff.email || "",
        section: "Proware Staff"
    };

    loadUserScopedData();
    syncUserProfileUI();
    syncRoleNavigation();
    renderAllViews();
    calculateSizeRecommendation();

    const loginView = document.getElementById("login-view");
    const portalView = document.getElementById("portal-view");
    loginView.classList.remove("active");
    loginView.style.display = "none";
    portalView.style.display = "";
    switchPage("home");

    if (welcome) {
        showNotification("Signed in successfully.", "success");
    }
}

function clearAuthenticatedUi() {
    AppState.currentUser = {
        role: "student",
        name: "",
        id: "",
        email: "",
        section: ""
    };
    AppState.popupProductId = null;
    AppState.popupSelectedSize = null;

    closeProductModal();
    loadUserScopedData();
    syncUserProfileUI();
    syncRoleNavigation();
    renderAllViews();
    calculateSizeRecommendation();
}

async function restoreSession() {
    if (!window.StipsClient || !window.StipsClient.authReady) return;

    // Student session first; then staff. The server confirms whichever identity owns this session.
    try {
        const data = await window.StipsClient.getSession();
        if (data && data.ok && data.account) {
            enterStudentPortal(data.account, false);
            return;
        }
    } catch (error) {
        console.warn("Could not restore student session:", error.message);
    }

    try {
        const staffData = await window.StipsClient.getStaffSession();
        if (staffData && staffData.ok && staffData.staff) {
            enterStaffPortal(staffData.staff, false);
        }
    } catch (error) {
        console.warn("Could not restore staff session:", error.message);
    }
}

async function handleLogin() {
    if (!window.StipsClient || !window.StipsClient.authReady) {
        showNotification("The sign-in service is not available right now.", "danger");
        return;
    }

    const isStaffLogin = AppState.loginRole === "staff";
    const identifierInput = document.getElementById("student-username");
    const passwordInput = document.getElementById("student-password");
    const identifier = identifierInput.value.trim();
    const password = passwordInput.value;

    if (!identifier || !password) {
        showNotification(
            isStaffLogin
                ? "Enter your staff ID or email and password."
                : "Enter your student ID or email and password.",
            "warning"
        );
        return;
    }

    setLoginBusy(true);
    const pendingToast = showNotification("Verifying account...", "info");

    try {
        const data = isStaffLogin
            ? await window.StipsClient.staffLogin(identifier, password)
            : await window.StipsClient.login(identifier, password);
        if (pendingToast) pendingToast.remove();

        const loginForm = document.getElementById("login-form");
        if (loginForm) loginForm.reset();

        if (isStaffLogin) {
            if (!data || !data.ok || !data.staff) {
                throw new Error("The server did not return a staff account.");
            }
            enterStaffPortal(data.staff, false);
        } else {
            if (!data || !data.ok || !data.account) {
                throw new Error("The server did not return an account.");
            }
            enterStudentPortal(data.account, false);
        }
        showNotification("Signed in successfully.", "success");
    } catch (error) {
        if (pendingToast) pendingToast.remove();

        // A 403 with an expired-token message means the CSRF token expired. Fetch a new guest token for the next attempt.
        if (error && error.status === 403) {
            try {
                await window.StipsClient.getSession();
            } catch (sessionError) {
                console.warn("Could not refresh the session token:", sessionError.message);
            }
        }

        showNotification(error && error.message ? error.message : "Unable to sign in right now.", "danger");
    } finally {
        setLoginBusy(false);
    }
}

function handleMicrosoftLogin() {
    showNotification("Microsoft sign-in is not available.", "info");
}

async function handleLogout() {
    if (!AppState.currentUser.id) {
        switchPage("login");
        return;
    }

    if (!window.StipsClient || !window.StipsClient.authReady) {
        showNotification("Unable to log out because the sign-in service is unavailable.", "danger");
        return;
    }

    const logoutRequest = AppState.currentUser.role === "staff"
        ? window.StipsClient.staffLogout
        : window.StipsClient.logout;

    try {
        await logoutRequest();
    } catch (error) {
        if (error && error.status === 403) {
            try {
                await window.StipsClient.getSession();
            } catch (sessionError) {
                console.warn("Could not refresh the session token:", sessionError.message);
            }
            showNotification("Your session expired. Please try logging out again.", "warning");
        } else {
            showNotification(error && error.message ? error.message : "Unable to log out. Please try again.", "danger");
        }
        return;
    }

    try {
        // auth.php destroyed the old session, so fetch a fresh guest CSRF token.
        await window.StipsClient.getSession();
    } catch (error) {
        console.warn("Could not refresh the session token after logout:", error.message);
    }

    clearAuthenticatedUi();
    selectLoginRole("student");
    switchPage("login");
    toggleDropdown();
    showNotification("Signed out successfully.", "info");
}

function syncUserProfileUI() {
    const user = AppState.currentUser;
    document.getElementById("user-display-name").innerText = user.name;
    document.getElementById("user-display-id").innerText = user.id;
    document.getElementById("user-display-section").innerText = user.section;

    const roleBadge = document.getElementById("user-display-role");
    roleBadge.innerText = user.role === "staff" ? "Proware Staff" : "Student";
    roleBadge.className = user.role === "staff" ? "badge badge-gold" : "badge badge-blue";

    const initials = user.name
        .split(" ")
        .filter(Boolean)
        .map(word => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
    document.querySelectorAll(".student-avatar").forEach(el => {
        el.innerText = initials || "ST";
    });
}

// Slideshow controls
let currentSlide = 0;
let slideInterval;

function startSlideLoop() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        setSlide((currentSlide + 1) % 3);
    }, 5500);
}

function setSlide(index) {
    currentSlide = index;
    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".slider-dot");

    slides.forEach(s => s.classList.remove("active"));
    dots.forEach(d => d.classList.remove("active"));

    if (slides[index]) slides[index].classList.add("active");
    if (dots[index]) dots[index].classList.add("active");
    startSlideLoop();
}

// Global search across stock items and FAQs
function handleGlobalSearch(event) {
    const query = event.target.value.toLowerCase().trim();
    AppState.selectedFilters.query = query;

    if (event.key === "Enter" && query) {
        if (query.includes("size") || query.includes("height") || query.includes("fit")) {
            switchPage("size-guide");
            return;
        }
        if (query.includes("help") || query.includes("hour") || query.includes("faq")) {
            switchPage("help");
            document.getElementById("faq-search-input").value = query;
            handleFAQSearch(query);
            return;
        }
        switchPage("stock");
    }

    if (AppState.currentView === "stock") {
        renderStockProducts();
    } else if (AppState.currentView === "help") {
        document.getElementById("faq-search-input").value = event.target.value;
        handleFAQSearch(query);
    }
}

// Home Summary Card (Live stock counts)
function renderHomeSummary() {
    let totalPieces = 0;
    let inStockItems = 0;
    let lowStockVariants = 0;
    let outStockVariants = 0;

    PRODUCTS_DB.forEach(prod => {
        const total = getProductTotalStock(prod);
        totalPieces += total;
        if (total > 0) inStockItems++;

        Object.values(prod.sizes).forEach(qty => {
            if (qty === 0) outStockVariants++;
            else if (qty <= LOW_STOCK_THRESHOLD) lowStockVariants++;
        });
    });

    document.getElementById("home-total-stock").innerText = `${totalPieces} pcs`;
    document.getElementById("home-instock-count").innerText = `${inStockItems} / ${PRODUCTS_DB.length}`;
    document.getElementById("home-lowstock-count").innerText = `${lowStockVariants} sizes`;
    document.getElementById("home-outstock-count").innerText = `${outStockVariants} sizes`;
}

// Calendar rendering (Restock & Store Schedule)
function changeCalendarMonth(offset) {
    AppState.calendarDate.month += offset;
    if (AppState.calendarDate.month > 11) {
        AppState.calendarDate.month = 0;
        AppState.calendarDate.year += 1;
    } else if (AppState.calendarDate.month < 0) {
        AppState.calendarDate.month = 11;
        AppState.calendarDate.year -= 1;
    }
    updateMiniCalendar();
}

function updateMiniCalendar() {
    const month = AppState.calendarDate.month;
    const year = AppState.calendarDate.year;

    document.getElementById("mini-calendar-month").innerText = `${MONTH_NAMES[month]} ${year}`;
    const grid = document.getElementById("mini-calendar-grid");
    grid.innerHTML = "";

    const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];
    dayLabels.forEach(d => {
        grid.innerHTML += `<div class="calendar-day-label">${d}</div>`;
    });

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
        grid.innerHTML += `<div class="calendar-day empty"></div>`;
    }

    const today = new Date();
    for (let d = 1; d <= totalDays; d++) {
        let classes = "calendar-day";
        // Red highlight for scheduled restock / audit days (5th & 20th)
        if (d === 5 || d === 20) {
            classes += " active-deadline";
        } else if (d === 12 || d === 26) {
            // Blue highlight for batch arrivals
            classes += " active-payment";
        }

        if (today.getDate() === d && today.getMonth() === month && today.getFullYear() === year) {
            classes += " today";
        }
        grid.innerHTML += `<div class="${classes}">${d}</div>`;
    }
}

// Render Featured items on Home
function renderHomeFeaturedProducts() {
    const container = document.getElementById("home-featured-grid");
    container.innerHTML = "";

    PRODUCTS_DB.slice(0, 4).forEach(prod => {
        container.innerHTML += makeProductCardHtml(prod);
    });
}

// Render filtered items on Stock Checker page
function renderStockProducts() {
    const container = document.getElementById("stock-products-grid");
    container.innerHTML = "";

    const f = AppState.selectedFilters;
    const filtered = PRODUCTS_DB.filter(prod => {
        if (f.category !== "all" && prod.category !== f.category) return false;
        if (f.gender !== "all" && prod.gender !== f.gender) return false;
        if (f.size !== "all" && !(f.size in prod.sizes)) return false;

        const statusInfo = getProductDisplayStatus(prod, f.size);
        if (f.status !== "all" && statusInfo.key !== f.status) return false;

        if (f.query) {
            const matchesText =
                prod.name.toLowerCase().includes(f.query) ||
                prod.desc.toLowerCase().includes(f.query) ||
                prod.gender.toLowerCase().includes(f.query) ||
                prod.category.toLowerCase().includes(f.query);
            if (!matchesText) return false;
        }
        return true;
    });

    document.getElementById("stock-results-count").innerText = `Showing ${filtered.length} items`;
    updateCategoryCounts();

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state card" style="grid-column: 1 / -1;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <h4>No Matching Proware Items</h4>
                <p>Try resetting filters to see all available uniforms, shirts, neckties, and P.E. wear.</p>
                <button class="btn btn-primary" onclick="resetFilters()">Reset Filters</button>
            </div>
        `;
        return;
    }

    filtered.forEach(prod => {
        container.innerHTML += makeProductCardHtml(prod);
    });
}

// Build product card HTML for stock checking
function makeProductCardHtml(prod) {
    const isSaved = AppState.savedItems.includes(prod.id);
    const heartClass = isSaved ? "wishlist-heart-btn active" : "wishlist-heart-btn";
    const statusInfo = getProductDisplayStatus(prod, AppState.selectedFilters.size);

    const sizePillsHtml = Object.entries(prod.sizes)
        .map(([sz, qty]) => {
            const info = getStockStatusInfo(qty);
            return `<span class="size-pill ${info.pillClass}">${sz}: ${qty}</span>`;
        })
        .join("");

    return `
        <article class="product-card">
            <button type="button" class="${heartClass}" title="Save item" onclick="toggleSavedItem('${prod.id}', event)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            </button>

            <div class="product-image-container" onclick="openProductModal('${prod.id}')">
                ${getProductImageMarkup(prod)}
            </div>

            <div class="product-info-panel">
                <div class="flex justify-between align-center" style="margin-bottom: 0.3rem;">
                    <span class="product-cat" style="margin-bottom:0;">${prod.category} &bull; ${prod.gender}</span>
                    <span class="badge ${statusInfo.badgeClass}" style="font-size:0.65rem;">${statusInfo.label}</span>
                </div>

                <h4 class="product-name" onclick="openProductModal('${prod.id}')">${prod.name}</h4>

                <div class="size-stock-pills">
                    ${sizePillsHtml}
                </div>

                <button type="button" class="btn btn-primary w-full" style="margin-top:auto; padding:0.6rem;" onclick="openProductModal('${prod.id}')">
                    Check Size &amp; Stock
                </button>
            </div>
        </article>
    `;
}

function updateCategoryCounts() {
    const categories = ["uniforms", "neckties", "pants", "shirts", "pe-shirts", "pe-pants"];
    const allEl = document.getElementById("cat-cnt-all");
    if (allEl) allEl.innerText = PRODUCTS_DB.length;

    categories.forEach(cat => {
        const el = document.getElementById(`cat-cnt-${cat}`);
        if (el) el.innerText = PRODUCTS_DB.filter(p => p.category === cat).length;
    });
}

// Stock Checker filters
function filterByCategory(cat, element) {
    AppState.selectedFilters.category = cat;
    document.querySelectorAll(".category-btn").forEach(b => b.classList.remove("active"));
    if (element) element.classList.add("active");
    renderStockProducts();
}

function filterByGender(gender, element) {
    AppState.selectedFilters.gender = gender;
    document.querySelectorAll(".gender-btn").forEach(b => b.classList.remove("active"));
    if (element) element.classList.add("active");
    renderStockProducts();
}

function filterBySize(size, element) {
    AppState.selectedFilters.size = size;
    document.querySelectorAll(".size-filter-btn").forEach(b => b.classList.remove("active"));
    if (element) element.classList.add("active");
    renderStockProducts();
}

function filterByStatus(status) {
    AppState.selectedFilters.status = status;
    renderStockProducts();
}

function resetFilters() {
    AppState.selectedFilters = {
        category: "all",
        gender: "all",
        size: "all",
        status: "all",
        query: ""
    };

    const searchInput = document.getElementById("global-search");
    if (searchInput) searchInput.value = "";
    const statusSelect = document.getElementById("stock-status-filter");
    if (statusSelect) statusSelect.value = "all";

    document.querySelectorAll(".category-btn").forEach((b, i) => b.classList.toggle("active", i === 0));
    document.querySelectorAll(".gender-btn").forEach((b, i) => b.classList.toggle("active", i === 0));
    document.querySelectorAll(".size-filter-btn").forEach((b, i) => b.classList.toggle("active", i === 0));

    renderStockProducts();
}

// Product Details Modal
function openProductModal(prodId) {
    const prod = PRODUCTS_DB.find(p => p.id === prodId);
    if (!prod) return;

    AppState.popupProductId = prod.id;
    const sizeKeys = Object.keys(prod.sizes);
    AppState.popupSelectedSize = sizeKeys.includes("M") ? "M" : sizeKeys[0];

    document.getElementById("popup-product-img").innerHTML = getProductImageMarkup(prod);
    document.getElementById("popup-product-cat").innerText = prod.category;
    document.getElementById("popup-product-gender").innerText = prod.gender;
    document.getElementById("popup-product-name").innerText = prod.name;
    document.getElementById("popup-product-desc").innerText = prod.desc;

    // Build size selector buttons
    const sizesContainer = document.getElementById("popup-size-options");
    sizesContainer.innerHTML = "";
    sizeKeys.forEach(sz => {
        const isActive = sz === AppState.popupSelectedSize ? "active" : "";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `size-btn ${isActive}`;
        btn.style.minWidth = "56px";
        btn.innerText = sz;
        btn.onclick = () => selectPopupSize(sz, btn);
        sizesContainer.appendChild(btn);
    });

    updatePopupSizeStockDisplay();
    updatePopupHeartUI();

    document.getElementById("product-details-modal").classList.add("active");
}

function closeProductModal() {
    document.getElementById("product-details-modal").classList.remove("active");
    AppState.popupProductId = null;
}

function handleModalBackdropClick(event, modalId) {
    if (event.target.id === modalId) {
        closeProductModal();
    }
}

function selectPopupSize(size, buttonEl) {
    AppState.popupSelectedSize = size;
    document.querySelectorAll("#popup-size-options .size-btn").forEach(b => b.classList.remove("active"));
    if (buttonEl) buttonEl.classList.add("active");
    updatePopupSizeStockDisplay();
}

function updatePopupSizeStockDisplay() {
    const prod = PRODUCTS_DB.find(p => p.id === AppState.popupProductId);
    if (!prod) return;

    const size = AppState.popupSelectedSize;
    const qty = prod.sizes[size] || 0;
    const info = getStockStatusInfo(qty);

    document.getElementById("popup-selected-size-stock").innerText = `${size} - ${qty} pcs`;
    const badge = document.getElementById("popup-product-stock");
    badge.innerText = info.label;
    badge.className = `badge ${info.badgeClass}`;

    const stockDesc = document.getElementById("popup-product-stock-desc");
    if (qty === 0) {
        stockDesc.innerText = `Size ${size} is currently out of stock at STI Ortigas-Cainta Proware.`;
    } else if (qty <= LOW_STOCK_THRESHOLD) {
        stockDesc.innerText = `Only ${qty} pcs left for size ${size}. Visit the Proware counter soon.`;
    } else {
        stockDesc.innerText = `${qty} pcs available for size ${size} at the Proware counter.`;
    }
}

function updatePopupHeartUI() {
    const btn = document.getElementById("popup-saved-heart");
    if (!btn || !AppState.popupProductId) return;

    const isSaved = AppState.savedItems.includes(AppState.popupProductId);
    btn.classList.toggle("active", isSaved);
    btn.style.color = isSaved ? "var(--danger)" : "";
}

function togglePopupSavedItem() {
    if (!AppState.popupProductId) return;
    toggleSavedItem(AppState.popupProductId);
    updatePopupHeartUI();
}

// Saved / Watchlist items
function toggleSavedItem(prodId, event) {
    if (event) event.stopPropagation();

    const index = AppState.savedItems.indexOf(prodId);
    if (index === -1) {
        AppState.savedItems.push(prodId);
        showNotification("Saved item to your watchlist.", "success");
    } else {
        AppState.savedItems.splice(index, 1);
        showNotification("Removed item from watchlist.", "info");
    }

    saveUserScopedData("stips_saved_items", AppState.savedItems);
    updateSavedUI();
    renderHomeFeaturedProducts();
    renderStockProducts();
}

function updateSavedUI() {
    const count = AppState.savedItems.length;
    document.getElementById("saved-count").innerText = count;
    document.getElementById("saved-badge-qty").innerText = `${count} items`;

    const list = document.getElementById("saved-dropdown-items");
    list.innerHTML = "";

    if (count === 0) {
        list.innerHTML = `
            <div class="empty-state" style="padding: 1rem;">
                <p style="font-weight: 600; color: var(--text-muted);">No saved items yet</p>
                <p style="font-size: 0.78rem; color: var(--text-secondary);">Tap the heart on any uniform to track its stock.</p>
            </div>
        `;
        return;
    }

    AppState.savedItems.forEach(id => {
        const prod = PRODUCTS_DB.find(p => p.id === id);
        if (!prod) return;
        const statusInfo = getProductDisplayStatus(prod);

        list.innerHTML += `
            <div class="dropdown-item-row">
                <div class="dropdown-item-img">${getProductImageMarkup(prod)}</div>
                <div class="dropdown-item-meta">
                    <h5>${prod.name}</h5>
                    <p>${statusInfo.label} (${statusInfo.qty} total pcs)</p>
                </div>
                <button class="btn btn-outline" style="padding:0.25rem 0.55rem; font-size:0.75rem;" onclick="openProductModal('${prod.id}'); toggleDropdown();">Check</button>
                <button class="cart-trash-btn" onclick="toggleSavedItem('${prod.id}')" aria-label="Remove">&times;</button>
            </div>
        `;
    });
}

// Size Recommendation Calculator + Live Stock Check
function updateHeightFeetPreview() {
    const cm = Number(document.getElementById("rec-height").value) || 168;
    const totalInches = Math.round(cm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    document.getElementById("rec-height-ft").innerText = `Approx. ${feet}'${inches}"`;
}

function calculateSizeRecommendation() {
    const height = Number(document.getElementById("rec-height").value) || 168;
    const weight = Number(document.getElementById("rec-weight").value) || 62;
    const gender = document.getElementById("rec-gender").value;
    const fit = document.getElementById("rec-fit").value;
    const category = document.getElementById("rec-item").value;

    // Score height and weight against standard STI size tiers
    const sizesOrder = ["XS", "S", "M", "L", "XL", "2XL"];

    let heightScore = 0;
    if (height >= 186) heightScore = 5;
    else if (height >= 180) heightScore = 4;
    else if (height >= 173) heightScore = 3;
    else if (height >= 165) heightScore = 2;
    else if (height >= 158) heightScore = 1;

    let weightScore = 0;
    if (weight >= 93) weightScore = 5;
    else if (weight >= 81) weightScore = 4;
    else if (weight >= 69) weightScore = 3;
    else if (weight >= 59) weightScore = 2;
    else if (weight >= 50) weightScore = 1;

    let finalIndex = Math.round((heightScore + weightScore) / 2);
    if (weightScore > heightScore) finalIndex = weightScore;
    if (fit === "loose" && finalIndex < sizesOrder.length - 1) finalIndex += 1;

    const recommendedSize = sizesOrder[Math.min(sizesOrder.length - 1, Math.max(0, finalIndex))];

    // Match products from selected category & gender
    const matchingProducts = PRODUCTS_DB.filter(prod => {
        if (prod.category !== category) return false;
        if (prod.gender !== "Unisex" && gender !== "Unisex" && prod.gender !== gender) return false;
        return true;
    });

    const matchesHtml = matchingProducts.map(prod => {
        const availableQty = prod.sizes[recommendedSize];
        const qtyDisplay = availableQty === undefined ? 0 : availableQty;
        const info = getStockStatusInfo(qtyDisplay);

        return `
            <div class="flex justify-between align-center" style="padding: 0.65rem 0.85rem; background:#FFF; border:1px solid var(--border-color); border-radius:var(--radius-sm); margin-top:0.5rem;">
                <div>
                    <strong style="font-size:0.9rem;">${prod.name}</strong>
                    <div style="font-size:0.78rem; color:var(--text-secondary);">Size ${recommendedSize}: ${qtyDisplay} pcs available</div>
                </div>
                <div class="flex align-center gap-1">
                    <span class="badge ${info.badgeClass}">${info.label}</span>
                    <button type="button" class="btn btn-outline" style="padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="openProductModal('${prod.id}')">View</button>
                </div>
            </div>
        `;
    }).join("");

    const resultBox = document.getElementById("size-rec-result");
    resultBox.innerHTML = `
        <div>
            <span class="badge badge-gold" style="margin-bottom: 0.75rem;">RECOMMENDED SIZE</span>
            <div class="flex align-center gap-3">
                <div class="size-rec-badge">${recommendedSize}</div>
                <div>
                    <h3 style="color: var(--sti-blue); margin-bottom: 0.25rem;">Size ${recommendedSize} (${fit === "loose" ? "Relaxed Fit" : "Regular Fit"})</h3>
                    <p style="font-size: 0.88rem; color: var(--text-secondary);">
                        Based on ${height} cm height and ${weight} kg weight for ${gender} sizing.
                    </p>
                </div>
            </div>

            <div style="margin-top: 1.25rem;">
                <h4 style="font-size: 0.9rem; color: var(--sti-blue); margin-bottom: 0.25rem;">Live Stock for Size ${recommendedSize}</h4>
                ${matchesHtml || '<p style="font-size:0.85rem; color:var(--text-secondary);">Check the Stock Checker page for all matching items.</p>'}
            </div>
        </div>
    `;
}

// Staff Inventory Manager (Edit Stock + Stock Reports)
function renderInventoryManager() {
    const kpiContainer = document.getElementById("inventory-kpi-grid");
    const listContainer = document.getElementById("inventory-manager-list");
    const reminderBox = document.getElementById("staff-reminder-box");
    const periodSelect = document.getElementById("report-period-select");
    if (!kpiContainer || !listContainer || !reminderBox) return;

    const reportPeriod = periodSelect ? periodSelect.value : "Daily";

    let totalUnits = 0;
    let lowAlerts = [];
    let outAlerts = [];

    PRODUCTS_DB.forEach(prod => {
        Object.entries(prod.sizes).forEach(([sz, qty]) => {
            totalUnits += qty;
            if (qty === 0) outAlerts.push(`${prod.name} (${sz})`);
            else if (qty <= LOW_STOCK_THRESHOLD) lowAlerts.push(`${prod.name} (${sz}: ${qty})`);
        });
    });

    reminderBox.innerHTML = `
        <div class="flex justify-between align-center wrap gap-2">
            <div>
                <h4 style="color: var(--sti-blue); margin-bottom: 0.25rem;">Staff Stock Update Reminder (${reportPeriod} View)</h4>
                <p style="font-size: 0.88rem; color: var(--text-secondary);">
                    <strong>${outAlerts.length} out-of-stock</strong> and <strong>${lowAlerts.length} low-stock</strong> sizes need attention.
                    ${outAlerts.length ? "Restock priority: " + outAlerts.slice(0, 3).join(", ") : "All sizes currently have stock!"}
                </p>
            </div>
            <span class="badge badge-gold">STI Ortigas-Cainta</span>
        </div>
    `;

    kpiContainer.innerHTML = `
        <div class="card text-center">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">TOTAL ITEMS TRACKED</div>
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--sti-blue);">${PRODUCTS_DB.length}</div>
        </div>
        <div class="card text-center">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">TOTAL UNITS ON HAND</div>
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--success);">${totalUnits}</div>
        </div>
        <div class="card text-center">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">LOW STOCK SIZES</div>
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--warning);">${lowAlerts.length}</div>
        </div>
        <div class="card text-center">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">OUT OF STOCK SIZES</div>
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--danger);">${outAlerts.length}</div>
        </div>
    `;

    listContainer.innerHTML = "";
    PRODUCTS_DB.forEach(prod => {
        const total = getProductTotalStock(prod);
        const sizeControlsHtml = Object.entries(prod.sizes).map(([sz, qty]) => `
            <div class="stock-stepper">
                <span style="font-size:0.78rem; font-weight:700; color:var(--sti-blue); min-width:26px;">${sz}</span>
                <button type="button" class="stock-stepper-btn" onclick="updateProductSizeStock('${prod.id}', '${sz}', ${qty - 1})">-</button>
                <input type="number" class="stock-stepper-input" min="0" value="${qty}" onchange="updateProductSizeStock('${prod.id}', '${sz}', this.value)">
                <button type="button" class="stock-stepper-btn" onclick="updateProductSizeStock('${prod.id}', '${sz}', ${qty + 1})">+</button>
            </div>
        `).join("");

        listContainer.innerHTML += `
            <div class="inventory-row">
                <div class="inventory-thumb">${getProductImageMarkup(prod)}</div>
                <div>
                    <div>
                        <h4 style="font-size: 1rem; color: var(--sti-blue);">${prod.name}</h4>
                        <span style="font-size: 0.78rem; color: var(--text-secondary);">Category: ${prod.category.toUpperCase()} &bull; Gender: ${prod.gender} &bull; Total: <strong>${total} pcs</strong></span>
                    </div>
                    <div class="inventory-sizes-grid">
                        ${sizeControlsHtml}
                    </div>
                </div>
            </div>
        `;
    });
}

function updateProductSizeStock(prodId, sizeKey, newValue) {
    const prod = PRODUCTS_DB.find(p => p.id === prodId);
    if (!prod) return;

    const cleanQty = Math.max(0, parseInt(newValue, 10) || 0);
    prod.sizes[sizeKey] = cleanQty;
    saveInventoryToStorage();

    renderHomeSummary();
    renderHomeFeaturedProducts();
    renderStockProducts();
    renderInventoryManager();

    if (cleanQty <= LOW_STOCK_THRESHOLD) {
        pushNotification(`Stock Alert: ${prod.name} (${sizeKey}) updated to ${cleanQty} pcs.`);
    }
}

function resetAllStockDefaults() {
    PRODUCTS_DB = cloneProducts(DEFAULT_PRODUCTS);
    localStorage.removeItem("stips_inventory_sizes");
    renderAllViews();
    showNotification("Reset stock counts to defaults.", "info");
}

function printStockReport() {
    window.print();
}

// FAQ Accordion
function renderFAQs() {
    const container = document.getElementById("faq-accordion-list");
    container.innerHTML = "";

    FAQS_DB.forEach((faq, idx) => {
        container.innerHTML += `
            <div class="faq-item" id="faq-${idx}">
                <div class="faq-question" onclick="toggleFAQ(${idx})">
                    <span>${faq.q}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="faq-answer">
                    <p>${faq.a}</p>
                </div>
            </div>
        `;
    });
}

function toggleFAQ(idx) {
    const item = document.getElementById(`faq-${idx}`);
    if (!item) return;

    const isActive = item.classList.contains("active");
    document.querySelectorAll(".faq-item").forEach(el => el.classList.remove("active"));
    if (!isActive) item.classList.add("active");
}

function handleFAQSearch(val) {
    const query = val.toLowerCase().trim();
    FAQS_DB.forEach((faq, idx) => {
        const item = document.getElementById(`faq-${idx}`);
        if (!item) return;

        if (faq.q.toLowerCase().includes(query) || faq.a.toLowerCase().includes(query)) {
            item.style.display = "block";
            item.classList.toggle("active", query.length > 2);
        } else {
            item.style.display = "none";
        }
    });
}

// Header Dropdown Panels
function toggleDropdown(panelId) {
    const panels = ["dropdown-notifications", "dropdown-saved", "dropdown-profile"];
    panels.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (id === panelId) el.classList.toggle("active");
        else el.classList.remove("active");
    });
}

window.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-actions") && !event.target.closest(".header-dropdown-panel")) {
        toggleDropdown();
    }
});

// Notifications Panel
function renderNotifications() {
    const list = document.getElementById("notifications-list");
    const dot = document.getElementById("noti-dot");
    list.innerHTML = "";

    if (AppState.notifications.length === 0) {
        dot.style.display = "none";
        list.innerHTML = `<div style="padding:1rem; text-align:center; color:var(--text-muted); font-size:0.82rem;">No new alerts.</div>`;
        return;
    }

    dot.style.display = "block";
    AppState.notifications.forEach(noti => {
        list.innerHTML += `
            <div class="dropdown-item-row">
                <div class="dropdown-item-meta">
                    <p style="font-size:0.82rem; color:var(--text-primary);">${noti.text}</p>
                    <span style="font-size:0.68rem; color:var(--text-muted);">${noti.date}</span>
                </div>
            </div>
        `;
    });
}

function pushNotification(text) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    AppState.notifications.unshift({
        id: `not-${Date.now()}`,
        date: timeStr,
        text
    });
    if (AppState.notifications.length > 10) AppState.notifications.pop();
    saveUserScopedData("stips_notifications", AppState.notifications);
    renderNotifications();
}

function clearNotifications() {
    AppState.notifications = [];
    saveUserScopedData("stips_notifications", []);
    renderNotifications();
}

// Floating Toast Notification
function showNotification(message, type = "success") {
    const holder = document.getElementById("toast-holder");
    if (!holder) return null;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    let symbol = "\u2713";
    if (type === "warning") symbol = "!";
    if (type === "danger") symbol = "\u00d7";
    if (type === "info") symbol = "i";

    const icon = document.createElement("span");
    icon.style.cssText = "font-weight:900; font-size:1.05rem;";
    icon.textContent = symbol;

    const text = document.createElement("span");
    text.textContent = String(message);

    toast.append(icon, text);
    holder.appendChild(toast);
    setTimeout(() => toast.classList.add("active"), 40);

    setTimeout(() => {
        toast.classList.remove("active");
        setTimeout(() => toast.remove(), 250);
    }, 3500);

    return toast;
}
