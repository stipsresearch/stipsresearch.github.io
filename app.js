// STIPS (STI Proware Stock) - Stock Checker & Size Recommendation App

// Default Proware inventory items for STI Ortigas-Cainta
// Keep product photos in images/ and reference their paths below.
const DEFAULT_PRODUCTS = [
  {
    id: "prod-polo-male",
    name: "STI Academic Polo Uniform (Male)",
    category: "uniforms",
    gender: "Male",
    desc: "Official STI male button-up polo uniform with breathable cotton-blend fabric and embroidered collar accent.",
    sizes: { XS: 8, S: 22, M: 16, L: 12, XL: 4, "2XL": 2 },
    image: "images/sti_shs_unif_M.jpg",
  },
  {
    id: "prod-blouse-female",
    name: "STI Academic Blouse Uniform (Female)",
    category: "uniforms",
    gender: "Female",
    desc: "Official STI female academic blouse uniform tailored for daily campus wear with yellow trim collar.",
    sizes: { XS: 10, S: 19, M: 14, L: 3, XL: 0, "2XL": 2 },
    image: "images/sti_shs_unif_F.jpg",
  },
  {
    id: "prod-necktie",
    name: "STI Official Necktie",
    category: "neckties",
    gender: "Unisex",
    desc: "Official navy blue and gold striped STI academic necktie worn with the daily college uniform.",
    sizes: { "One Size": 28 },
    image: "images/sti_shs_necktie_U.jpg",
  },
  {
    id: "prod-pants-male",
    name: "STI Academic Slacks / Pants (Male)",
    category: "pants",
    gender: "Male",
    desc: "Official dark charcoal-navy tailored academic slacks for male students.",
    sizes: { XS: 4, S: 14, M: 9, L: 3, XL: 0, "2XL": 5 },
    image: "images/sts_shs_pants_M.jpg",
  },
  {
    id: "prod-pants-female",
    name: "STI Academic Slacks / Skirt (Female)",
    category: "pants",
    gender: "Female",
    desc: "Official dark navy academic slacks and pleated skirt option for female students.",
    sizes: { XS: 6, S: 15, M: 11, L: 2, XL: 4, "2XL": 2 },
    image: "images/sti_shs_uniform_F.jpg",
  },
  {
    id: "prod-sti-shirt",
    name: "STI Official Washday Shirt",
    category: "shirts",
    gender: "Unisex",
    desc: "Official STI blue cotton washday t-shirt with yellow front crest print.",
    sizes: { XS: 12, S: 25, M: 20, L: 14, XL: 7, "2XL": 3 },
    image: "images/sti_washday.jpg",
  },
  {
    id: "prod-pe-shirt",
    name: "STI P.E. Shirt",
    category: "pe-shirts",
    gender: "Unisex",
    desc: "Official physical education athletic jersey shirt in STI gold with navy side accents.",
    sizes: { XS: 5, S: 18, M: 3, L: 0, XL: 7, "2XL": 2 },
    image: "images/sti_shs_pe_U.jpg",
  },
  {
    id: "prod-pe-pants",
    name: "STI P.E. Jogger Pants",
    category: "pe-pants",
    gender: "Unisex",
    desc: "Official navy blue P.E. drawstring jogger pants with bright yellow side stripes.",
    sizes: { XS: 4, S: 12, M: 15, L: 5, XL: 0, "2XL": 0 },
    image: "images/sti_shs_pepants_U.jpg",
  },
  {
    id: "prod-tertiary-bsit-top",
    name: "STI Tertiary BSIT Uniform Top",
    category: "uniforms",
    gender: "Unisex",
    desc: "Official STI tertiary uniform top for BSIT students.",
    sizes: { XS: 0, S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
    image: "images/sti_tertiary_bsitTop.jpg",
  },
  {
    id: "prod-tertiary-bsit-pants",
    name: "STI Tertiary BSIT Uniform Pants",
    category: "pants",
    gender: "Unisex",
    desc: "Official STI tertiary uniform pants for BSIT students.",
    sizes: { XS: 0, S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
    image: "images/sti_tertiary_bsitPants.jpg",
  },
  {
    id: "prod-tertiary-bsit-blazer",
    name: "STI Tertiary BSIT Blazer",
    category: "uniforms",
    gender: "Unisex",
    desc: "Official STI tertiary blazer for BSIT students.",
    sizes: { XS: 0, S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
    image: "images/sti_tertiary_blazer.jpg",
  },
  {
    id: "prod-tertiary-tourism-top",
    name: "STI Tertiary Tourism Uniform Top (Female)",
    category: "uniforms",
    gender: "Female",
    desc: "Official STI tertiary Tourism uniform top.",
    sizes: { XS: 0, S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
    image: "images/sti_tertiary_tourismTop_F.jpg",
  },
  {
    id: "prod-tertiary-tourism-cap",
    name: "STI Tertiary Tourism Cap",
    category: "uniforms",
    gender: "Female",
    desc: "Official STI tertiary Tourism uniform cap.",
    sizes: { "One Size": 0 },
    image: "images/sti_tertiary_tourismCap_F.jpg",
  },
  {
    id: "prod-tertiary-tourism-skirt",
    name: "STI Tertiary Tourism Skirt",
    category: "pants",
    gender: "Female",
    desc: "Official STI tertiary Tourism uniform skirt.",
    sizes: { XS: 0, S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
    image: "images/sti_tertiary_skirtTourism_F.jpg",
  },
];

// Frequently asked questions for STI Ortigas-Cainta Proware
const FAQS_DB = [
  {
    q: "Does STIPS support online payments or online ordering?",
    a: "No. STIPS is strictly a stock checker and size recommendation system for STI Ortigas-Cainta Proware. All purchases are handled directly at the campus Proware counter.",
  },
  {
    q: "How do I know if my size is available before going to the Proware Shop?",
    a: "Go to the Stock Checker tab and filter by item type, gender, and your size (or use the Size Recommender tab to find your size first). Each size pill shows the exact remaining count.",
  },
  {
    q: "How does the Size Recommender work?",
    a: "Enter your height (cm), weight (kg), gender fit, and fit preference. The system calculates your suggested size (XS to 2XL) and immediately checks whether that size is in stock.",
  },
  {
    q: "How do Proware staff update stock counts?",
    a: "Sign in with an account that has Proware Staff or Administrator access, then open the Manage Stock tab to adjust size quantities and print stock reports.",
  },
  {
    q: "When is the STI Ortigas-Cainta Proware Shop open?",
    a: "The Proware counter operates Monday to Friday from 8:00 AM to 5:00 PM. Please verify stock availability in STIPS before lining up.",
  },
];

const LOW_STOCK_THRESHOLD = 5;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Main app state
let PRODUCTS_DB = cloneProducts(DEFAULT_PRODUCTS);

let AppState = {
  currentUser: null,
  savedItems: [],
  currentView: "home",
  selectedFilters: {
    category: "all",
    gender: "all",
    size: "all",
    status: "all",
    query: "",
  },
  calendarDate: {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
  },
  calendarEvents: [],
  calendarLoading: false,
  calendarError: "",
  popupProductId: null,
  popupSelectedSize: null,
  notifications: [
    {
      id: "not-1",
      date: "Today",
      text: "Welcome to STIPS! Check Proware stock & size recommendations before visiting.",
      read: false,
    },
  ],
};

// Clone default products cleanly
function cloneProducts(list) {
  return list.map((item) => ({
    ...item,
    sizes: { ...item.sizes },
  }));
}

const pageActivationFrames = new WeakMap();

// Initialize app on page load
document.addEventListener("DOMContentLoaded", () => {
  initializeThemeToggle();
  initializePwaInstall();
  loadSavedData();
  syncUserProfileUI();
  renderAllViews();
  calculateSizeRecommendation();
  startSlideLoop();

  // Update height in feet/inches hint live
  const heightInput = document.getElementById("rec-height");
  if (heightInput) {
    heightInput.addEventListener("input", updateHeightFeetPreview);
    updateHeightFeetPreview();
  }

  initializeSupabaseAuth();

  // Close modal when pressing Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProductModal();
    }
  });
});

// Load saved stock and watchlist from localStorage
function loadSavedData() {
  try {
    const savedStock = localStorage.getItem("stips_inventory_sizes");
    if (savedStock) {
      const parsed = JSON.parse(savedStock);
      PRODUCTS_DB.forEach((prod) => {
        if (parsed[prod.id]) {
          prod.sizes = { ...parsed[prod.id] };
        }
      });
    }

    const savedList = localStorage.getItem("stips_saved_items");
    if (savedList) {
      AppState.savedItems = JSON.parse(savedList);
    }

    const savedNotis = localStorage.getItem("stips_notifications");
    if (savedNotis) {
      const parsedNotifications = JSON.parse(savedNotis);
      if (Array.isArray(parsedNotifications)) {
        AppState.notifications = parsedNotifications
          .filter((item) => item && typeof item.text === "string")
          .slice(0, 10)
          .map((item) => ({
            id: String(item.id || `not-${Date.now()}`),
            date: String(item.date || ""),
            text: item.text,
            read: item.read === true,
          }));
      }
    }
  } catch (err) {
    console.warn("Could not load saved data:", err);
  }
}

function saveInventoryToStorage() {
  const sizeMap = {};
  PRODUCTS_DB.forEach((prod) => {
    sizeMap[prod.id] = prod.sizes;
  });
  localStorage.setItem("stips_inventory_sizes", JSON.stringify(sizeMap));
}

function applySharedInventoryRow(product, row) {
  if (
    !product ||
    !Object.prototype.hasOwnProperty.call(product.sizes, row.size) ||
    !Number.isSafeInteger(row.quantity) ||
    row.quantity < 0
  ) {
    return false;
  }
  product.sizes[row.size] = row.quantity;
  return true;
}

async function loadSharedInventory() {
  if (!supabaseClient || !AppState.currentUser) return false;

  try {
    const { data, error } = await supabaseClient
      .from("inventory_sizes")
      .select("product_id,size,quantity");
    if (error) throw error;

    const sharedProducts = cloneProducts(DEFAULT_PRODUCTS);
    (data || []).forEach((row) => {
      const product = sharedProducts.find((item) => item.id === row.product_id);
      if (!applySharedInventoryRow(product, row)) {
        console.warn("Ignoring invalid shared inventory row:", row);
      }
    });

    PRODUCTS_DB = sharedProducts;
    inventoryLoaded = true;
    try {
      saveInventoryToStorage();
    } catch (cacheError) {
      console.warn("Could not cache shared inventory locally:", cacheError);
      showNotification(
        "Shared stock loaded, but could not be cached on this device.",
        "warning",
      );
    }
    renderAllViews();
    return true;
  } catch (error) {
    inventoryLoaded = false;
    showNotification(
      `Shared stock could not be loaded: ${error.message}. Counts may be out of date; reload to retry.`,
      "danger",
    );
    return false;
  }
}

function stopInventoryRealtime() {
  if (!inventoryChannel || !supabaseClient) return;
  const channel = inventoryChannel;
  inventoryChannel = null;
  supabaseClient
    .removeChannel(channel)
    .then((status) => {
      if (status === "error")
        console.warn("Could not stop the inventory sync channel.");
    })
    .catch((error) => {
      console.warn("Could not stop the inventory sync channel:", error);
    });
}

function subscribeToInventoryChanges() {
  stopInventoryRealtime();
  if (!supabaseClient || !AppState.currentUser) return;

  inventoryChannel = supabaseClient
    .channel("shared-inventory")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "inventory_sizes",
      },
      (payload) => {
        if (payload.eventType !== "INSERT" && payload.eventType !== "UPDATE")
          return;
        const product = PRODUCTS_DB.find(
          (item) => item.id === payload.new.product_id,
        );
        if (!applySharedInventoryRow(product, payload.new)) {
          console.warn(
            "Ignoring invalid realtime inventory update:",
            payload.new,
          );
          return;
        }
        try {
          saveInventoryToStorage();
        } catch (error) {
          console.warn("Could not cache realtime inventory locally:", error);
        }
        renderAllViews();
        if (AppState.popupProductId) updatePopupSizeStockDisplay();
      },
    )
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        showNotification(
          "Live stock updates disconnected. Reload to reconnect.",
          "warning",
        );
      }
    });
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
  return Object.values(product.sizes).reduce(
    (sum, qty) => sum + Number(qty || 0),
    0,
  );
}

