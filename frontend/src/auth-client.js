
import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",

  plugins: [usernameClient()],

  fetchOptions: {
    credentials: "include",
  },
});
