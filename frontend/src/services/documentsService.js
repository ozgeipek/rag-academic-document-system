import { request, getToken } from "./apiClient.js";

export async function listDocuments() {
  return request("/documents/");
}

export async function listMyDocuments() {
  return request("/documents/mine");
}

export async function listPublicDocuments() {
  return request("/documents/public");
}

export async function uploadDocument(file, { visibility, department } = {}) {
  const token = getToken();
  const form = new FormData();
  form.append("file", file);
  if (visibility) form.append("visibility", visibility);
  if (department) form.append("department", department);

  const response = await fetch("/documents/upload", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form
  });

  if (!response.ok) {
    let message = `Yükleme başarısız (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string") message = data.detail;
    } catch {
      /* no-op */
    }
    throw new Error(message);
  }

  return response.json();
}

export async function deleteDocument(id) {
  return request(`/documents/${id}`, { method: "DELETE" });
}

export async function searchDocuments({ query, filename, scope }) {
  const params = new URLSearchParams();
  params.append("query", query);
  if (filename && scope !== "library") params.append("filename", filename);
  if (scope) params.append("scope", scope);
  return request(`/documents/search?${params.toString()}`, { method: "POST" });
}

export async function chatDocuments({ query, filename }) {
  const params = new URLSearchParams();
  params.append("query", query);
  if (filename) params.append("filename", filename);
  return request(`/documents/chat?${params.toString()}`, { method: "POST" });
}

export async function generateNotes(documentId) {
  return request(`/documents/${documentId}/notes`, { method: "POST" });
}

export async function analyzeDocument(documentId) {
  return request(`/documents/${documentId}/analyze`);
}

export async function sendAssistantMessage(query) {
  const params = new URLSearchParams();
  params.append("query", query);
  return request(`/assistant/chat?${params.toString()}`, { method: "POST" });
}
