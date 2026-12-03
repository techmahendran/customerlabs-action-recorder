import API_BASE_URL from "../api";

const ACTIONS_URL = `${API_BASE_URL}/api/actions`;

const request = async (
  url: string,
  options: RequestInit = {}
) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "API request failed"
    );
  }

  return result;
};

export const actionsApi = {
  // READ
  getAll: () => request(ACTIONS_URL),

  // CREATE
  create: (data: unknown) =>
    request(ACTIONS_URL, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // UPDATE
  update: (id: string, data: unknown) =>
    request(`${ACTIONS_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // DELETE
  remove: (id: string) =>
    request(`${ACTIONS_URL}/${id}`, {
      method: "DELETE",
    }),
};