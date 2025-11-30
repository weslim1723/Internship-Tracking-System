// client/pages/student/js/student-add-log.js

document.addEventListener("DOMContentLoaded", () => {
  validateToken("student");

  document.getElementById("addLogForm").addEventListener("submit", submitLog);
});

async function submitLog(e) {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const date = document.getElementById("date").value;
  const content = document.getElementById("content").value.trim();

  if (!title || !date || !content) {
    return showModal("Error", "All fields are required.", "error");
  }

  try {
    await apiRequest(`${API_URL}/logs`, "POST", { title, date, content });

    showModal("Success", "Log created successfully!", "success", () => {
      window.location.href = "logbook.html";
    });

  } catch (error) {
    console.error(error);
    showModal("Error", error.message || "Failed to create log", "error");
  }
}