function getStockStatusInfo(qty) {
  if (qty <= 0) {
    return {
      key: "out-of-stock",
      label: "Out of Stock",
      badgeClass: "badge-danger",
      pillClass: "out",
    };
  }
  if (qty <= LOW_STOCK_THRESHOLD) {
    return {
      key: "low-stock",
      label: "Low Stock",
      badgeClass: "badge-warning",
      pillClass: "low",
    };
  }
  return {
    key: "in-stock",
    label: "In Stock",
    badgeClass: "badge-success",
    pillClass: "in",
  };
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
  const hasLow = values.some((q) => q > 0 && q <= LOW_STOCK_THRESHOLD);
  const allInStock = values.every((q) => q > LOW_STOCK_THRESHOLD);

  if (allInStock) {
    return {
      qty: totalQty,
      key: "in-stock",
      label: "In Stock",
      badgeClass: "badge-success",
      pillClass: "in",
    };
  }
  if (hasLow || totalQty <= 15) {
    return {
      qty: totalQty,
      key: "low-stock",
      label: "Limited Sizes",
      badgeClass: "badge-warning",
      pillClass: "low",
    };
  }
  return {
    qty: totalQty,
    key: "in-stock",
    label: "In Stock",
    badgeClass: "badge-success",
    pillClass: "in",
  };
}

// Keep product cards visually complete when a local product photo is unavailable.
function getProductImageMarkup(product) {
  const placeholder = `
        <div class="product-image-placeholder" aria-hidden="true">
            <span class="product-image-placeholder-mark">STI</span>
            <span class="product-image-placeholder-label">PROWARE COLLECTION</span>
        </div>
    `;
  if (!product.image) return placeholder;
  return `${placeholder}<img src="${product.image}" alt="${product.name}" onload="this.parentElement.classList.add('has-product-image')" onerror="this.remove()">`;
}

// Page router
function switchPage(pageId) {
  if (pageId !== "login" && !AppState.currentUser) {
    pageId = "login";
  }
  if (pageId === "inventory" && !hasInventoryAccess()) {
    showNotification(
      AppState.currentUser
        ? "Stock management is only available to Proware Staff and Administrators."
        : "Sign in with an authorized account to manage stock.",
      "warning",
    );
    pageId = AppState.currentUser ? "home" : "login";
  }
  if (pageId === "accounts" && !isCurrentUserAdmin()) {
    showNotification(
      "Account management is only available to Administrators.",
      "warning",
    );
    pageId = AppState.currentUser ? "home" : "login";
  }

  window.scrollTo({ top: 0, behavior: "smooth" });

  document
    .querySelectorAll(".nav-item")
    .forEach((item) => item.classList.remove("active"));
  document.querySelectorAll(".page-view").forEach((container) => {
    const pendingFrame = pageActivationFrames.get(container);
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    pageActivationFrames.delete(container);
    container.classList.remove("active");
    if (container.id !== "login-view" && container.id !== "portal-view") {
      container.style.display = "none";
    }
  });

  AppState.currentView = pageId;

  if (pageId === "login") {
    document.getElementById("portal-view").classList.remove("active");
    document.getElementById("login-view").style.display = "flex";
    animatePageIn(document.getElementById("login-view"));
    toggleDropdown();
    return;
  }

  const targetNav = document.getElementById(`nav-${pageId}`);
  if (targetNav) targetNav.classList.add("active");

  document.getElementById("portal-view").classList.add("active");

  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) {
    targetPage.style.display = "flex";
    animatePageIn(targetPage);
  }

  if (pageId === "size-guide") {
    calculateSizeRecommendation();
  } else if (pageId === "inventory") {
    renderInventoryManager();
  } else if (pageId === "accounts") {
    loadAdminAccounts();
  }

  toggleDropdown();
}

function animatePageIn(page) {
  if (!page) return;
  const pendingFrame = pageActivationFrames.get(page);
  if (pendingFrame) cancelAnimationFrame(pendingFrame);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pageActivationFrames.delete(page);
    page.classList.add("active");
    return;
  }
  page.classList.remove("active");
  void page.offsetWidth;
  const frame = requestAnimationFrame(() => {
    page.classList.add("active");
    pageActivationFrames.delete(page);
  });
  pageActivationFrames.set(page, frame);
}

function initializeThemeToggle() {
  const isDark = document.documentElement.dataset.theme === "dark";
  const label = `Switch to ${isDark ? "light" : "dark"} theme`;
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(isDark));
    button.title = label;
  });
}

function toggleTheme() {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  initializeThemeToggle();
  try {
    localStorage.setItem("stips_theme", theme);
  } catch (error) {
    console.warn("Could not save the theme preference:", error);
    showNotification(
      "Theme changed for this session, but the preference could not be saved.",
      "warning",
    );
  }
}

let deferredInstallPrompt = null;

function updateInstallButtons() {
  const installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;
  const loginButton = document.getElementById("login-install-app");
  const portalButton = document.getElementById("portal-install-app");
  if (loginButton) loginButton.hidden = installed;
  if (portalButton) portalButton.hidden = installed;
}

function initializePwaInstall() {
  updateInstallButtons();
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallButtons();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    updateInstallButtons();
    showNotification("STIPS was installed on this device.", "success");
  });

  const isSecureContext =
    window.location.protocol === "https:" ||
    (window.location.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(window.location.hostname));
  if (!("serviceWorker" in navigator) || !isSecureContext) return;

  navigator.serviceWorker
    .register("./service-worker.js")
    .catch((error) => {
      console.error("Could not register the STIPS service worker:", error);
    });
}

