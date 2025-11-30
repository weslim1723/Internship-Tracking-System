// client/pages/student/js/student-edit-log.js

document.addEventListener("DOMContentLoaded", async () => {
  validateToken("student");

  const logId = getQueryParam("id");
  if (!logId) return showModal("Error", "Missing log ID.", "error");

  // Load log data
  try {
    const logs = await apiRequest(API_URL + "/logs", "GET");
    const log = logs.find(l => l.id == logId);

    if (!log) {
      return showModal("Error", "Log not found.", "error");
    }

    document.getElementById("title").value = log.title;
    document.getElementById("date").value = log.date;
    document.getElementById("content").value = log.content;

    document.getElementById("editLogForm").addEventListener("submit", (e) => saveEdit(e, logId));

  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load log.", "error");
  }
});

async function saveEdit(e, id) {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const date = document.getElementById("date").value;
  const content = document.getElementById("content").value.trim();

  try {
    await apiRequest(`${API_URL}/logs/${id}`, "PUT", { title, date, content });

    showModal("Success", "Log updated successfully!", "success", () => {
      window.location.href = "logbook.html";
    });

  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to update log.", "error");
  }
}
