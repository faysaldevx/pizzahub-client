import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware, getOAuthState } from "better-auth/api";
import { MongoClient, ObjectId } from "mongodb";

// Same database as the Express server (it reads the users that Better Auth writes)
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
const db = client.db(process.env.DB_NAME || "pizzahub");

const BASE_URL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

// Only these roles can be chosen at sign up. Admins are created with a server script.
const PUBLIC_ROLES = ["vendor", "customer"];

// Password rule (same rule is checked in the sign up form)
export const validatePassword = (password = "") => {
  if (password.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter";
  return null;
};

export const auth = betterAuth({
  baseURL: BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [BASE_URL],

  database: mongodbAdapter(db, { client }),

  // Store Better Auth users in the "users" collection, with our extra fields
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      businessName: { type: "string", required: false, input: true },
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      // Google users are customers by default (a vendor choice is applied in the hook below)
      mapProfileToUser: () => ({ role: "customer" }),
    },
  },

  session: {
    // Session data is cached in a signed cookie for 5 minutes,
    // so role / block changes reach the browser quickly
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },

  // ---------- Request hooks ----------
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Strong password on sign up (and when changing / resetting it)
      if (["/sign-up/email", "/change-password", "/reset-password"].includes(ctx.path)) {
        const password = ctx.body?.password ?? ctx.body?.newPassword;
        const problem = validatePassword(password);
        if (problem) throw new APIError("BAD_REQUEST", { message: problem });
      }

      // Users can never change their own role through Better Auth's update-user endpoint
      if (ctx.path === "/update-user" && ctx.body?.role !== undefined) {
        throw new APIError("FORBIDDEN", { message: "You cannot change your role" });
      }
    }),
  },

  // ---------- Database hooks ----------
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          let role = user.role || "customer";

          // Google sign up: the role picked on the Sign Up page travels in the OAuth state
          const oauthState = await getOAuthState().catch(() => null);
          if (oauthState?.role === "vendor") role = "vendor";

          // Nobody can register as admin
          if (!PUBLIC_ROLES.includes(role)) {
            throw new APIError("FORBIDDEN", { message: "Invalid account role" });
          }

          return {
            data: {
              ...user,
              role,
              businessName: role === "vendor" ? String(user.businessName || oauthState?.businessName || "").trim() : "",
              isBlocked: false,
              subscriptionPlan: "free",
              subscriptionExpiresAt: null,
            },
          };
        },
      },
    },
    session: {
      create: {
        // Blocked users cannot log in
        before: async (session) => {
          const userId = String(session.userId);
          if (!ObjectId.isValid(userId)) return;
          const user = await db.collection("users").findOne({ _id: new ObjectId(userId) });
          if (user?.isBlocked) {
            throw new APIError("FORBIDDEN", { message: "Your account has been blocked" });
          }
        },
      },
    },
  },

  plugins: [
    // Issues JWTs for the Express API and publishes the public keys at /api/auth/jwks
    jwt({
      jwt: {
        issuer: BASE_URL,
        audience: BASE_URL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ id: user.id, email: user.email, role: user.role }),
      },
    }),
  ],
});
