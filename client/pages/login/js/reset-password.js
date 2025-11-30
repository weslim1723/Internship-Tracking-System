// client/pages/login/js/reset-password.js

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("resetForm");
  const resetBtn = document.getElementById("resetBtn");

  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");

  // Token missing
  if (!token) {
    showModal("Invalid Link", "Your reset link is missing or invalid.", "error", () => {
      window.location.href = "login.html";
    });
    form.querySelectorAll("input, button").forEach((el) => (el.disabled = true));
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPassword = document.getElementById("newPassword").value.trim();
    const confirmPassword = document.getElementById("confirmPassword").value.trim();

    if (newPassword.length < 8) {
      return showModal("Error", "Password must be at least 8 characters.", "error");
    }

    if (newPassword !== confirmPassword) {
      return showModal("Error", "Passwords do not match.", "error");
    }

    try {
      resetBtn.disabled = true;
      resetBtn.textContent = "Resetting...";

      const res = await fetch(
        `${API_URL}/reset-password/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newPassword }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        return showModal("Error", data.message || "Failed to reset password.", "error");
      }

      showModal("Success", "Your password has been reset!", "success", () => {
        window.location.href = "login.html";
      });

    } catch (err) {
      console.error(err);
      showModal("Error", "Network error. Please try again.", "error");
    } finally {
      resetBtn.disabled = false;
      resetBtn.textContent = "Reset Password";
    }
  });
});
