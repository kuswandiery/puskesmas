import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { FlaskConical, Pill, PackageCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { SelectInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { listResep, setResepStatus } from "@/services/resep";
import type { ResepRecord } from "@/types/pelayanan";
import { formatDateShort, formatTime } from "@/utils/time";

interface ResepRow extends ResepRecord {
  id: number;
  createdAt: string;
  kunjungan?: any;
}

export function ApotekPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [detail, setDetail] = useState<ResepRow | null>(null);
  const [confirmSelesai, setConfirmSelesai] = useState<ResepRow | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["resep", page, statusFilter],
    queryFn: () => listResep({ page, pageSize: 12, status: statusFilter || undefined }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["resep"] });
    queryClient.invalidateQueries({ queryKey: ["obat"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => setResepStatus(id, status),
    onSuccess: () => {
      toast.success("Status resep berhasil diperbarui.");
      invalidate();
      setDetail(null);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Aksi gagal."),
  });

  const doStatus = (id: number, status: string) => statusMutation.mutate({ id, status });

  const rows: ResepRow[] = data?.items || [];

  const columns = [
    { key: "id", header: "No", render: (_: ResepRow, i: number) => page * 12 - 11 + i },
    { key: "pasien", header: "Pasien", render: (r: ResepRow) => <span className="font-medium">{r.kunjungan?.pasien?.nama || "-"}</span> },
    { key: "rm", header: "RM", render: (r: ResepRow) => r.kunjungan?.pasien?.noRm || "-" },
    { key: "waktu", header: "Waktu", render: (r: ResepRow) => <span>{formatDateShort(r.createdAt)} {formatTime(r.createdAt)}</span> },
    { key: "obat", header: "Obat", render: (r: ResepRow) => <span>{r.detail?.map((d) => d.obat.nama).join(", ")}</span> },
    { key: "status", header: "Status", render: (r: ResepRow) => <StatusBadge status={r.status} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (r: ResepRow) => (
        <div className="flex gap-1 flex-wrap">
          <Button size="sm" variant="secondary" onClick={() => setDetail(r)}>Detail</Button>
          {r.status === "MENUNGGU" && <Button size="sm" onClick={() => doStatus(r.id, "DIPROSES")}><FlaskConical className="w-4 h-4" /> Proses</Button>}
          {r.status === "DIPROSES" && (
            <Button size="sm" onClick={() => setConfirmSelesai(r)}><PackageCheck className="w-4 h-4" /> Selesai & Keluar</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Apotek" description="Kelola resep masuk, verifikasi, dan pengeluaran obat." />

      <Card>
        <div className="p-4 border-b border-gray-200 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
          <SelectInput label="" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Semua Status</option>
            <option value="MENUNGGU">Menunggu</option>
            <option value="DIPROSES">Diproses</option>
            <option value="SELESAI">Selesai</option>
            <option value="DIBATALKAN">Dibatalkan</option>
          </SelectInput>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          keyField={(r) => r.id}
          page={page}
          pageSize={12}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Detail Resep #${detail?.id}`}
        description={detail ? `${detail.kunjungan?.pasien?.nama} • ${detail.kunjungan?.poli?.nama}` : ""}
        footer={
          detail && detail.status === "MENUNGGU" ? (
            <Button onClick={() => doStatus(detail.id, "DIPROSES")} loading={statusMutation.isPending}>
              <FlaskConical className="w-4 h-4" /> Verifikasi & Proses
            </Button>
          ) : detail && detail.status === "DIPROSES" ? (
            <Button onClick={() => setConfirmSelesai(detail)} loading={statusMutation.isPending}>
              <PackageCheck className="w-4 h-4" /> Selesaikan & Keluar Obat
            </Button>
          ) : undefined
        }
      >
        {detail && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <StatusBadge status={detail.status} />
              <span className="text-xs text-gray-400">{formatDateShort(detail.createdAt)} {formatTime(detail.createdAt)}</span>
            </div>
            <div className="divide-y divide-gray-100">
              {detail.detail.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-gray-800">{d.obat.nama}</p>
                    <p className="text-xs text-gray-400">{d.dosis || "-"} • {d.frekuensi || "-"} • {d.aturanPakai || "-"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{d.jumlah}</p>
                    <p className="text-xs text-gray-400">{d.obat.satuan || ""}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmSelesai}
        message={`Selesaikan resep #${confirmSelesai?.id}? Stok obat akan dikurangi secara otomatis.`}
        confirmLabel="Selesaikan"
        loading={statusMutation.isPending}
        onConfirm={() => {
          if (confirmSelesai) doStatus(confirmSelesai.id, "SELESAI");
          setConfirmSelesai(null);
        }}
        onCancel={() => setConfirmSelesai(null)}
      />
    </div>
  );
}
