// client/pages/student/js/logbook.js

document.addEventListener("DOMContentLoaded", async () => {
  validateToken("student");

  try {
    const logs = await apiRequest(API_URL + "/logs", "GET");

    renderLogs(logs);
  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load logs.", "error");
  }
});

function renderLogs(logs) {
  const container = document.getElementById("logsContainer");
  container.innerHTML = "";

  if (!logs || logs.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5 text-muted">
        <i class="bi bi-journal-x fs-1 d-block mb-3"></i>
        No logs found. Create your first log!
      </div>
    `;
    return;
  }

  logs.forEach(log => {
    const statusColor = getStatusColor(log.status);

    const card = `
      <div class="col-md-4">
        <div class="card shadow-sm border-0 h-100 log-card" style="cursor:pointer"
             onclick="openLog(${log.id})">

          <div class="card-body">
            <div class="d-flex justify-content-between mb-2">
              <h5 class="card-title fw-bold">${log.title}</h5>
              <span class="badge bg-${statusColor}">${log.status}</span>
            </div>

            <p class="text-muted small mb-3">${formatDate(log.date)}</p>

            <p class="text-muted">
              ${log.content.substring(0, 80)}...
            </p>
          </div>

        </div>
      </div>
    `;

    container.insertAdjacentHTML("beforeend", card);
  });
}

function openLog(id) {
  window.location.href = `student-feedback.html?id=${id}`;
}

function getStatusColor(status) {
  switch (status) {
    case "Approved": return "success";
    case "Rejected": return "danger";
    default: return "secondary";
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString();
}
