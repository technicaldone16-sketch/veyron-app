window.addEventListener("load", function () {
  document.body.classList.add("app-loaded");
});
/* =========================================
   VEYRON GLOBAL APP ENGINE
========================================= */

// LOGIN SYSTEM

document.addEventListener("DOMContentLoaded", function () {

  const loginForm = document.getElementById("loginForm");

  if (loginForm) {

    loginForm.addEventListener("submit", function (e) {

      e.preventDefault();

      const username = document
        .getElementById("username")
        .value
        .trim();

      const password = document
        .getElementById("password")
        .value
        .trim();

      if (username === "admin" && password === "admin123") {

        localStorage.setItem("isLoggedIn", "true");

        window.location.href = "dashboard.html";

      } else {

        alert("Invalid username or password");

      }

    });

  }

});


/* =========================================
   PAGE PROTECTION
========================================= */

const currentPage = window.location.pathname;

const publicPages = [
  "/",
  "index.html"
];

const isLoggedIn = localStorage.getItem("isLoggedIn");

if (!publicPages.includes(currentPage)) {

  if (isLoggedIn !== "true") {

    window.location.href = "/index.html";

  }

}


/* =========================================
   LOGOUT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {

    logoutBtn.addEventListener("click", function (e) {

      e.preventDefault();

      localStorage.removeItem("isLoggedIn");

      window.location.href = "/index.html";

    });

  }

});


/* =========================================
   LOCAL STORAGE HELPERS
========================================= */

function getStorageData(key) {

  return JSON.parse(
    localStorage.getItem(key)
  ) || [];

}

function setStorageData(key, data) {

  localStorage.setItem(
    key,
    JSON.stringify(data)
  );

}


/* =========================================
   SETTINGS SAVE SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  const saveBtn = document.querySelector(".save-settings-btn");

  if (!saveBtn) return;

  loadShopSettings();

  saveBtn.addEventListener("click", function () {

    const shopData = {

      shopName:
        document.getElementById("shopName")?.value || "",

      shopPhone:
        document.getElementById("shopPhone")?.value || "",

      shopEmail:
        document.getElementById("shopEmail")?.value || "",

      shopAddress:
        document.getElementById("shopAddress")?.value || "",

      shopState:
        document.getElementById("shopState")?.value || ""

    };

    localStorage.setItem(
      "shopSettings",
      JSON.stringify(shopData)
    );

    alert("Settings saved successfully");

  });

});


/* =========================================
   LOAD SETTINGS
========================================= */

function loadShopSettings() {

  const data = JSON.parse(
    localStorage.getItem("shopSettings")
  );

  if (!data) return;

  if (document.getElementById("shopName")) {
    document.getElementById("shopName").value =
      data.shopName || "";
  }

  if (document.getElementById("shopPhone")) {
    document.getElementById("shopPhone").value =
      data.shopPhone || "";
  }

  if (document.getElementById("shopEmail")) {
    document.getElementById("shopEmail").value =
      data.shopEmail || "";
  }

  if (document.getElementById("shopAddress")) {
    document.getElementById("shopAddress").value =
      data.shopAddress || "";
  }

  if (document.getElementById("shopState")) {
    document.getElementById("shopState").value =
      data.shopState || "";
  }

}


/* =========================================
   FORMAT MONEY
========================================= */

function formatMoney(amount) {

  return "₹" + Number(amount || 0)
    .toLocaleString("en-IN");

}


/* =========================================
   GENERATE UNIQUE ID
========================================= */

function generateId(prefix = "INV") {

  return prefix + "-" + Date.now();

}


/* =========================================
   DATE FORMAT
========================================= */

function getTodayDate() {

  return new Date()
    .toLocaleDateString("en-IN");

}


/* =========================================
   PHONE CLEANER
========================================= */

function cleanPhone(phone) {

  return String(phone)
    .replace(/\D/g, "");

}


/* =========================================
   RESET FORM
========================================= */

function resetForm(formId) {

  const form = document.getElementById(formId);

  if (form) {
    form.reset();
  }

}


/* =========================================
   CLEAR HISTORY
========================================= */

function clearAllHistory() {

  const confirmDelete = confirm(
    "Are you sure you want to delete all customer history?"
  );

  if (!confirmDelete) return;

  localStorage.removeItem("serviceInvoices");

  localStorage.removeItem("retailInvoices");

  alert("All history cleared");

  location.reload();

}


/* =========================================
   CLEAR INVENTORY
========================================= */

function clearInventory() {

  const confirmDelete = confirm(
    "Delete all inventory items?"
  );

  if (!confirmDelete) return;

  localStorage.removeItem("inventoryItems");

  alert("Inventory cleared");

  location.reload();

}


/* =========================================
   PAGE READY LOG
========================================= */

console.log(
  "VEYRON Mobile Shop Manager Loaded Successfully"
);