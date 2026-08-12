export function formatDate(value?: string | Date | null): string {
  if (!value) return "-";
  const d = new Date(value);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "-";
  const d = new Date(value);
  return `${formatDate(d)} ${d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export function formatNumber(value?: number | null): string {
  if (value === null || value === undefined) return "-";
  return value.toLocaleString("id-ID");
}

export function calculateAge(date?: string | Date | null): number | null {
  if (!date) return null;
  const birth = new Date(date);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}
