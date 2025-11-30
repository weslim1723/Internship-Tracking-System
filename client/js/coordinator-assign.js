let students = [];
let supervisors = [];

document.addEventListener("DOMContentLoaded", async () => {
  await fetchSupervisors();
  await fetchStudents();
});

async function fetchSupervisors() {
  try {
    const users = await apiRequest(`${API_URL}/users`);
    supervisors = users.filter(u => u.role === "supervisor");

    const select = document.getElementById("supervisorSelect");
    supervisors.forEach(supervisor => {
      const option = document.createElement("option");
      option.value = supervisor._id;
      option.textContent = `${supervisor.name} (${supervisor.email})`;
      select.appendChild(option);
    });
  } catch (err) {
    showModal("Error", "Failed to load supervisors", "exclamation-triangle-fill");
  }
}

async function fetchStudents() {
  try {
    const users = await apiRequest(`${API_URL}/users`);
    students = users.filter(u => u.role === "student");

    const tbody = document.getElementById("studentTableBody");
    tbody.innerHTML = "";

    students.forEach(student => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <input type="checkbox" class="form-check-input student-checkbox" value="${student._id}">
        </td>
        <td>${student.name}</td>
        <td>${student.email}</td>
        <td>${student.supervisorName || "<i class='text-muted'>None</i>"}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    showModal("Error", "Failed to load students", "exclamation-triangle-fill");
  }
}

async function assignStudents() {
  const selectedSupervisor = document.getElementById("supervisorSelect").value;
  const selectedStudentIds = Array.from(document.querySelectorAll(".student-checkbox:checked"))
    .map(cb => cb.value);

  if (!selectedSupervisor) {
    showModal("Warning", "Please select a supervisor", "exclamation-circle-fill");
    return;
  }

  if (selectedStudentIds.length === 0) {
    showModal("Warning", "Please select at least one student", "exclamation-circle-fill");
    return;
  }

  try {
    await apiRequest(`${API_URL}/coordinator/assign`, "POST", {
      supervisorId: selectedSupervisor,
      studentIds: selectedStudentIds
    });

    showModal("Success", "Students assigned successfully", "check-circle-fill");
    await fetchStudents(); // Refresh the table
  } catch (err) {
    console.error(err);
    showModal("Error", "Assignment failed", "x-circle-fill");
  }
}
