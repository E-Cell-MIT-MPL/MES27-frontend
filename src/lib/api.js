export const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export async function callMesApi(path, accessToken, options = {}) {
  if (!apiUrl) throw new Error("Set VITE_API_URL before testing the Express API.");
  if (!accessToken) throw new Error("Sign in before calling the Express API.");

  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.message || `API returned ${response.status}`);
  }
  return body;
}
