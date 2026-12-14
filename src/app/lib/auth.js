import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Same database as the Express server (it reads the users that Better Auth writes)
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
const db = client.db(process.env.DB_NAME || "pizzahub");

const BASE_URL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

export const auth = betterAuth({
  baseURL: BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [BASE_URL],

  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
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
