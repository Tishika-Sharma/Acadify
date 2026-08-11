export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}
