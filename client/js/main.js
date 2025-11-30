// client/js/main.js

// API Base URL
const API_URL = "http://localhost:3000/api";

// Modal references
let messageModal;
let modalIcon;
let modalMessage;

// ==== MODAL ====
function initModal() {
  const modalElement = document.getElementById("messageModal");
  if (modalElement) {
    messageModal = new bootstrap.Modal(modalElement);
    modalIcon = document.getElementById("modalIcon");
    modalMessage = document.getElementById("modalMessage");
  }
}

// Unified modal popup
function showModal(title, content, type = "success", callback = null) {
  if (!messageModal) initModal();
  if (!modalIcon || !modalMessage) {
    console.error("messageModal elements not found in DOM");
    alert(`${title}\n\n${content}`);
    if (callback) callback();
    return;
  }

  modalIcon.className =
    type === "error"
      ? "bi bi-x-circle text-danger fs-1"
      : type === "warning"
      ? "bi bi-exclamation-triangle text-warning fs-1"
      : "bi bi-check-circle text-success fs-1";

  modalMessage.innerHTML = `<strong>${title}</strong><br>${content}`;
  messageModal.show();

  const timeout = setTimeout(() => {
    messageModal.hide();
    if (callback) callback();
  }, type === "error" ? 5000 : 2500);

  const modalElement = document.getElementById("messageModal");
  modalElement.addEventListener(
    "hidden.bs.modal",
    () => {
      clearTimeout(timeout);
      if (callback) callback();
    },
    { once: true }
  );
}

// ==== JWT / TOKEN ====
function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch (e) {
    console.error("parseJwt failed:", e);
    return null;
  }
}

// Using scheme A: localStorage = token, sessionStorage = sessionToken
function getToken() {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("sessionToken")
  );
}

function storeToken(token, remember) {
  if (remember) {
    localStorage.setItem("token", token);
    sessionStorage.removeItem("sessionToken");
  } else {
    sessionStorage.setItem("sessionToken", token);
    localStorage.removeItem("token");
  }
}

function logout() {
  localStorage.removeItem("token");
  sessionStorage.removeItem("sessionToken");
}

// Redirect helper
function redirectToLogin(msg) {
  showModal("Login Required", msg, "error", () => {
    // Here we assume all protected pages are under /client/pages/**
    window.location.href = "/client/pages/login/login.html";
  });
  return null;
}

// Validate token + optional role
function validateToken(expectedRole = null) {
  const token = getToken();
  if (!token) return redirectToLogin("Please log in");

  const decoded = parseJwt(token);
  if (!decoded) return redirectToLogin("Invalid session — please login again");

  const now = Date.now() / 1000;
  if (decoded.exp < now) {
    logout();
    return redirectToLogin("Session expired — please login again");
  }

  if (expectedRole && decoded.role !== expectedRole) {
    return redirectToLogin("Access denied — incorrect role");
  }

  return decoded;
}

// ==== LOGOUT BUTTON ====
function setupLogout(buttonId) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  btn.addEventListener("click", () => {
    logout();
    showModal(
      "Logged Out",
      "You have logged out successfully.",
      "success",
      () => {
        window.location.href = "/client/pages/login/login.html";
      }
    );
  });
}

// ==== API WRAPPER ====
async function apiRequest(
  url,
  method = "GET",
  data = null,
  requiresAuth = true
) {
  try {
    const headers = { "Content-Type": "application/json" };

    if (requiresAuth) {
      const token = getToken();
      if (!token) return redirectToLogin("Please login first");
      headers.Authorization = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (data && ["POST", "PUT", "PATCH"].includes(method)) {
      options.body = JSON.stringify(data);
    }

    const res = await fetch(url, options);
    const result = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 401) {
        logout();
        return redirectToLogin("Session expired — please login again");
      }
      throw new Error(result.message || `Request failed (${res.status})`);
    }

    return result;
  } catch (err) {
    console.error("apiRequest error:", err);
    showModal("Error", err.message, "error");
    throw err;
  }
}

// ==== AUTO REDIRECT AFTER LOGIN (only effective on auth pages)====
function checkLoginStatus() {
  const token = getToken();
  if (!token) return;

  const decoded = parseJwt(token);
  if (!decoded?.role) return;

  // Use absolute paths to avoid misalignment of relative paths under /client/pages/login/login.html
  const rolePage = {
    student: "/client/pages/student/student.html",
    supervisor: "/client/pages/supervisor/supervisor.html",
    coordinator: "/client/pages/coordinator/coordinator.html",
  };

  const current = window.location.pathname;
  const authPages = [
    "login.html",
    "register.html",
    "forgot-password.html",
    "reset-password.html",
  ];

  if (authPages.some((p) => current.includes(p))) {
    window.location.href = rolePage[decoded.role] || "/client/index.html";
  }
}

// INIT
window.addEventListener("DOMContentLoaded", () => {
  initModal();
  checkLoginStatus();
});

function showModal(title, content, type = "success", callback = null) {
  if (!messageModal) initModal();

  if (!modalIcon || !modalMessage) {
    console.warn("Fallback to alert because Modal elements not found");
    alert(`${title}\n\n${content}`);
    if (callback) callback();
    return;
  }

  modalIcon.className =
    type === "error"
      ? "bi bi-x-circle text-danger fs-1"
      : type === "warning"
      ? "bi bi-exclamation-triangle text-warning fs-1"
      : "bi bi-check-circle text-success fs-1";

  modalMessage.innerHTML = `<strong>${title}</strong><br>${content}`;
  messageModal.show();

  const timeout = setTimeout(() => {
    messageModal.hide();
    if (callback) callback();
  }, type === "error" ? 5000 : 2500);

  const modalElement = document.getElementById("messageModal");
  modalElement.addEventListener(
    "hidden.bs.modal",
    () => {
      clearTimeout(timeout);
      if (callback) callback();
    },
    { once: true }
  );
}
