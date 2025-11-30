document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  if (!form) return;

  const nameInput = document.getElementById("registerName");
  const usernameInput = document.getElementById("registerEmail");
  const passwordInput = document.getElementById("registerPassword");
  const confirmPasswordInput = document.getElementById("registerConfirmPassword");
  const roleSelect = document.getElementById("registerRole");

  const registerBtn = document.getElementById("registerBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();
    const role = roleSelect.value;

    if (!name || !username || !password || !confirmPassword || !role) {
      return showModal("Error", "All fields are required.", "error");
    }

    if (password !== confirmPassword) {
      return showModal("Error", "Passwords do not match.", "error");
    }

    try {
      registerBtn.disabled = true;
      registerBtn.textContent = "Processing...";

      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password, role }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      showModal("Success", "Account created successfully!", "success", () => {
        window.location.href = "login.html";
      });

    } catch (err) {
      showModal("Error", err.message, "error");
    } finally {
      registerBtn.disabled = false;
      registerBtn.textContent = "Register";
    }
    console.log("register.js Execution completed ✅");

  });
});
