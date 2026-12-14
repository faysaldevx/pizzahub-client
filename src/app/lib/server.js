import { getTokenFromClient, clearTokenCache } from "./getTokenFromClient";
import { authClient } from "./auth-client";

export const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// One small helper for every call to the Express API.
// - adds "Authorization: Bearer <token>" when auth is true
// - throws an Error with the server's message when the response is not ok
export const apiRequest = async (path, { method = "GET", body, auth = true, token } = {}) => {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const jwt = token || (await getTokenFromClient());
    if (jwt) headers.Authorization = `Bearer ${jwt}`;
  }

  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401) clearTokenCache();

    // Blocked by an admin: sign out and show the "account blocked" message on Sign In
    if (res.status === 403 && data?.blocked && typeof window !== "undefined") {
      clearTokenCache();
      await authClient.signOut().catch(() => {});
      window.location.href = "/signin?blocked=1";
    }

    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
};
