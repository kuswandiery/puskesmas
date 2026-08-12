import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { getAuditLogs, type AuditLogRow } from "@/services/admin";
import { formatDateShort, formatTime } from "@/utils/time";

const AKTIVITAS: Record<string, string> = {
  LOGIN: "Login",
  LOGOUT: "Logout",
  USER_CREATE: "Buat Pengguna",
  USER_UPDATE: "Ubah Pengguna",
  USER_RESET_PASSWORD: "Reset Password",
  USER_DEACTIVATE: "Nonaktifkan Pengguna",
  SETTING_UPDATE: "Ubah Pengaturan",
  SETTING_BULK_UPDATE: "Simpan Pengaturan",
};

export function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const query = useQuery({
    queryKey: ["audit-logs", page, search],
    queryFn: () => getAuditLogs({ page, search: search || undefined }),
  });

  const columns = [
    { key: "no", header: "No", render: (_: AuditLogRow, i: number) => page * 10 - 9 + i },
    { key: "waktu", header: "Waktu", render: (l: AuditLogRow) => (
        <div>
          <p className="text-sm text-gray-700">{formatDateShort(l.createdAt)}</p>
          <p className="text-xs text-gray-400">{formatTime(l.createdAt)}</p>
        </div>
      ) },
    { key: "user", header: "Pengguna", render: (l: AuditLogRow) => l.user?.nama || "Sistem" },
    { key: "aksi", header: "Aktivitas", render: (l: AuditLogRow) => (
        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">{AKTIVITAS[l.aksi] || l.aksi}</span>
      ) },
    { key: "entitas", header: "Entitas", render: (l: AuditLogRow) => l.entitas || "-" },
    { key: "detail", header: "Detail", render: (l: AuditLogRow) => l.detail || "-" },
    { key: "ip", header: "IP", render: (l: AuditLogRow) => l.ip || "-" },
  ];

  return (
    <div>
      <PageHeader title="Audit Log" description="Riwayat aktivitas pengguna pada sistem." />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari aktivitas, entitas, detail..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={query.data?.items || []}
          loading={query.isLoading}
          keyField={(l) => l.id}
          page={page}
          pageSize={10}
          total={query.data?.total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
