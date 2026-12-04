
import { orpc } from "./orpc";

export const apiRequest = async (endpoint, options = {}) => {
  const method = (options.method || "GET").toUpperCase();

  try {
    let result;

    // GET: Fetch all journal entries.
    if (endpoint === "/api/journals" && method === "GET") {
      result = await orpc.journals.list();
    }

    // POST: Create a journal entry.
    else if (endpoint === "/api/journals" && method === "POST") {
      const data = JSON.parse(options.body || "{}");

      result = await orpc.journals.create(data);
    }

    // Match individual journal endpoints.
    else {
      const match = endpoint.match(
        /^\/api\/journals\/([a-fA-F0-9]{24})$/
      );

      if (!match) {
        throw new Error(`Unsupported API endpoint: ${endpoint}`);
      }

      const id = match[1];

      // PUT: Update a journal entry.
      if (method === "PUT") {
        const data = JSON.parse(options.body || "{}");

        result = await orpc.journals.update({
          id,
          ...data,
        });
      }

      // DELETE: Delete a journal entry.
      else if (method === "DELETE") {
        result = await orpc.journals.delete({ id });
      } else {
        throw new Error(`Unsupported HTTP method: ${method}`);
      }
    }

    // Preserve the response format expected by App.jsx.
    return { data: result };
  } catch (error) {
    console.error("oRPC API Error:", error.message);
    throw error;
  }
};
