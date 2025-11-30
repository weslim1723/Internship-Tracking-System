// supervisor-log-detail.js

let logId = null;

document.addEventListener("DOMContentLoaded", async () => {
  const decoded = validateToken("supervisor");
  if (!decoded) return;

  // Get log ID
  const urlParams = new URLSearchParams(window.location.search);
  logId = urlParams.get("id");

  if (!logId) {
    showModal("Error", "Invalid Log ID", "error");
    return;
  }

  await loadLogDetail();
  await loadFeedback();

  document.getElementById("approveBtn").addEventListener("click", () => updateStatus("Approved"));
  document.getElementById("rejectBtn").addEventListener("click", () => updateStatus("Rejected"));
  document.getElementById("submitFeedbackBtn").addEventListener("click", submitFeedback);
});

// Load Log Detail
async function loadLogDetail() {
  const log = await apiRequest(`${API_URL}/supervisor/logs/${logId}`);

  document.getElementById("logTitle").textContent = log.title;
  document.getElementById("studentName").textContent = log.studentName || "Unknown";
  document.getElementById("logDate").textContent = formatDate(log.date);
  document.getElementById("logContent").textContent = log.content;

  document.getElementById("logStatus").innerHTML = renderStatusBadge(log.status);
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

// Approve / Reject
async function updateStatus(status) {
  try {
    await apiRequest(`${API_URL}/supervisor/logs/${logId}/status`, "PUT", { status });

    showModal("Success", `Log marked as ${status}`, "success", () => {
      loadLogDetail();
    });
  } catch (err) {
    console.error(err);
  }
}

// Load Feedback
async function loadFeedback() {
  const feedback = await apiRequest(`${API_URL}/students/logs/${logId}/feedback`);

  const container = document.getElementById("feedbackList");

  if (!feedback.feedback || feedback.feedback.length === 0) {
    container.innerHTML = `<p class="text-muted text-center">No feedback yet</p>`;
    return;
  }

  container.innerHTML = "";

  feedback.feedback.forEach(fb => {
    const div = document.createElement("div");
    div.className = "border-bottom pb-3 mb-3";

    div.innerHTML = `
      <p class="mb-1">${fb.content}</p>
      <small class="text-muted">
        <i class="bi bi-person-circle me-1"></i>${fb.supervisorName} 
        &nbsp;|&nbsp; 
        <i class="bi bi-clock me-1"></i>${formatDateTime(fb.createdAt)}
      </small>
    `;

    container.appendChild(div);
  });
}

// Add Feedback
async function submitFeedback() {
  const content = document.getElementById("feedbackInput").value.trim();

  if (!content) {
    showModal("Error", "Feedback cannot be empty", "error");
    return;
  }

  await apiRequest(`${API_URL}/supervisor/logs/${logId}/feedback`, "POST", { content });

  showModal("Success", "Feedback submitted!", "success", () => {
    document.getElementById("feedbackInput").value = "";
    loadFeedback();
  });
}

function formatDate(str) {
  if (!str) return "-";
  return new Date(str).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric"
  });
}

function formatDateTime(str) {
  if (!str) return "-";
  return new Date(str).toLocaleString("en-US", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}
