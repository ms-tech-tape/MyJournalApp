
import { RPCLink } from "@orpc/client/fetch";
import { createORPCClient } from "@orpc/client";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const link = new RPCLink({
  url: `${API_URL}/rpc`,

  fetch: (url, init) => {
    return fetch(url, {
      ...init,
      credentials: "include",
    });
  },
});

export const orpc = createORPCClient(link);
