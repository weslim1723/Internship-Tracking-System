// client/js/index.js

let guestModal;
let lastScrollTop = 0;

document.addEventListener("DOMContentLoaded", () => {
  // --- Auto redirect if already logged in ---
  // Use getToken + parseJwt in main.js
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("sessionToken");

  if (token) {
    const decoded = parseJwt(token);
    if (decoded?.role) {
      const rolePage = {
        student: "/client/pages/student/student.html",
        supervisor: "/client/pages/supervisor/supervisor.html",
        coordinator: "/client/pages/coordinator/coordinator.html",
      };
      window.location.href = rolePage[decoded.role] || "/client/index.html";
      return; // very important
    }
  }

  // --- Homepage features ---
  try {
    guestModal = new bootstrap.Modal(document.getElementById("guestModal"));

    window.addEventListener("scroll", handleNavbarScroll);
    initScrollAnimations();
    initSmoothScroll();

    setTimeout(() => {
      const hasSeen = localStorage.getItem("hasSeenGuestModal");
      if (!hasSeen && guestModal) {
        guestModal.show();
        localStorage.setItem("hasSeenGuestModal", "true");
      }
    }, 3000);
  } catch (e) {
    console.error("Homepage initialization error:", e);
  }
});

// Navbar scroll style change
function handleNavbarScroll() {
  const navbar = document.getElementById("mainNavbar");
  if (!navbar) return;

  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

  if (scrollTop > 50) {
    navbar.classList.remove("bg-transparent");
    navbar.classList.add("bg-dark", "shadow-sm");
  } else {
    navbar.classList.remove("bg-dark", "shadow-sm");
    navbar.classList.add("bg-transparent");
  }

  lastScrollTop = scrollTop;
}

// Scroll animations
function initScrollAnimations() {
  const animateElements = document.querySelectorAll(".animate-on-scroll");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fade-in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  animateElements.forEach((element) => observer.observe(element));
}

// Smooth scroll
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.getAttribute("href");
      if (targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const navbarHeight =
          document.getElementById("mainNavbar")?.offsetHeight || 0;
        const targetPosition =
          targetElement.getBoundingClientRect().top +
          window.pageYOffset -
          navbarHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });
      }
    });
  });
}

// Inject CSS animation styles
function injectAnimationStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .animate-on-scroll {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.6s ease-out, transform 0.6s ease-out;
    }
    .animate-fade-in {
      opacity: 1;
      transform: translateY(0);
    }
    .hero-section {
      min-height: 100vh;
      background: linear-gradient(rgba(0,0,0,.7), rgba(0,0,0,.7)), url('images/hero-bg.jpg');
      background-size: cover;
      background-position: center;
      background-attachment: fixed;
    }
    .btn-outline-white {
      border-color: white;
      color: white;
    }
    .btn-outline-white:hover {
      background-color: white;
      color: #000;
    }
  `;
  document.head.appendChild(style);
}
injectAnimationStyles();
