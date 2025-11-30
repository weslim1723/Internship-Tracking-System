// supervisor-all-logs.js

let allLogs = [];

document.addEventListener("DOMContentLoaded", async () => {
  const decoded = validateToken("supervisor");
  if (!decoded) return;

  try {
    await loadAllLogs();
    document.getElementById("searchInput").addEventListener("input", handleSearch);
  } catch (err) {
    console.error("Error loading logs:", err);
  }
});

async function loadAllLogs() {
  const logs = await apiRequest(`${API_URL}/supervisor/logs`);
  allLogs = logs || [];

  renderLogs(allLogs);
}

function renderLogs(logs) {
  const tbody = document.getElementById("allLogsTableBody");

  if (!logs.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-muted">No logs found</td>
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
      <td>${renderStatusBadge(log.status)}</td>
      <td>
        <button class="btn btn-sm btn-outline-success" onclick="openDetail(${log.id})">
          View
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

function renderStatusBadge(status) {
  const map = {
    "Pending": "warning",
    "Approved": "success",
    "Rejected": "danger"
  };

  const color = map[status] || "secondary";

  return `<span class="badge bg-${color}">${status}</span>`;
}

function handleSearch(e) {
  const keyword = e.target.value.toLowerCase();
  
  const filtered = allLogs.filter(log =>
    log.title.toLowerCase().includes(keyword) ||
    (log.studentName || "").toLowerCase().includes(keyword) ||
    log.status.toLowerCase().includes(keyword)
  );

  renderLogs(filtered);
}

function openDetail(id) {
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
