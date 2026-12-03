const API_BASE_URL = "http://localhost:5000";

export const testBackend = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/test`);

    if (!response.ok) {
      throw new Error("Backend API request failed");
    }

    return await response.json();
  } catch (error) {
    console.error("API connection error:", error);
    throw error;
  }
};

export default API_BASE_URL;