// supervisor-dashboard.js

document.addEventListener("DOMContentLoaded", async () => {
  const decoded = validateToken("supervisor");
  if (!decoded) return;

  try {
    await Promise.all([loadSummaryCards(), loadRecentLogs()]);
  } catch (err) {
    console.error("Dashboard init error:", err);
  }
});

// Load summary cards
async function loadSummaryCards() {
  try {
    const [students, logs] = await Promise.all([
      apiRequest(`${API_URL}/supervisor/students`, "GET"),
      apiRequest(`${API_URL}/supervisor/logs`, "GET")
    ]);

    const totalStudents = Array.isArray(students) ? students.length : 0;
    const totalLogs = Array.isArray(logs) ? logs.length : 0;

    let pending = 0;
    let approved = 0;

    if (Array.isArray(logs)) {
      logs.forEach((log) => {
        if (log.status === "Pending") pending++;
        if (log.status === "Approved") approved++;
      });
    }

    document.getElementById("cardStudents").textContent = totalStudents;
    document.getElementById("cardTotalLogs").textContent = totalLogs;
    document.getElementById("cardPendingLogs").textContent = pending;
    document.getElementById("cardApprovedLogs").textContent = approved;

  } catch (err) {
    console.error("Failed to load summary:", err);
    showModal("Error", "Failed to load dashboard data.", "error");
  }
}

// Load recent logs list
async function loadRecentLogs() {
  const container = document.getElementById("recentLogsContainer");

  try {
    const logs = await apiRequest(`${API_URL}/supervisor/logs`, "GET");

    if (!Array.isArray(logs) || logs.length === 0) {
      container.innerHTML = `
        <div class="text-center text-muted py-3">
          No logs submitted yet.
        </div>
      `;
      return;
    }

    // Sort by date desc just in case (backend already sorts by date DESC)
    logs.sort((a, b) => new Date(b.date) - new Date(a.date));

    const top5 = logs.slice(0, 5);

    const list = document.createElement("div");
    list.className = "list-group";

    top5.forEach((log) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "list-group-item list-group-item-action d-flex justify-content-between align-items-center";

      // Status styles
      let badgeClass = "bg-secondary";
      if (log.status === "Pending") badgeClass = "bg-warning text-dark";
      if (log.status === "Approved") badgeClass = "bg-success";
      if (log.status === "Rejected") badgeClass = "bg-danger";

      item.innerHTML = `
        <div class="text-start">
          <div class="fw-semibold">${escapeHtml(log.title || "Untitled log")}</div>
          <div class="small text-muted">
            ${escapeHtml(log.studentName || "Unknown student")} · 
            ${formatDate(log.date)}
          </div>
        </div>
        <span class="badge ${badgeClass}">${log.status || "Unknown"}</span>
      `;

      item.addEventListener("click", () => {
        // Jump to the Pending Logs page; in the future, an anchor for "Open Details" can be added.
        window.parent.document.getElementById("contentFrame").src =
          "supervisor-pending-logs.html";
      });

      list.appendChild(item);
    });

    container.innerHTML = "";
    container.appendChild(list);

  } catch (err) {
    console.error("Failed to load recent logs:", err);
    container.innerHTML = `
      <div class="text-center text-danger py-3">
        Failed to load logs.
      </div>
    `;
  }
}

// Helpers
function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
