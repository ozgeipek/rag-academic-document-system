import { request, setToken, clearToken } from "./apiClient.js";

export async function loginRequest({ username, password }) {
  const form = new URLSearchParams();
  form.append("username", username);
  form.append("password", password);

  const data = await request("/auth/login", {
    method: "POST",
    auth: false,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
    isForm: true
  });

  if (data?.access_token) {
    setToken(data.access_token);
  }
  return data;
}

export async function registerRequest({ username, email, password }) {
  return request("/auth/register", {
    method: "POST",
    auth: false,
    body: { username, email, password }
  });
}

export function logout() {
  clearToken();
}

export function decodeToken(token) {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
