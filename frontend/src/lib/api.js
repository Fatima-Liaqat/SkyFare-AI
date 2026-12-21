export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Small wrapper around fetch: adds the JWT, parses JSON and throws readable errors.
export async function apiFetch(path, { method = "GET", body, form, token } = {}) {
  const headers = {};
  let payload;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (form) {
    payload = form; // URLSearchParams (OAuth2 password flow)
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  } else if (body) {
    payload = JSON.stringify(body);
    headers["Content-Type"] = "application/json";
  }

  let res;
  try {
    res = await fetch(API + path, { method, headers, body: payload });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(typeof data?.detail === "string" ? data.detail : "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}