async function installStipsApp() {
  if (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true
  ) {
    showNotification("STIPS is already installed on this device.", "info");
    return;
  }

  if (!deferredInstallPrompt) {
    const isAppleMobile =
      /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    showNotification(
      isAppleMobile
        ? "In Safari, tap Share, then choose Add to Home Screen."
        : "Open your browser menu and choose Install app or Add to Home Screen if available.",
      "info",
    );
    return;
  }

  const installPrompt = deferredInstallPrompt;
  deferredInstallPrompt = null;
  updateInstallButtons();
  try {
    await installPrompt.prompt();
    await installPrompt.userChoice;
  } catch (error) {
    console.error("Could not install the STIPS app:", error);
    showNotification(
      "STIPS could not be installed. Try the install option in your browser menu.",
      "warning",
    );
  }
}

let supabaseClient = null;
let authMode = "signin";
let calendarLoadToken = 0;
let inventoryChannel = null;
let inventoryLoaded = false;

function setAuthConfigStatus(message, isError = false) {
  const status = document.getElementById("auth-config-status");
  if (!status) return;
  status.textContent = message;
  status.hidden = !message;
  status.classList.toggle("error", isError);
}

async function initializeSupabaseAuth() {
  try {
    const config = window.STIPS_SUPABASE_CONFIG || {};
    if (!window.supabase || !config.url || !config.anonKey) {
      setAuthConfigStatus(
        window.supabase
          ? "Authentication is not configured yet. Add your Supabase project URL and public anon key to supabase-config.js."
          : "The Supabase client could not load. Check your internet connection and reload the page.",
        true,
      );
      return;
    }

    supabaseClient = window.supabase.createClient(config.url, config.anonKey);
    supabaseClient.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        stopInventoryRealtime();
        inventoryLoaded = false;
        AppState.currentUser = null;
        AppState.calendarEvents = [];
        AppState.calendarLoading = false;
        AppState.calendarError = "";
        calendarLoadToken += 1;
        syncUserProfileUI();
        switchPage("login");
      }
    });
    await restoreSupabaseSession();
  } catch (error) {
    setAuthConfigStatus(`Could not initialize sign-in: ${error.message}`, true);
  } finally {
    finishAppBoot();
  }
}

function finishAppBoot() {
  const screen = document.getElementById("app-boot-screen");
  if (!screen || screen.classList.contains("is-hidden")) return;
  screen.classList.add("is-hidden");
  screen.setAttribute("aria-hidden", "true");
  window.setTimeout(() => screen.remove(), 260);
}

async function restoreSupabaseSession() {
  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    if (data.session) {
      await openAuthenticatedSession(data.session.user);
    }
  } catch (error) {
    setAuthConfigStatus(
      `Could not restore your session: ${error.message}`,
      true,
    );
  }
}

function setAuthMode(mode) {
  authMode = mode === "signup" ? "signup" : "signin";
  const signingUp = authMode === "signup";
  document
    .getElementById("login-view")
    .classList.toggle("signup-mode", signingUp);
  document
    .getElementById("auth-mode-signin")
    .classList.toggle("active", !signingUp);
  document
    .getElementById("auth-mode-signup")
    .classList.toggle("active", signingUp);
  document
    .getElementById("auth-mode-signin")
    .setAttribute("aria-selected", String(!signingUp));
  document
    .getElementById("auth-mode-signup")
    .setAttribute("aria-selected", String(signingUp));
  document.getElementById("auth-heading").textContent = signingUp
    ? "Create Your Account"
    : "Welcome Back";
  document.getElementById("auth-description").textContent = signingUp
    ? "Create a student account to check Proware stock and size availability."
    : "Sign in to check stock and size availability.";
  document.getElementById("auth-submit").textContent = signingUp
    ? "Create Account"
    : "Sign In";
  document.getElementById("signup-name-group").hidden = !signingUp;
  document.getElementById("signup-student-id-group").hidden = !signingUp;
  document.getElementById("signup-confirm-group").hidden = !signingUp;
  document.getElementById("login-options").hidden = signingUp;
  document.getElementById("oauth-actions").hidden = signingUp;
  document.getElementById("auth-name").required = signingUp;
  document.getElementById("auth-student-id").required = signingUp;
  document.getElementById("auth-confirm-password").required = signingUp;
  document.getElementById("auth-password").autocomplete = signingUp
    ? "new-password"
    : "current-password";
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  if (!supabaseClient) {
    const config = window.STIPS_SUPABASE_CONFIG || {};
    setAuthConfigStatus(
      window.supabase && (!config.url || !config.anonKey)
        ? "Authentication is not configured yet. Add your Supabase project URL and public anon key to supabase-config.js."
        : "The Supabase client is unavailable. Check your internet connection and reload the page.",
      true,
    );
    return;
  }

  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  try {
    if (authMode === "signup") {
      const fullName = document.getElementById("auth-name").value.trim();
      const studentId = document.getElementById("auth-student-id").value.trim();
      const confirmation = document.getElementById(
        "auth-confirm-password",
      ).value;
      if (password !== confirmation)
        throw new Error("The passwords do not match.");

      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, student_id: studentId } },
      });
      if (error) throw error;
      if (data.session && data.user) {
        await openAuthenticatedSession(data.user);
      } else {
        setAuthMode("signin");
        showNotification(
          "Account created. Check your email to confirm it before signing in.",
          "success",
        );
      }
      return;
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    if (!data.user)
      throw new Error("Sign-in succeeded, but no user account was returned.");
    await openAuthenticatedSession(data.user);
  } catch (error) {
    if (
      authMode === "signup" &&
      error.message === "Database error saving new user"
    ) {
      setAuthConfigStatus(
        "Supabase could not save the account profile. Re-run supabase-schema.sql in a fresh SQL Editor query and check that the Student ID is not already registered. If it still fails, inspect the first Postgres error before 25P02.",
        true,
      );
      return;
    }
    showNotification(
      error.message || "Authentication failed. Please try again.",
      "danger",
    );
  }
}

async function openAuthenticatedSession(authUser) {
  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("id,email,full_name,student_id,role,is_active")
    .eq("id", authUser.id)
    .maybeSingle();
  if (error) {
    await supabaseClient.auth.signOut();
    throw new Error(`Could not load your account profile: ${error.message}`);
  }
  if (!profile) {
    await supabaseClient.auth.signOut();
    throw new Error(
      "Your account profile is missing. Ask the administrator to finish the Supabase setup.",
    );
  }
  if (!profile.is_active) {
    await supabaseClient.auth.signOut();
    throw new Error(
      "This account is currently suspended. Contact an administrator.",
    );
  }

  AppState.currentUser = {
    authId: profile.id,
    email: profile.email || authUser.email || "",
    name: profile.full_name || "STIPS User",
    id: profile.student_id || profile.email || authUser.email || "",
    role: profile.role,
    section: profile.student_id || "STI Ortigas-Cainta",
  };
  await loadSharedInventory();
  if (inventoryLoaded) subscribeToInventoryChanges();
  syncUserProfileUI();
  document.getElementById("login-view").classList.remove("active");
  document.getElementById("login-view").style.display = "none";
  loadCalendarEvents();
  switchPage(profile.role === "staff" ? "inventory" : "home");
  showNotification(`Signed in as ${AppState.currentUser.name}`, "success");
}

async function handleMicrosoftLogin() {
  if (!supabaseClient) {
    setAuthConfigStatus(
      "Configure Supabase before using Microsoft sign-in.",
      true,
    );
    return;
  }
  const isSecureOrigin =
    window.location.protocol === "https:" ||
    (window.location.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(window.location.hostname));
  if (!isSecureOrigin) {
    setAuthConfigStatus(
      window.location.protocol === "file:"
        ? "Microsoft sign-in cannot return to a file:// page. Run python -m http.server 8000 in the project folder, open http://localhost:8000, and allow http://localhost:8000/** in Supabase Auth > URL Configuration > Redirect URLs."
        : "Microsoft sign-in requires the deployed HTTPS site or localhost during development.",
      true,
    );
    return;
  }

  try {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "azure",
      options: {
        scopes: "email",
        redirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });
    if (error) throw error;
  } catch (error) {
    showNotification(
      error.message || "Microsoft sign-in could not be started.",
      "danger",
    );
  }
}

async function handlePasswordReset(event) {
  event.preventDefault();
  if (!supabaseClient) {
    setAuthConfigStatus(
      "Configure Supabase before requesting a password reset.",
      true,
    );
    return;
  }
  const email = document.getElementById("auth-email").value.trim();
  if (!email) {
    showNotification(
      "Enter your email address first, then select Forgot password.",
      "warning",
    );
    document.getElementById("auth-email").focus();
    return;
  }
  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
    showNotification(
      "If an account exists for that email, password reset instructions have been sent.",
      "success",
    );
  } catch (error) {
    showNotification(
      error.message || "Password reset could not be requested.",
      "danger",
    );
  }
}

