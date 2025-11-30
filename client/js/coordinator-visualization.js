document.addEventListener("DOMContentLoaded", async () => {
  try {
    const logs = await apiRequest(`${API_URL}/logs`);
    const users = await apiRequest(`${API_URL}/users`);

    drawStatusChart(logs);
    drawMonthlyChart(logs);
    drawRoleChart(users);
  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load visualization data", "error");
  }
});

function drawStatusChart(logs) {
  const counts = { Pending: 0, Approved: 0, Rejected: 0 };
  logs.forEach(log => counts[log.status]++);

  new Chart(document.getElementById("statusChart"), {
    type: "doughnut",
    data: {
      labels: ["Pending", "Approved", "Rejected"],
      datasets: [{
        data: Object.values(counts),
        backgroundColor: ["#ffc107", "#28a745", "#dc3545"]
      }]
    },
    options: {
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

function drawMonthlyChart(logs) {
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(0, i).toLocaleString("default", { month: "short" })
  );
  const monthly = Array(12).fill(0);

  logs.forEach(log => {
    const month = new Date(log.createdAt).getMonth();
    monthly[month]++;
  });

  new Chart(document.getElementById("monthlyChart"), {
    type: "line",
    data: {
      labels: months,
      datasets: [{
        label: "Submissions",
        data: monthly,
        borderColor: "#ffc107",
        backgroundColor: "#fff3cd",
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

function drawRoleChart(users) {
  const studentCount = users.filter(u => u.role === "student").length;
  const supervisorCount = users.filter(u => u.role === "supervisor").length;

  new Chart(document.getElementById("roleChart"), {
    type: "bar",
    data: {
      labels: ["Students", "Supervisors"],
      datasets: [{
        label: "Count",
        data: [studentCount, supervisorCount],
        backgroundColor: ["#ffc107", "#6f42c1"]
      }]
    },
    options: {
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}
