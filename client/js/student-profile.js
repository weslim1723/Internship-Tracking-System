// /client/js/student-profile.js

document.addEventListener("DOMContentLoaded", () => {
  const decoded = validateToken("student");
  if (!decoded) return;

  loadProfile();

  const form = document.getElementById("profileForm");
  form.addEventListener("submit", updateProfile);
});

// Load current profile info
// GET /api/students/profile
async function loadProfile() {
  try {
    const data = await apiRequest(`${API_URL}/students/profile`, "GET");

    document.getElementById("profileName").value = data.name || "";
    document.getElementById("profileEmail").value = data.username || "";

  } catch (err) {
    showModal("Error", err.message || "Failed to load profile.", "error");
  }
}

// Update profile
// PUT /api/students/profile
async function updateProfile(e) {
  e.preventDefault();

  const name = document.getElementById("profileName").value.trim();
  const username = document.getElementById("profileEmail").value.trim();

  if (!name) return showModal("Error", "Name is required.", "error");
  if (!validateEmail(username)) return showModal("Error", "Invalid email address.", "error");

  try {
    const body = { name, username };

    await apiRequest(`${API_URL}/students/profile`, "PUT", body);

    showModal("Success", "Profile updated successfully!", "success");

  } catch (err) {
    showModal("Error", err.message || "Failed to update profile.", "error");
  }
}
