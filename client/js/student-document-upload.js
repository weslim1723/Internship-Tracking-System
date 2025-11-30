// client/pages/student/js/student-document-upload.js

let selectedDocs = [];

document.addEventListener("DOMContentLoaded", () => {
  validateToken("student");

  loadDocuments();

  document.getElementById("uploadBtn").addEventListener("click", uploadDocument);
  document.getElementById("deleteSelectedBtn").addEventListener("click", batchDelete);
});

// Load documents
async function loadDocuments() {
  try {
    const docs = await apiRequest(`${API_URL}/students/documents`, "GET");

    const container = document.getElementById("documentList");
    container.innerHTML = "";

    selectedDocs = [];
    updateDeleteButton();

    docs.forEach(doc => renderDocument(doc));

  } catch (err) {
    console.error(err);
    showModal("Error", "Failed to load documents.", "error");
  }
}

function renderDocument(doc) {
  const container = document.getElementById("documentList");

  const card = document.createElement("div");
  card.className = "card shadow-sm border-0 p-3 mb-3";

  card.innerHTML = `
    <div class="d-flex justify-content-between align-items-center">
      <div>
        <h6 class="fw-bold mb-1">${doc.fileName}</h6>
        <small class="text-muted">${doc.uploadDate}</small>
      </div>

      <div class="d-flex align-items-center gap-3">
        <input type="checkbox" class="form-check-input doc-check" data-id="${doc.id}">

        <a href="${doc.fileUrl}" target="_blank" class="btn btn-sm btn-outline-primary">
          <i class="bi bi-eye"></i>
        </a>

        <button class="btn btn-sm btn-outline-danger" onclick="deleteDocument(${doc.id})">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </div>
  `;

  container.appendChild(card);

  card.querySelector(".doc-check").addEventListener("change", e => {
    const id = Number(e.target.dataset.id);
    if (e.target.checked) selectedDocs.push(id);
    else selectedDocs = selectedDocs.filter(x => x !== id);
    updateDeleteButton();
  });
}

// Upload new document
async function uploadDocument() {
  const fileInput = document.getElementById("docFile");
  if (!fileInput.files.length) {
    return showModal("Error", "Please choose a file.", "error");
  }

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  try {
    await fetch(`${API_URL}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });

    showModal("Success", "File uploaded successfully!", "success", loadDocuments);

  } catch (err) {
    console.error(err);
    showModal("Error", "Upload failed.", "error");
  }
}

// Delete single document
async function deleteDocument(id) {
  if (!confirm("Delete this document?")) return;

  try {
    await apiRequest(`${API_URL}/students/documents/${id}`, "DELETE");

    showModal("Success", "Document deleted!", "success", loadDocuments);

  } catch (err) {
    showModal("Error", "Failed to delete document.", "error");
  }
}

// Delete multiple documents
async function batchDelete() {
  if (!selectedDocs.length) return;

  if (!confirm(`Delete ${selectedDocs.length} documents?`)) return;

  try {
    await apiRequest(`${API_URL}/students/documents/batch-delete`, "DELETE", {
      ids: selectedDocs
    });

    showModal("Success", "Selected documents removed!", "success", loadDocuments);

  } catch (err) {
    showModal("Error", "Batch delete failed.", "error");
  }
}

function updateDeleteButton() {
  const btn = document.getElementById("deleteSelectedBtn");
  btn.disabled = selectedDocs.length === 0;
}
