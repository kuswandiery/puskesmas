export function getPagination(query: Record<string, unknown>) {
  const page = Math.max(1, parseInt(query.page as string) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize as string) || 10));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}

export function buildSearch(search: unknown, fields: string[]): Record<string, unknown> {
  if (!search) return {};
  const q = String(search).trim();
  if (!q) return {};
  return {
    OR: fields.map((f) => ({ [f]: { contains: q, mode: "insensitive" } })),
  };
}
