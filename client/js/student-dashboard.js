// client/pages/student/js/student-dashboard.js

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const user = validateToken("student");
    if (!user) return;

    const data = await apiRequest(`${API_URL}/students/dashboard`, "GET");

    document.getElementById("totalLogs").textContent = data.totalLogs;
    document.getElementById("approvedLogs").textContent = data.approvedLogs;
    document.getElementById("pendingLogs").textContent = data.pendingLogs;
    document.getElementById("rejectedLogs").textContent = data.rejectedLogs;

  } catch (err) {
    console.error(err);
  }
});
