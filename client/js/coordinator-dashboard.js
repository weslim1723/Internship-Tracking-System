let logs = [];
let currentPage = 1;
const pageSize = 5;

document.addEventListener("DOMContentLoaded", async () => {
  await loadDashboardStats();
  await loadLogs();
});

async function loadDashboardStats() {
  try {
    const users = await apiRequest(`${API_URL}/users`);
    const logsData = await apiRequest(`${API_URL}/logs`);

    const studentCount = users.filter(u => u.role === "student").length;
    const supervisorCount = users.filter(u => u.role === "supervisor").length;

    document.getElementById("totalUsers").textContent = users.length;
    document.getElementById("totalStudents").textContent = studentCount;
    document.getElementById("totalSupervisors").textContent = supervisorCount;
    document.getElementById("totalLogs").textContent = logsData.length;

    renderStatusChart(logsData);
    renderMonthlyChart(logsData);
  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load dashboard data", "error");
  }
}

function renderStatusChart(data) {
  const statusCounts = {
    Pending: 0,
    Approved: 0,
    Rejected: 0
  };

  data.forEach(log => {
    statusCounts[log.status]++;
  });

  new Chart(document.getElementById("statusChart"), {
    type: "doughnut",
    data: {
      labels: ["Pending", "Approved", "Rejected"],
      datasets: [{
        data: Object.values(statusCounts),
        backgroundColor: ["#ffc107", "#28a745", "#dc3545"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

function renderMonthlyChart(data) {
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(0, i).toLocaleString("default", { month: "short" })
  );

  const monthlyCounts = Array(12).fill(0);
  data.forEach(log => {
    const month = new Date(log.createdAt).getMonth();
    monthlyCounts[month]++;
  });

  new Chart(document.getElementById("monthlyChart"), {
    type: "bar",
    data: {
      labels: months,
      datasets: [{
        label: "Submissions",
        data: monthlyCounts,
        backgroundColor: "#ffc107"
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

async function loadLogs() {
  try {
    logs = await apiRequest(`${API_URL}/logs`);
    logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    renderTable();
  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load logs", "error");
  }
}

function renderTable() {
  const tbody = document.getElementById("logTableBody");
  tbody.innerHTML = "";

  const start = (currentPage - 1) * pageSize;
  const paginated = logs.slice(start, start + pageSize);

  paginated.forEach((log, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${start + i + 1}</td>
      <td>${log.studentName || "-"}</td>
      <td>${log.title}</td>
      <td><span class="badge ${
        log.status === "Approved" ? "bg-success" :
        log.status === "Rejected" ? "bg-danger" : "bg-warning text-dark"
      }">${log.status}</span></td>
      <td>${new Date(log.createdAt).toLocaleString()}</td>
    `;
    tbody.appendChild(tr);
  });

  renderPagination(logs.length);
}

function renderPagination(total) {
  const pageCount = Math.ceil(total / pageSize);
  const container = document.getElementById("pagination");
  container.innerHTML = "";

  for (let i = 1; i <= pageCount; i++) {
    const li = document.createElement("li");
    li.className = "page-item" + (i === currentPage ? " active" : "");
    li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
    li.onclick = () => {
      currentPage = i;
      renderTable();
    };
    container.appendChild(li);
  }
}

function downloadCSV() {
  const headers = ["Student", "Title", "Status", "Submitted At"];
  const rows = logs.map(log => [
    log.studentName || "-",
    log.title,
    log.status,
    new Date(log.createdAt).toLocaleString()
  ]);

  let csv = headers.join(",") + "\n";
  rows.forEach(row => {
    csv += row.map(value => `"${value}"`).join(",") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "log_submissions.csv";
  link.click();
}
