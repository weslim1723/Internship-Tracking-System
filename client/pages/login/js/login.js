document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const usernameInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const rememberMe = document.getElementById("rememberMe");
  const loginBtn = document.getElementById("loginBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
      return showModal("Error", "Please fill all fields.", "error");
    }

    try {
      loginBtn.disabled = true;
      loginBtn.textContent = "Logging in...";

      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      storeToken(data.token, rememberMe.checked);

      showModal("Success", "Login successful!", "success", () => {
        const roles = {
          student: "/client/pages/student/student.html",
          supervisor: "/client/pages/supervisor/supervisor.html",
          coordinator: "/client/pages/coordinator/coordinator.html",
        };
        window.location.href = roles[data.role] || "/client/index.html";
      });

    } catch (err) {
      showModal("Error", err.message, "error");
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = "Login";
    }
  });
});
