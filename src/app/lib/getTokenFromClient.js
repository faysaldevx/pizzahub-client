import { authClient } from "./auth-client";

// Small in-memory cache so we don't ask for a new JWT on every single API call.
// Better Auth JWTs live for 15 minutes; we reuse one for up to 10 minutes.
let cachedToken = null;
let cachedAt = 0;
const TEN_MINUTES = 10 * 60 * 1000;

export const getTokenFromClient = async () => {
  if (cachedToken && Date.now() - cachedAt < TEN_MINUTES) return cachedToken;

  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    clearTokenCache();
    return null;
  }
  cachedToken = data.token;
  cachedAt = Date.now();
  return cachedToken;
};

// Call this on sign in / sign out so the next request gets a fresh token
export const clearTokenCache = () => {
  cachedToken = null;
  cachedAt = 0;
};
