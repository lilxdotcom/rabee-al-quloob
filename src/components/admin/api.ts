export async function adminApi<T = unknown>(
  section: string,
  options: { method?: string; body?: unknown; id?: string; query?: string } = {},
): Promise<T> {
  const path = `/api/admin/${section}${options.id ? `/${options.id}` : ""}${options.query ? `?${options.query}` : ""}`;
  const res = await fetch(path, {
    method: options.method ?? "GET",
    headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "حدث خطأ غير متوقع");
  return json as T;
}
