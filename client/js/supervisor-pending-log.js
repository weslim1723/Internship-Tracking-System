// supervisor-pending-logs.js

let allPendingLogs = [];

document.addEventListener("DOMContentLoaded", async () => {
  const decoded = validateToken("supervisor");
  if (!decoded) return;

  try {
    await loadPendingLogs();
    document.getElementById("searchInput").addEventListener("input", handleSearch);
  } catch (err) {
    console.error("Error loading pending logs:", err);
  }
});

async function loadPendingLogs() {
  const logs = await apiRequest(`${API_URL}/supervisor/logs`);
  allPendingLogs = (logs || []).filter(l => l.status === "Pending");

  renderPendingLogs(allPendingLogs);
}

function renderPendingLogs(logs) {
  const tbody = document.getElementById("pendingTableBody");

  if (!logs.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">No pending logs 🎉</td>
      </tr>`;
    return;
  }

  tbody.innerHTML = "";
  logs.forEach((log, index) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${log.title}</td>
      <td>${log.studentName || "Unknown"}</td>
      <td>${formatDate(log.date)}</td>
      <td>
        <button class="btn btn-sm btn-success me-2" onclick="reviewLog(${log.id})">
          Review
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

function handleSearch(e) {
  const keyword = e.target.value.toLowerCase();

  const filtered = allPendingLogs.filter(log =>
    log.title.toLowerCase().includes(keyword) ||
    (log.studentName || "").toLowerCase().includes(keyword)
  );

  renderPendingLogs(filtered);
}

function reviewLog(id) {
  const frame = window.parent.document.getElementById("contentFrame");
  frame.src = `supervisor-log-detail.html?id=${id}`;
}

function formatDate(str) {
  if (!str) return "-";
  const d = new Date(str);
  if (isNaN(d)) return str;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}
