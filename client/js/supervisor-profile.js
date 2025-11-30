// supervisor-profile.js

document.addEventListener("DOMContentLoaded", async () => {
  const decoded = validateToken("supervisor");
  if (!decoded) return;

  await loadProfile();

  document.getElementById("saveBtn").addEventListener("click", updateProfile);
});

// Load current profile info
async function loadProfile() {
  try {
    const decoded = parseJwt(getToken());

    document.getElementById("nameInput").value = decoded.name || "";
    document.getElementById("usernameInput").value = decoded.username || "";

  } catch (err) {
    console.error(err);
    showModal("Error", "Unable to load profile", "error");
  }
}

// Update profile
async function updateProfile() {
  const name = document.getElementById("nameInput").value.trim();
  const username = document.getElementById("usernameInput").value.trim();

  if (!name && !username) {
    showModal("Error", "Please fill at least one field.", "error");
    return;
  }

  try {
    await apiRequest(`${API_URL}/supervisor/profile`, "PUT", { name, username });

    showModal("Success", "Profile updated successfully!", "success", () => {
      // Refresh stored token user data → we must force logout and login
      showModal("Success", "Please login again to refresh your session.", "success", () => {
        logout();
        window.location.href = "../../pages/login/login.html";
      });
    });

  } catch (err) {
    console.error(err);
  }
}
