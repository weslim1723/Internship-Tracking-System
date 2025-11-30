document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("forgotForm");
  if (!form) return;

  const emailInput = document.getElementById("email");
  const sendBtn = document.getElementById("sendLinkBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    if (!validateEmail(email)) {
      return showModal("Error", "Please enter a valid email.", "error");
    }

    try {
      sendBtn.disabled = true;
      sendBtn.textContent = "Sending...";

      await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email }),
      });

      showModal("Success", "If this email exists, a reset link has been sent.", "success", () => {
        window.location.href = "login.html";
      });

    } catch (err) {
      showModal("Error", "Network error. Please try again.", "error");
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = "Send Reset Link";
    }
  });
});
