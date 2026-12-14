import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";

// Use inside Server Components / Route Handlers to call the Express API
export const getTokenFromServer = async () => {
  try {
    const { token } = await auth.api.getToken({ headers: await headers() });
    return token || null;
  } catch {
    return null;
  }
};
