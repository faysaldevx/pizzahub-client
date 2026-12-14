import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // When the variable is missing, Better Auth uses the current site origin (same domain)
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || undefined,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