async function handleLogout() {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    showNotification(`Could not sign out: ${error.message}`, "danger");
    return;
  }
  showNotification("Logged out of STIPS.", "info");
}

function hasInventoryAccess() {
  return Boolean(
    AppState.currentUser &&
    (AppState.currentUser.role === "staff" ||
      AppState.currentUser.role === "admin"),
  );
}

function isCurrentUserAdmin() {
  return Boolean(AppState.currentUser && AppState.currentUser.role === "admin");
}

function syncUserProfileUI() {
  const user = AppState.currentUser;
  const roleBadge = document.getElementById("user-display-role");
  const inventoryAccess = hasInventoryAccess();
  document.getElementById("nav-inventory").hidden = !inventoryAccess;
  document.getElementById("footer-inventory-link").hidden = !inventoryAccess;
  document.getElementById("nav-accounts").hidden = !isCurrentUserAdmin();
  document.getElementById("footer-accounts-link").hidden =
    !isCurrentUserAdmin();
  updateMiniCalendar();
  if (!user) {
    document.getElementById("user-display-name").textContent = "Signed out";
    document.getElementById("user-display-id").textContent = "";
    document.getElementById("user-display-section").textContent = "";
    roleBadge.textContent = "Not signed in";
    roleBadge.className = "badge badge-blue";
    document.querySelectorAll(".student-avatar").forEach((el) => {
      el.textContent = "ST";
    });
    return;
  }

  document.getElementById("user-display-name").textContent = user.name;
  document.getElementById("user-display-id").textContent = user.id;
  document.getElementById("user-display-section").textContent = user.section;

  const roleLabels = {
    student: "Student",
    staff: "Proware Staff",
    admin: "Administrator",
  };
  roleBadge.textContent = roleLabels[user.role] || "Account";
  roleBadge.className =
    user.role === "student" ? "badge badge-blue" : "badge badge-gold";

  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.querySelectorAll(".student-avatar").forEach((el) => {
    el.innerText = initials;
  });
}

function setAdminAccountsStatus(message, isError = false) {
  const status = document.getElementById("admin-accounts-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function renderAdminAccountsSkeleton(body) {
  const fragment = document.createDocumentFragment();
  for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
    const row = document.createElement("tr");
    row.className = "admin-account-skeleton-row";
    row.setAttribute("aria-hidden", "true");
    for (let cellIndex = 0; cellIndex < 6; cellIndex += 1) {
      const cell = document.createElement("td");
      const line = document.createElement("span");
      line.className = "skeleton-line";
      cell.appendChild(line);
      row.appendChild(cell);
    }
    fragment.appendChild(row);
  }
  body.replaceChildren(fragment);
}

async function loadAdminAccounts() {
  const body = document.getElementById("admin-accounts-body");
  if (!body) return;
  if (!isCurrentUserAdmin() || !supabaseClient) {
    setAdminAccountsStatus(
      "You do not have permission to view these accounts.",
      true,
    );
    body.replaceChildren();
    body.setAttribute("aria-busy", "false");
    return;
  }

  setAdminAccountsStatus("Loading accounts...");
  body.setAttribute("aria-busy", "true");
  renderAdminAccountsSkeleton(body);
  try {
    const { data: profiles, error } = await supabaseClient
      .from("profiles")
      .select("id,email,full_name,student_id,role,is_active")
      .order("created_at", { ascending: false });
    if (error) throw error;

    if (!profiles.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.textContent = "No accounts found.";
      row.appendChild(cell);
      body.appendChild(row);
      setAdminAccountsStatus("No registered accounts.");
      body.setAttribute("aria-busy", "false");
      return;
    }

    const rows = document.createDocumentFragment();
    profiles.forEach((profile) => {
      const row = document.createElement("tr");
      [
        profile.email || "—",
        profile.full_name || "—",
        profile.student_id || "—",
      ].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

      const roleCell = document.createElement("td");
      const roleSelect = document.createElement("select");
      roleSelect.className = "input-control admin-account-select";
      [
        ["student", "Student"],
        ["staff", "Proware Staff"],
        ["admin", "Administrator"],
      ].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        roleSelect.appendChild(option);
      });
      roleSelect.value = profile.role;
      roleCell.appendChild(roleSelect);
      row.appendChild(roleCell);

      const statusCell = document.createElement("td");
      const statusSelect = document.createElement("select");
      statusSelect.className = "input-control admin-account-select";
      [
        ["true", "Active"],
        ["false", "Suspended"],
      ].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        statusSelect.appendChild(option);
      });
      statusSelect.value = String(profile.is_active);
      statusCell.appendChild(statusSelect);
      row.appendChild(statusCell);

      const actionCell = document.createElement("td");
      const isSelf = profile.id === AppState.currentUser.authId;
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "btn btn-primary admin-account-save";
      saveButton.textContent = isSelf ? "You" : "Save";
      saveButton.disabled = isSelf;
      roleSelect.disabled = isSelf;
      statusSelect.disabled = isSelf;
      if (!isSelf) {
        saveButton.addEventListener("click", () => {
          updateAdminAccount(
            profile.id,
            roleSelect.value,
            statusSelect.value === "true",
          );
        });
      }
      actionCell.appendChild(saveButton);
      row.appendChild(actionCell);
      rows.appendChild(row);
    });
    body.replaceChildren(rows);
    setAdminAccountsStatus(
      `${profiles.length} account${profiles.length === 1 ? "" : "s"}.`,
    );
    body.setAttribute("aria-busy", "false");
  } catch (error) {
    setAdminAccountsStatus(`Could not load accounts: ${error.message}`, true);
    body.replaceChildren();
    body.setAttribute("aria-busy", "false");
  }
}

async function updateAdminAccount(profileId, role, isActive) {
  if (!isCurrentUserAdmin() || !supabaseClient) {
    setAdminAccountsStatus(
      "You do not have permission to update accounts.",
      true,
    );
    return;
  }
  setAdminAccountsStatus("Saving account changes...");
  try {
    const { error } = await supabaseClient.rpc("admin_update_profile", {
      p_target_user_id: profileId,
      p_role: role,
      p_is_active: isActive,
    });
    if (error) throw error;
    showNotification("Account access updated.", "success");
    await loadAdminAccounts();
  } catch (error) {
    setAdminAccountsStatus(`Could not update account: ${error.message}`, true);
  }
}

// Slideshow controls
let currentSlide = 0;
let slideInterval;
const reducedMotionPreference = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

function startSlideLoop() {
  clearInterval(slideInterval);
  slideInterval = undefined;
  if (reducedMotionPreference.matches) return;
  slideInterval = setInterval(() => {
    setSlide((currentSlide + 1) % 3);
  }, 15500);
}
if (reducedMotionPreference.addEventListener) {
  reducedMotionPreference.addEventListener("change", startSlideLoop);
} else {
  reducedMotionPreference.addListener(startSlideLoop);
}

function setSlide(index) {
  currentSlide = index;
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".slider-dot");

  slides.forEach((s) => s.classList.remove("active"));
  dots.forEach((d) => d.classList.remove("active"));

  if (slides[index]) slides[index].classList.add("active");
  if (dots[index]) dots[index].classList.add("active");
  startSlideLoop();
}

// Global search across stock items and FAQs
let activeGlobalSearchSuggestion = -1;
let skipGlobalSearchKeyup = false;

function handleGlobalSearch(event) {
  if (
    event.key === "ArrowDown" ||
    event.key === "ArrowUp" ||
    event.key === "Escape"
  )
    return;

  if (skipGlobalSearchKeyup) {
    skipGlobalSearchKeyup = false;
    return;
  }

  const query = event.target.value.toLowerCase().trim();
  AppState.selectedFilters.query = query;

  if (event.key === "Enter" && query) {
    hideGlobalSearchSuggestions();
    if (
      query.includes("size") ||
      query.includes("height") ||
      query.includes("fit")
    ) {
      switchPage("size-guide");
      return;
    }
    if (
      query.includes("help") ||
      query.includes("hour") ||
      query.includes("faq")
    ) {
      switchPage("help");
      document.getElementById("faq-search-input").value = query;
      handleFAQSearch(query);
      return;
    }
    switchPage("stock");
    return;
  }

  if (AppState.currentView === "stock") {
    renderStockProducts();
  } else if (AppState.currentView === "help") {
    document.getElementById("faq-search-input").value = event.target.value;
    handleFAQSearch(query);
  }

  renderGlobalSearchSuggestions(query);
}

