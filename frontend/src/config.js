// No private credentials belong here. API origin is a public deployment setting.
export const API_ORIGIN = (import.meta.env.VITE_API_ORIGIN || "").replace(
  /\/$/,
  "",
);
export const assetUrl = (path) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
export const apiUrl = (path) => `${API_ORIGIN}/api${path}`;
export function resolveMedia(data) {
  if (Array.isArray(data)) return data.map(resolveMedia);
  if (data && typeof data === "object")
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, resolveMedia(value)]),
    );
  if (typeof data === "string" && data.startsWith("/media/"))
    return API_ORIGIN + data;
  return data;
}
