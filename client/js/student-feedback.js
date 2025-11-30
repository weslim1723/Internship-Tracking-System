// client/pages/student/js/student-feedback.js

document.addEventListener("DOMContentLoaded", loadFeedbackPage);

async function loadFeedbackPage() {
  validateToken("student");

  const logId = getQueryParam("id");
  if (!logId) return showModal("Error", "Missing log ID.", "error");

  try {
    const result = await apiRequest(`${API_URL}/students/logs/${logId}/feedback`, "GET");

    const { log, feedback } = result;

    // Fill log data
    document.getElementById("logTitle").textContent = log.title;
    document.getElementById("logDate").textContent = log.date;
    document.getElementById("logContent").textContent = log.content;

    const statusBadge = document.getElementById("logStatus");
    statusBadge.textContent = log.status;

    // Color status
    statusBadge.className = "badge px-3 py-2";
    if (log.status === "Approved") statusBadge.classList.add("bg-success");
    else if (log.status === "Rejected") statusBadge.classList.add("bg-danger");
    else statusBadge.classList.add("bg-secondary");

    // Fill feedback list
    renderFeedback(feedback);

  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load feedback.", "error");
  }
}

function renderFeedback(list) {
  const container = document.getElementById("feedbackList");
  const empty = document.getElementById("noFeedback");

  if (!list || list.length === 0) {
    empty.classList.remove("d-none");
    return;
  }

  empty.classList.add("d-none");
  container.innerHTML = "";

  list.forEach(fb => {
    const card = document.createElement("div");
    card.className = "card shadow-sm border-0 mb-3";

    card.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between">
          <h6 class="fw-bold mb-1">
            <i class="bi bi-person-circle me-1"></i>
            ${fb.supervisorName || fb.supervisorUsername}
          </h6>
          <small class="text-muted">${fb.createdAt}</small>
        </div>

        <p class="mt-2 mb-1">${fb.content}</p>
      </div>
    `;

    container.appendChild(card);
  });
}