function handleGlobalSearchKeydown(event) {
  const suggestions = document.getElementById("global-search-suggestions");
  const options = Array.from(suggestions.querySelectorAll('[role="option"]'));

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    if (suggestions.hidden || options.length === 0) return;
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    activeGlobalSearchSuggestion =
      activeGlobalSearchSuggestion < 0
        ? direction > 0
          ? 0
          : options.length - 1
        : (activeGlobalSearchSuggestion + direction + options.length) %
          options.length;
    options.forEach((option, index) => {
      const isActive = index === activeGlobalSearchSuggestion;
      option.classList.toggle("active", isActive);
      option.setAttribute("aria-selected", String(isActive));
    });
    const activeOption = options[activeGlobalSearchSuggestion];
    event.target.setAttribute("aria-activedescendant", activeOption.id);
    activeOption.scrollIntoView({ block: "nearest" });
    return;
  }

  if (event.key === "Escape") {
    hideGlobalSearchSuggestions();
    return;
  }

  if (
    event.key === "Enter" &&
    !suggestions.hidden &&
    activeGlobalSearchSuggestion >= 0
  ) {
    event.preventDefault();
    skipGlobalSearchKeyup = true;
    selectGlobalSearchSuggestion(
      options[activeGlobalSearchSuggestion].dataset.productId,
    );
  }
}

function renderGlobalSearchSuggestions(query) {
  const suggestions = document.getElementById("global-search-suggestions");
  const searchBar = suggestions.closest(".search-bar");
  suggestions.replaceChildren();
  activeGlobalSearchSuggestion = -1;

  if (!query) {
    hideGlobalSearchSuggestions();
    return;
  }

  const matchingProducts = PRODUCTS_DB.filter((product) =>
    productMatchesQuery(product, query),
  );
  if (matchingProducts.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "search-suggestion-empty";
    emptyMessage.textContent = "No matching Proware items";
    suggestions.appendChild(emptyMessage);
  } else {
    matchingProducts.forEach((product) => {
      const totalStock = getProductTotalStock(product);
      const option = document.createElement("button");
      option.type = "button";
      option.className = "search-suggestion";
      option.id = `global-search-option-${product.id}`;
      option.dataset.productId = product.id;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.addEventListener("click", () =>
        selectGlobalSearchSuggestion(product.id),
      );

      const details = document.createElement("span");
      details.className = "search-suggestion-details";
      const name = document.createElement("span");
      name.className = "search-suggestion-name";
      name.textContent = product.name;
      const category = document.createElement("span");
      category.className = "search-suggestion-category";
      category.textContent = `${product.gender} · ${product.category}`;
      details.append(name, category);

      const stock = document.createElement("span");
      stock.className = `search-suggestion-stock${totalStock === 0 ? " out-of-stock" : ""}`;
      stock.textContent =
        totalStock === 0 ? "Out of stock" : `${totalStock} pcs available`;

      option.append(details, stock);
      suggestions.appendChild(option);
    });
  }

  suggestions.hidden = false;
  searchBar.classList.add("has-suggestions");
  document
    .getElementById("global-search")
    .setAttribute("aria-expanded", "true");
}

function hideGlobalSearchSuggestions() {
  const suggestions = document.getElementById("global-search-suggestions");
  if (!suggestions) return;
  suggestions.hidden = true;
  suggestions.closest(".search-bar").classList.remove("has-suggestions");
  const input = document.getElementById("global-search");
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  activeGlobalSearchSuggestion = -1;
}

function productMatchesQuery(product, query) {
  const searchableText =
    `${product.name} ${product.desc} ${product.gender} ${product.category}`.toLowerCase();
  return searchableText.includes(query);
}

function selectGlobalSearchSuggestion(productId) {
  const product = PRODUCTS_DB.find((item) => item.id === productId);
  if (!product) return;

  AppState.selectedFilters = {
    category: "all",
    gender: "all",
    size: "all",
    status: "all",
    query: product.name.toLowerCase(),
  };
  document.getElementById("global-search").value = product.name;
  document.getElementById("stock-status-filter").value = "all";
  document
    .querySelectorAll(".category-btn, .gender-btn, .size-filter-btn")
    .forEach((button) => button.classList.remove("active"));
  document.querySelector(".category-btn").classList.add("active");
  document.querySelector(".gender-btn").classList.add("active");
  document.querySelector(".size-filter-btn").classList.add("active");

  hideGlobalSearchSuggestions();
  switchPage("stock");
  return;
  renderStockProducts();
  openProductModal(product.id);
}

// Home Summary Card (Live stock counts)
function renderHomeSummary() {
  let totalPieces = 0;
  let inStockItems = 0;
  let lowStockVariants = 0;
  let outStockVariants = 0;

  PRODUCTS_DB.forEach((prod) => {
    const total = getProductTotalStock(prod);
    totalPieces += total;
    if (total > 0) inStockItems++;

    Object.values(prod.sizes).forEach((qty) => {
      if (qty === 0) outStockVariants++;
      else if (qty <= LOW_STOCK_THRESHOLD) lowStockVariants++;
    });
  });

  document.getElementById("home-total-stock").innerText = `${totalPieces} pcs`;
  document.getElementById("home-instock-count").innerText =
    `${inStockItems} / ${PRODUCTS_DB.length}`;
  document.getElementById("home-lowstock-count").innerText =
    `${lowStockVariants} sizes`;
  document.getElementById("home-outstock-count").innerText =
    `${outStockVariants} sizes`;
}

const CALENDAR_EVENT_TYPES = {
  restock: "Inventory / Restock",
  arrival: "New Batch Arrival",
  closure: "Store Closed",
  other: "Other",
};

