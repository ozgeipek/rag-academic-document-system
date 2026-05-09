const API_BASE = import.meta.env.VITE_API_BASE || "";

const TOKEN_KEY = "iste_library_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function parseError(response) {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.detail)) {
      return data.detail.map((d) => d.msg || d.message || JSON.stringify(d)).join(", ");
    }
    return data?.message || `İstek başarısız oldu (${response.status})`;
  } catch {
    return `İstek başarısız oldu (${response.status})`;
  }
}

export async function request(path, { method = "GET", body, headers = {}, auth = true, isForm = false } = {}) {
  const finalHeaders = { ...headers };
  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let finalBody = body;
  if (body && !isForm && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
    finalBody = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: finalHeaders,
    body: finalBody
  });

  if (response.status === 401) {
    clearToken();
    const message = await parseError(response);
    throw new Error(message);
  }

  if (!response.ok) {
    const message = await parseError(response);
    throw new Error(message);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}
