let users = [];
let currentPage = 1;
const pageSize = 5;

document.addEventListener("DOMContentLoaded", async () => {
  await loadUsers();
  bindEvents();
});

async function loadUsers() {
  try {
    const data = await apiRequest(`${API_URL}/users`);
    users = data;
    renderTable();
  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load users", "error");
  }
}

function bindEvents() {
  document.getElementById("addUserBtn").onclick = () => openModal();
  document.getElementById("saveBtn").onclick = handleSave;
  document.getElementById("searchInput").oninput = renderTable;
  document.getElementById("roleFilter").onchange = renderTable;
}

function renderTable() {
  const tbody = document.getElementById("userTableBody");
  tbody.innerHTML = "";

  const keyword = document.getElementById("searchInput").value.toLowerCase();
  const role = document.getElementById("roleFilter").value;

  const filtered = users.filter(u =>
    (!role || u.role === role) &&
    (u.name?.toLowerCase().includes(keyword) || u.username?.toLowerCase().includes(keyword))
  );

  const start = (currentPage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  paginated.forEach((u, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${start + i + 1}</td>
      <td>${u.name}</td>
      <td>${u.username}</td>
      <td>${u.role}</td>
      <td>
        <button class="btn btn-sm btn-warning me-1" onclick="openModal(${u.id})"><i class="bi bi-pencil-square"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteUser(${u.id})"><i class="bi bi-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  renderPagination(filtered.length);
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

function openModal(id = null) {
  const modal = new bootstrap.Modal(document.getElementById("userModal"));
  document.getElementById("modalTitle").textContent = id ? "Edit User" : "Add User";
  document.getElementById("userId").value = id || "";
  document.getElementById("nameInput").value = "";
  document.getElementById("usernameInput").value = "";
  document.getElementById("passwordInput").value = "";
  document.getElementById("roleInput").value = "student";
  document.getElementById("passwordField").style.display = id ? "none" : "block";

  if (id) {
    const u = users.find(u => u.id === id);
    if (!u) return;
    document.getElementById("nameInput").value = u.name || "";
    document.getElementById("usernameInput").value = u.username || "";
    document.getElementById("roleInput").value = u.role || "student";
  }

  modal.show();
}

async function handleSave() {
  const id = document.getElementById("userId").value;
  const name = document.getElementById("nameInput").value.trim();
  const username = document.getElementById("usernameInput").value.trim();
  const password = document.getElementById("passwordInput").value.trim();
  const role = document.getElementById("roleInput").value;

  if (!name || !username || (!id && !password)) {
    showModal("Error", "Please fill all required fields", "error");
    return;
  }

  const payload = { name, username, role };
  if (!id) payload.password = password;

  try {
    if (id) {
      await apiRequest(`${API_URL}/users/${id}`, "PUT", payload);
    } else {
      await apiRequest(`${API_URL}/users`, "POST", payload);
    }

    showModal("Success", `User ${id ? "updated" : "created"} successfully!`, "success", loadUsers);
    bootstrap.Modal.getInstance(document.getElementById("userModal")).hide();
  } catch (err) {
    console.error(err);
    showModal("Error", "Something went wrong", "error");
  }
}

async function deleteUser(id) {
  if (!confirm("Are you sure to delete this user?")) return;

  try {
    await apiRequest(`${API_URL}/users/${id}`, "DELETE");
    showModal("Deleted", "User removed successfully", "success", loadUsers);
  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to delete", "error");
  }
}
