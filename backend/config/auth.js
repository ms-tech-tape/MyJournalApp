
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { username } from "better-auth/plugins";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

let authInstance = null;

export const getAuth = () => {
  if (authInstance) return authInstance;

  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB must be connected first.");
  }

  const db = mongoose.connection.db;

  authInstance = betterAuth({
    database: mongodbAdapter(db, {
      client: mongoose.connection.getClient(),
    }),

    secret: process.env.BETTER_AUTH_SECRET,

    baseURL:
      process.env.BETTER_AUTH_URL || "http://localhost:5000",

    // Cross-origin cookie configuration
    advanced: {
      defaultCookieAttributes: {
        sameSite:
          process.env.NODE_ENV === "production" ? "none" : "lax",

        secure: process.env.NODE_ENV === "production",

        httpOnly: true,
      },
    },

    user: {
      modelName: "users",
    },

    emailAndPassword: {
      enabled: true,

      password: {
        hash: async (password) => bcrypt.hash(password, 12),

        verify: async ({ hash, password }) =>
          bcrypt.compare(password, hash),
      },
    },

    socialProviders:
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {},

    plugins: [username()],

    trustedOrigins: [
      "http://localhost:5173",
      "https://my-journal-app-indol.vercel.app",
      process.env.FRONTEND_URL,
    ].filter(Boolean),
  });

  return authInstance;
};