function getCalendarEventDateParts(dateValue) {
  if (typeof dateValue !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function getCalendarEventType(type) {
  return Object.prototype.hasOwnProperty.call(CALENDAR_EVENT_TYPES, type)
    ? type
    : "other";
}

function setCalendarManagerStatus(message, isError = false) {
  const status = document.getElementById("calendar-event-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
}

async function loadCalendarEvents() {
  const requestToken = ++calendarLoadToken;
  if (!supabaseClient || !AppState.currentUser) return;

  AppState.calendarLoading = true;
  AppState.calendarError = "";
  updateMiniCalendar();
  try {
    const { data, error } = await supabaseClient
      .from("calendar_events")
      .select("id,event_date,title,event_type,created_at")
      .order("event_date", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;
    if (requestToken !== calendarLoadToken) return;
    AppState.calendarEvents = Array.isArray(data) ? data : [];
  } catch (error) {
    if (requestToken !== calendarLoadToken) return;
    AppState.calendarEvents = [];
    AppState.calendarError = `Published dates could not be loaded: ${error.message}`;
  } finally {
    if (requestToken === calendarLoadToken) {
      AppState.calendarLoading = false;
      updateMiniCalendar();
    }
  }
}

async function saveCalendarEvent(event) {
  event.preventDefault();
  if (!hasInventoryAccess() || !supabaseClient) {
    setCalendarManagerStatus(
      "Only signed-in Proware Staff and Administrators can publish dates.",
      true,
    );
    return;
  }

  const dateValue = document.getElementById("calendar-event-date").value;
  const dateParts = getCalendarEventDateParts(dateValue);
  const title = document.getElementById("calendar-event-title").value.trim();
  const eventType = document.getElementById("calendar-event-type").value;
  if (
    !dateParts ||
    !title ||
    title.length > 120 ||
    !Object.prototype.hasOwnProperty.call(CALENDAR_EVENT_TYPES, eventType)
  ) {
    setCalendarManagerStatus(
      "Enter a valid date, event name, and event type.",
      true,
    );
    return;
  }

  const submitButton = document.getElementById("calendar-event-submit");
  submitButton.disabled = true;
  setCalendarManagerStatus("Publishing date...");
  try {
    const { error } = await supabaseClient
      .from("calendar_events")
      .insert({ event_date: dateValue, title, event_type: eventType });
    if (error) throw error;

    AppState.calendarDate.year = dateParts.year;
    AppState.calendarDate.month = dateParts.month - 1;
    document.getElementById("calendar-event-form").reset();
    setCalendarManagerStatus("Date published for students.");
    await loadCalendarEvents();
    showNotification("Schedule date published.", "success");
  } catch (error) {
    setCalendarManagerStatus(`Could not publish date: ${error.message}`, true);
    showNotification("The schedule date could not be published.", "danger");
  } finally {
    submitButton.disabled = false;
  }
}

async function deleteCalendarEvent(eventId) {
  if (!hasInventoryAccess() || !supabaseClient) {
    setCalendarManagerStatus(
      "Only signed-in Proware Staff and Administrators can remove dates.",
      true,
    );
    return;
  }
  const calendarEvent = AppState.calendarEvents.find(
    (item) => item.id === eventId,
  );
  if (!calendarEvent) return;
  if (
    !window.confirm(
      `Remove "${calendarEvent.title}" from the published schedule?`,
    )
  )
    return;

  setCalendarManagerStatus("Removing date...");
  try {
    const { error } = await supabaseClient
      .from("calendar_events")
      .delete()
      .eq("id", eventId);
    if (error) throw error;
    setCalendarManagerStatus("Published date removed.");
    await loadCalendarEvents();
    showNotification("Schedule date removed.", "success");
  } catch (error) {
    setCalendarManagerStatus(`Could not remove date: ${error.message}`, true);
    showNotification("The schedule date could not be removed.", "danger");
  }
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
  const monthHeading = document.getElementById("mini-calendar-month");
  const grid = document.getElementById("mini-calendar-grid");
  const manager = document.getElementById("calendar-manager");
  if (!monthHeading || !grid) return;
  monthHeading.textContent = `${MONTH_NAMES[month]} ${year}`;
  if (manager) manager.hidden = !hasInventoryAccess();

  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];
  const dayLabelNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const cells = document.createDocumentFragment();
  dayLabels.forEach((label, index) => {
    const dayLabel = document.createElement("div");
    dayLabel.className = "calendar-day-label";
    dayLabel.textContent = label;
    dayLabel.setAttribute("aria-label", dayLabelNames[index]);
    cells.appendChild(dayLabel);
  });

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const eventsByDate = new Map();
  AppState.calendarEvents.forEach((calendarEvent) => {
    const dateParts = getCalendarEventDateParts(calendarEvent.event_date);
    if (!dateParts || dateParts.year !== year || dateParts.month !== month + 1)
      return;
    const events = eventsByDate.get(dateParts.day) || [];
    events.push(calendarEvent);
    eventsByDate.set(dateParts.day, events);
  });

  for (let i = 0; i < firstDayIndex; i++) {
    const emptyDay = document.createElement("div");
    emptyDay.className = "calendar-day empty";
    emptyDay.setAttribute("aria-hidden", "true");
    cells.appendChild(emptyDay);
  }

  const today = new Date();
  for (let d = 1; d <= totalDays; d++) {
    const dayEvents = eventsByDate.get(d) || [];
    const day = document.createElement("div");
    const eventTypes = new Set(
      dayEvents.map((item) => getCalendarEventType(item.event_type)),
    );
    day.className = "calendar-day";
    if (eventTypes.has("restock")) day.classList.add("active-deadline");
    if (eventTypes.has("arrival")) day.classList.add("active-payment");
    if (eventTypes.has("closure")) day.classList.add("active-closure");
    if (eventTypes.has("other")) day.classList.add("active-other");
    if (
      today.getDate() === d &&
      today.getMonth() === month &&
      today.getFullYear() === year
    ) {
      day.classList.add("today");
    }
    day.textContent = String(d);
    const localDate = new Date(year, month, d);
    const dateLabel = localDate.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    if (dayEvents.length) {
      const eventSummary = dayEvents.map((item) => item.title).join("; ");
      day.title = eventSummary;
      day.setAttribute("aria-label", `${dateLabel}. ${eventSummary}`);
    } else {
      day.setAttribute("aria-label", dateLabel);
    }
    cells.appendChild(day);
  }
  grid.replaceChildren(cells);
  renderCalendarEventList();
}

function renderCalendarEventList() {
  const list = document.getElementById("calendar-event-list");
  const status = document.getElementById("calendar-events-status");
  if (!list || !status) return;

  const monthEvents = AppState.calendarEvents.filter((calendarEvent) => {
    const dateParts = getCalendarEventDateParts(calendarEvent.event_date);
    return (
      dateParts &&
      dateParts.year === AppState.calendarDate.year &&
      dateParts.month === AppState.calendarDate.month + 1
    );
  });
  list.replaceChildren();

  if (AppState.calendarLoading) {
    status.textContent = "Loading published dates...";
  } else if (AppState.calendarError) {
    status.textContent = AppState.calendarError;
  } else {
    status.textContent = monthEvents.length
      ? `${monthEvents.length} date${monthEvents.length === 1 ? "" : "s"}`
      : "No dates published for this month.";
  }
  status.classList.toggle("error", Boolean(AppState.calendarError));

  monthEvents.forEach((calendarEvent) => {
    const dateParts = getCalendarEventDateParts(calendarEvent.event_date);
    const localDate = new Date(
      dateParts.year,
      dateParts.month - 1,
      dateParts.day,
    );
    const type = getCalendarEventType(calendarEvent.event_type);
    const row = document.createElement("div");
    row.className = `calendar-event-row type-${type}`;

    const date = document.createElement("time");
    date.className = "calendar-event-date";
    date.dateTime = calendarEvent.event_date;
    date.textContent = localDate.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    const details = document.createElement("div");
    details.className = "calendar-event-details";
    const title = document.createElement("strong");
    title.textContent = calendarEvent.title;
    const badge = document.createElement("span");
    badge.className = "calendar-event-badge";
    badge.textContent = CALENDAR_EVENT_TYPES[type];
    details.append(title, badge);
    row.append(date, details);

    if (hasInventoryAccess()) {
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "calendar-event-remove";
      removeButton.textContent = "Remove";
      removeButton.setAttribute(
        "aria-label",
        `Remove ${calendarEvent.title} on ${date.textContent}`,
      );
      removeButton.addEventListener("click", () =>
        deleteCalendarEvent(calendarEvent.id),
      );
      row.appendChild(removeButton);
    }
    list.appendChild(row);
  });
}

// Render Featured items on Home
function renderHomeFeaturedProducts() {
  const container = document.getElementById("home-featured-grid");
  container.innerHTML = "";

  PRODUCTS_DB.filter(
    (prod, index) =>
      index < 4 || prod.category === "pe-shirts" || prod.category === "pe-pants",
  ).forEach((prod) => {
    container.innerHTML += makeProductCardHtml(prod);
  });
}

// Render filtered items on Stock Checker page
function renderStockProducts() {
  const container = document.getElementById("stock-products-grid");
  container.innerHTML = "";

  const f = AppState.selectedFilters;
  const filtered = PRODUCTS_DB.filter((prod) => {
    if (f.category !== "all" && prod.category !== f.category) return false;
    if (f.gender !== "all" && prod.gender !== f.gender) return false;
    if (f.size !== "all" && !(f.size in prod.sizes)) return false;

    const statusInfo = getProductDisplayStatus(prod, f.size);
    if (f.status !== "all" && statusInfo.key !== f.status) return false;

    if (f.query && !productMatchesQuery(prod, f.query)) return false;
    return true;
  });

  document.getElementById("stock-results-count").innerText =
    `Showing ${filtered.length} items`;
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

  filtered.forEach((prod) => {
    container.innerHTML += makeProductCardHtml(prod);
  });
}

// Build product card HTML for stock checking
function makeProductCardHtml(prod) {
  const isSaved = AppState.savedItems.includes(prod.id);
  const heartClass = isSaved
    ? "wishlist-heart-btn active"
    : "wishlist-heart-btn";
  const statusInfo = getProductDisplayStatus(
    prod,
    AppState.selectedFilters.size,
  );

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
  const categories = [
    "uniforms",
    "neckties",
    "pants",
    "shirts",
    "pe-shirts",
    "pe-pants",
  ];
  const allEl = document.getElementById("cat-cnt-all");
  if (allEl) allEl.innerText = PRODUCTS_DB.length;

  categories.forEach((cat) => {
    const el = document.getElementById(`cat-cnt-${cat}`);
    if (el) el.innerText = PRODUCTS_DB.filter((p) => p.category === cat).length;
  });
}

// Stock Checker filters
function filterByCategory(cat, element) {
  AppState.selectedFilters.category = cat;
  document
    .querySelectorAll(".category-btn")
    .forEach((b) => b.classList.remove("active"));
  if (element) element.classList.add("active");
  renderStockProducts();
}

function filterByGender(gender, element) {
  AppState.selectedFilters.gender = gender;
  document
    .querySelectorAll(".gender-btn")
    .forEach((b) => b.classList.remove("active"));
  if (element) element.classList.add("active");
  renderStockProducts();
}

function filterBySize(size, element) {
  AppState.selectedFilters.size = size;
  document
    .querySelectorAll(".size-filter-btn")
    .forEach((b) => b.classList.remove("active"));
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
    query: "",
  };

  const searchInput = document.getElementById("global-search");
  if (searchInput) searchInput.value = "";
  const statusSelect = document.getElementById("stock-status-filter");
  if (statusSelect) statusSelect.value = "all";

  document
    .querySelectorAll(".category-btn")
    .forEach((b, i) => b.classList.toggle("active", i === 0));
  document
    .querySelectorAll(".gender-btn")
    .forEach((b, i) => b.classList.toggle("active", i === 0));
  document
    .querySelectorAll(".size-filter-btn")
    .forEach((b, i) => b.classList.toggle("active", i === 0));

  renderStockProducts();
}

// Product Details Modal
function openProductModal(prodId) {
  const prod = PRODUCTS_DB.find((p) => p.id === prodId);
  if (!prod) return;

  AppState.popupProductId = prod.id;
  const sizeKeys = Object.keys(prod.sizes);
  AppState.popupSelectedSize = sizeKeys.includes("M") ? "M" : sizeKeys[0];

  document.getElementById("popup-product-img").innerHTML =
    getProductImageMarkup(prod);
  document.getElementById("popup-product-cat").innerText = prod.category;
  document.getElementById("popup-product-gender").innerText = prod.gender;
  document.getElementById("popup-product-name").innerText = prod.name;
  document.getElementById("popup-product-desc").innerText = prod.desc;

  // Build size selector buttons
  const sizesContainer = document.getElementById("popup-size-options");
  sizesContainer.innerHTML = "";
  sizeKeys.forEach((sz) => {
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

  const modal = document.getElementById("product-details-modal");
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

function closeProductModal() {
  const modal = document.getElementById("product-details-modal");
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  AppState.popupProductId = null;
}

function handleModalBackdropClick(event, modalId) {
  if (event.target.id === modalId) {
    closeProductModal();
  }
}

function selectPopupSize(size, buttonEl) {
  AppState.popupSelectedSize = size;
  document
    .querySelectorAll("#popup-size-options .size-btn")
    .forEach((b) => b.classList.remove("active"));
  if (buttonEl) buttonEl.classList.add("active");
  updatePopupSizeStockDisplay();
}

function updatePopupSizeStockDisplay() {
  const prod = PRODUCTS_DB.find((p) => p.id === AppState.popupProductId);
  if (!prod) return;

  const size = AppState.popupSelectedSize;
  const qty = prod.sizes[size] || 0;
  const info = getStockStatusInfo(qty);

  document.getElementById("popup-selected-size-stock").innerText =
    `${size} - ${qty} pcs`;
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

  localStorage.setItem(
    "stips_saved_items",
    JSON.stringify(AppState.savedItems),
  );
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

  AppState.savedItems.forEach((id) => {
    const prod = PRODUCTS_DB.find((p) => p.id === id);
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
  document.getElementById("rec-height-ft").innerText =
    `Approx. ${feet}'${inches}"`;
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

  const recommendedSize =
    sizesOrder[Math.min(sizesOrder.length - 1, Math.max(0, finalIndex))];

  // Match products from selected category & gender
  const matchingProducts = PRODUCTS_DB.filter((prod) => {
    if (prod.category !== category) return false;
    if (
      prod.gender !== "Unisex" &&
      gender !== "Unisex" &&
      prod.gender !== gender
    )
      return false;
    return true;
  });

  const matchesHtml = matchingProducts
    .map((prod) => {
      const availableQty = prod.sizes[recommendedSize];
      const qtyDisplay = availableQty === undefined ? 0 : availableQty;
      const info = getStockStatusInfo(qtyDisplay);

      return `
            <div class="size-rec-stock-match flex justify-between align-center" style="padding: 0.65rem 0.85rem; border:1px solid var(--border-color); border-radius:var(--radius-sm); margin-top:0.5rem;">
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
    })
    .join("");

  const resultBox = document.getElementById("size-rec-result");
  resultBox.innerHTML = `
        <div>
            <span class="badge badge-gold" style="margin-bottom: 0.75rem;">RECOMMENDED SIZE</span>
            <div class="flex align-center gap-3">
                <div class="size-rec-badge">${recommendedSize}</div>
                <div>
                    <h3 style="color: var(--sti-blue-text); margin-bottom: 0.25rem;">Size ${recommendedSize} (${fit === "loose" ? "Relaxed Fit" : "Regular Fit"})</h3>
                    <p style="font-size: 0.88rem; color: var(--text-secondary);">
                        Based on ${height} cm height and ${weight} kg weight for ${gender} sizing.
                    </p>
                </div>
            </div>

            <div style="margin-top: 1.25rem;">
                <h4 style="font-size: 0.9rem; color: var(--sti-blue-text); margin-bottom: 0.25rem;">Live Stock for Size ${recommendedSize}</h4>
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

  PRODUCTS_DB.forEach((prod) => {
    Object.entries(prod.sizes).forEach(([sz, qty]) => {
      totalUnits += qty;
      if (qty === 0) outAlerts.push(`${prod.name} (${sz})`);
      else if (qty <= LOW_STOCK_THRESHOLD)
        lowAlerts.push(`${prod.name} (${sz}: ${qty})`);
    });
  });

  reminderBox.innerHTML = `
        <div class="flex justify-between align-center wrap gap-2">
            <div>
                <h4 style="color: var(--sti-blue-text); margin-bottom: 0.25rem;">Staff Stock Update Reminder (${reportPeriod} View)</h4>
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
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--sti-blue-text);">${PRODUCTS_DB.length}</div>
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
  PRODUCTS_DB.forEach((prod) => {
    const total = getProductTotalStock(prod);
    const sizeControlsHtml = Object.entries(prod.sizes)
      .map(
        ([sz, qty]) => `
            <div class="stock-stepper">
                <span style="font-size:0.78rem; font-weight:700; color:var(--sti-blue-text); min-width:26px;">${sz}</span>
                <button type="button" class="stock-stepper-btn" aria-label="Decrease ${prod.name} ${sz} stock" ${qty === 0 ? "disabled" : ""} onclick="updateProductSizeStock('${prod.id}', '${sz}', ${qty - 1})">-</button>
                <input type="number" class="stock-stepper-input" min="0" step="1" value="${qty}" aria-label="${prod.name} ${sz} stock quantity" onchange="updateProductSizeStock('${prod.id}', '${sz}', this.value)">
                <button type="button" class="stock-stepper-btn" onclick="updateProductSizeStock('${prod.id}', '${sz}', ${qty + 1})">+</button>
            </div>
        `,
      )
      .join("");

    listContainer.innerHTML += `
            <div class="inventory-row">
                <div class="inventory-thumb">${getProductImageMarkup(prod)}</div>
                <div>
                    <div>
                        <h4 style="font-size: 1rem; color: var(--sti-blue-text);">${prod.name}</h4>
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

async function updateProductSizeStock(prodId, sizeKey, newValue) {
  const prod = PRODUCTS_DB.find((p) => p.id === prodId);
  if (!prod || !Object.prototype.hasOwnProperty.call(prod.sizes, sizeKey))
    return;

  const enteredValue = String(newValue).trim();
  const cleanQty = enteredValue === "" ? NaN : Number(enteredValue);
  if (!Number.isSafeInteger(cleanQty) || cleanQty < 0) {
    showNotification(
      "Enter a whole-number stock quantity of 0 or more.",
      "warning",
    );
    renderInventoryManager();
    return;
  }
  if (!hasInventoryAccess() || !inventoryLoaded || !supabaseClient) {
    showNotification(
      "Stock changes are unavailable until shared inventory is connected.",
      "danger",
    );
    renderInventoryManager();
    return;
  }

  const previousQty = prod.sizes[sizeKey];
  if (cleanQty === previousQty) return;
  prod.sizes[sizeKey] = cleanQty;

  renderHomeSummary();
  renderHomeFeaturedProducts();
  renderStockProducts();
  renderInventoryManager();
  if (AppState.popupProductId === prodId) updatePopupSizeStockDisplay();

  try {
    const { error } = await supabaseClient.from("inventory_sizes").upsert(
      {
        product_id: prodId,
        size: sizeKey,
        quantity: cleanQty,
        updated_by: AppState.currentUser.authId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "product_id,size" },
    );
    if (error) throw error;
  } catch (error) {
    if (prod.sizes[sizeKey] === cleanQty) prod.sizes[sizeKey] = previousQty;
    renderHomeSummary();
    renderHomeFeaturedProducts();
    renderStockProducts();
    renderInventoryManager();
    if (AppState.popupProductId === prodId) updatePopupSizeStockDisplay();
    showNotification(`Could not save shared stock: ${error.message}`, "danger");
    return;
  }

  try {
    saveInventoryToStorage();
  } catch (error) {
    console.warn("Could not cache saved inventory locally:", error);
    showNotification(
      "Stock was saved, but could not be cached on this device.",
      "warning",
    );
  }
  if (cleanQty <= LOW_STOCK_THRESHOLD) {
    pushNotification(
      `Stock Alert: ${prod.name} (${sizeKey}) updated to ${cleanQty} pcs.`,
    );
  }
}

async function resetAllStockDefaults() {
  if (!hasInventoryAccess() || !inventoryLoaded || !supabaseClient) {
    showNotification(
      "Stock changes are unavailable until shared inventory is connected.",
      "danger",
    );
    return;
  }
  if (
    !window.confirm(
      "Reset shared stock counts for all Proware items to their defaults?",
    )
  )
    return;

  const previousProducts = PRODUCTS_DB;
  const defaultProducts = cloneProducts(DEFAULT_PRODUCTS);
  const rows = defaultProducts.flatMap((product) =>
    Object.entries(product.sizes).map(([size, quantity]) => ({
      product_id: product.id,
      size,
      quantity,
      updated_by: AppState.currentUser.authId,
      updated_at: new Date().toISOString(),
    })),
  );
  PRODUCTS_DB = defaultProducts;
  renderAllViews();
  if (AppState.popupProductId) updatePopupSizeStockDisplay();

  try {
    const { error } = await supabaseClient
      .from("inventory_sizes")
      .upsert(rows, { onConflict: "product_id,size" });
    if (error) throw error;
  } catch (error) {
    PRODUCTS_DB = previousProducts;
    renderAllViews();
    if (AppState.popupProductId) updatePopupSizeStockDisplay();
    showNotification(
      `Could not reset shared stock: ${error.message}`,
      "danger",
    );
    return;
  }

  try {
    saveInventoryToStorage();
  } catch (error) {
    console.warn("Could not cache reset inventory locally:", error);
    showNotification(
      "Stock was reset, but could not be cached on this device.",
      "warning",
    );
  }
  showNotification("Shared stock counts were reset to defaults.", "info");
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
  document
    .querySelectorAll(".faq-item")
    .forEach((el) => el.classList.remove("active"));
  if (!isActive) item.classList.add("active");
}

function handleFAQSearch(val) {
  const query = val.toLowerCase().trim();
  FAQS_DB.forEach((faq, idx) => {
    const item = document.getElementById(`faq-${idx}`);
    if (!item) return;

    if (
      faq.q.toLowerCase().includes(query) ||
      faq.a.toLowerCase().includes(query)
    ) {
      item.style.display = "block";
      item.classList.toggle("active", query.length > 2);
    } else {
      item.style.display = "none";
    }
  });
}

// Header Dropdown Panels
function toggleDropdown(panelId) {
  const panels = [
    "dropdown-notifications",
    "dropdown-saved",
    "dropdown-profile",
  ];
  let openedNotifications = false;
  panels.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isOpen = id === panelId && !el.classList.contains("active");
    el.classList.toggle("active", isOpen);
    el.setAttribute("aria-hidden", String(!isOpen));
    const button = document.querySelector(`[aria-controls="${id}"]`);
    if (button) button.setAttribute("aria-expanded", String(isOpen));
    if (id === "dropdown-notifications" && isOpen) openedNotifications = true;
  });

  const hasOpenPanel = panels.some((id) => {
    const panel = document.getElementById(id);
    return panel && panel.classList.contains("active");
  });
  document.body.classList.toggle("dropdown-open", hasOpenPanel);
  if (openedNotifications) markNotificationsRead();
}

window.addEventListener("click", (event) => {
  if (!event.target.closest(".search-bar")) {
    hideGlobalSearchSuggestions();
  }
  if (
    !event.target.closest(".nav-actions") &&
    !event.target.closest(".header-dropdown-panel")
  ) {
    toggleDropdown();
  }
});

// Notifications Panel
function renderNotifications() {
  const list = document.getElementById("notifications-list");
  const dot = document.getElementById("noti-dot");
  if (!list || !dot) return;
  const unreadCount = AppState.notifications.filter(
    (noti) => noti.read !== true,
  ).length;
  const toggle = document.getElementById("notification-toggle");
  dot.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
  dot.hidden = unreadCount === 0;
  if (toggle) {
    toggle.setAttribute(
      "aria-label",
      unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications",
    );
  }
  list.replaceChildren();

  if (AppState.notifications.length === 0) {
    const empty = document.createElement("div");
    empty.className = "notification-empty";
    empty.textContent = "No notifications yet. You're all caught up.";
    list.appendChild(empty);
    return;
  }

  AppState.notifications.forEach((noti) => {
    const item = document.createElement("div");
    item.className = `dropdown-item-row notification-item${noti.read === true ? "" : " is-unread"}`;
    const marker = document.createElement("span");
    marker.className = "notification-marker";
    marker.setAttribute("aria-hidden", "true");
    const meta = document.createElement("div");
    meta.className = "dropdown-item-meta";
    const message = document.createElement("p");
    message.className = "notification-message";
    message.textContent = noti.text;
    const date = document.createElement("span");
    date.className = "notification-date";
    date.textContent = noti.date;
    meta.append(message, date);
    item.append(marker, meta);
    list.appendChild(item);
  });
}

function pushNotification(text) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  AppState.notifications.unshift({
    id: `not-${Date.now()}`,
    date: timeStr,
    text,
    read: false,
  });
  if (AppState.notifications.length > 10) AppState.notifications.pop();
  localStorage.setItem(
    "stips_notifications",
    JSON.stringify(AppState.notifications),
  );
  renderNotifications();
}

function clearNotifications() {
  AppState.notifications = [];
  localStorage.setItem("stips_notifications", JSON.stringify([]));
  renderNotifications();
}

function markNotificationsRead() {
  const hasUnread = AppState.notifications.some((noti) => noti.read !== true);
  if (!hasUnread) return;
  AppState.notifications = AppState.notifications.map((noti) => ({
    ...noti,
    read: true,
  }));
  localStorage.setItem(
    "stips_notifications",
    JSON.stringify(AppState.notifications),
  );
  renderNotifications();
}

// Floating Toast Notification
const toastTimers = new WeakMap();

function dismissToast(toast) {
  const timer = toastTimers.get(toast);
  if (timer) window.clearTimeout(timer.id);
  toastTimers.delete(toast);
  if (toast.classList.contains("is-leaving")) return;
  toast.classList.remove("active");
  toast.classList.add("is-leaving");
  window.setTimeout(() => toast.remove(), 220);
}

function pauseToastDismissal(toast) {
  const timer = toastTimers.get(toast);
  if (!timer || timer.paused) return;
  window.clearTimeout(timer.id);
  timer.remaining = Math.max(
    0,
    timer.remaining - (Date.now() - timer.startedAt),
  );
  timer.paused = true;
  toast.classList.add("is-paused");
}

function resumeToastDismissal(toast) {
  const timer = toastTimers.get(toast);
  if (!timer || !timer.paused) return;
  timer.paused = false;
  timer.startedAt = Date.now();
  toast.classList.remove("is-paused");
  timer.id = window.setTimeout(() => {
    toastTimers.delete(toast);
    dismissToast(toast);
  }, timer.remaining);
}

function showNotification(message, type = "success") {
  const holder = document.getElementById("toast-holder");
  if (!holder) return;
  const allowedTypes = ["success", "warning", "danger", "info"];
  const toastType = allowedTypes.includes(type) ? type : "info";
  const toast = document.createElement("div");
  toast.className = `toast ${toastType}`;
  toast.setAttribute("role", toastType === "danger" ? "alert" : "status");
  toast.setAttribute(
    "aria-live",
    toastType === "danger" ? "assertive" : "polite",
  );
  toast.setAttribute("aria-atomic", "true");

  const toastContent = {
    success: { symbol: "✓", title: "Success" },
    warning: { symbol: "!", title: "Attention" },
    danger: { symbol: "×", title: "Action needed" },
    info: { symbol: "i", title: "Notice" },
  }[toastType];

  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = toastContent.symbol;

  const content = document.createElement("div");
  content.className = "toast-content";
  const title = document.createElement("strong");
  title.className = "toast-title";
  title.textContent = toastContent.title;
  const text = document.createElement("span");
  text.className = "toast-message";
  text.textContent = message;
  content.append(title, text);

  const close = document.createElement("button");
  close.type = "button";
  close.className = "toast-close";
  close.setAttribute("aria-label", "Dismiss notification");
  close.textContent = "×";
  close.addEventListener("click", () => dismissToast(toast));

  const progress = document.createElement("span");
  progress.className = "toast-progress";
  progress.setAttribute("aria-hidden", "true");
  toast.style.setProperty(
    "--toast-duration",
    toastType === "danger" ? "8s" : "5s",
  );
  toast.append(icon, content, close, progress);

  const activeToasts = holder.querySelectorAll(".toast:not(.is-leaving)");
  if (activeToasts.length >= 4) dismissToast(activeToasts[0]);

  holder.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("active"));
  const duration = toastType === "danger" ? 8000 : 5000;
  const timer = {
    id: null,
    remaining: duration,
    startedAt: Date.now(),
    paused: false,
  };
  timer.id = window.setTimeout(() => {
    toastTimers.delete(toast);
    dismissToast(toast);
  }, duration);
  toastTimers.set(toast, timer);
  toast.addEventListener("pointerenter", () => pauseToastDismissal(toast));
  toast.addEventListener("pointerleave", () => {
    if (!toast.contains(document.activeElement)) resumeToastDismissal(toast);
  });
  toast.addEventListener("focusin", () => pauseToastDismissal(toast));
  toast.addEventListener("focusout", () =>
    requestAnimationFrame(() => {
      if (!toast.matches(":hover") && !toast.contains(document.activeElement)) {
        resumeToastDismissal(toast);
      }
    }),
  );
}
