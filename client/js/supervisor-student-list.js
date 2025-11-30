// supervisor-students-list.js

let allStudents = [];

document.addEventListener("DOMContentLoaded", async () => {
  const decoded = validateToken("supervisor");
  if (!decoded) return;

  try {
    await loadStudents();
    document.getElementById("searchInput").addEventListener("input", handleSearch);
  } catch (err) {
    console.error("Failed to load students:", err);
  }
});

async function loadStudents() {
  const list = await apiRequest(`${API_URL}/supervisor/students`);
  allStudents = list || [];
  renderStudents(allStudents);
}

function renderStudents(students) {
  const tbody = document.getElementById("studentTableBody");
  const label = document.getElementById("studentCountLabel");

  label.textContent = `${students.length} student${students.length === 1 ? "" : "s"}`;

  if (!students.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center py-4 text-muted">
          No students assigned yet.
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = "";
  students.forEach((s, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${s.name || "Unnamed Student"}</td>
      <td>${s.username || "-"}</td>
    `;
    tbody.appendChild(tr);
  });
}

function handleSearch(e) {
  const keyword = e.target.value.toLowerCase();
  const filtered = allStudents.filter(s =>
    (s.name || "").toLowerCase().includes(keyword) ||
    (s.username || "").toLowerCase().includes(keyword)
  );
  renderStudents(filtered);
}
