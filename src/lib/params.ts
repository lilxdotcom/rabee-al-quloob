export type RawParams = Record<string, string | string[] | undefined>;

export function str(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function parseSearchParams(
  promise: Promise<RawParams>,
): Promise<Record<string, string | undefined>> {
  const raw = await promise;
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(raw)) {
    const s = str(v);
    if (s) out[k] = s;
  }
  return out;
}
