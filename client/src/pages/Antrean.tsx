import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Volume2, Stethoscope, CheckCheck, X, SkipForward, MonitorSpeaker } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { SelectInput } from "@/components/ui/Inputs";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { listResource } from "@/services/resource";
import { listAntrean, antreanAction, getCurrentQueue } from "@/services/pelayanan";
import type { Poli } from "@/types/master";
import type { Antrean } from "@/types/pelayanan";
import { formatTime } from "@/utils/time";

export function AntreanPage() {
  const queryClient = useQueryClient();
  const [poliId, setPoliId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [batalTarget, setBatalTarget] = useState<Antrean | null>(null);

  const { data: poliData } = useQuery({
    queryKey: ["poli", "all"],
    queryFn: () => listResource<Poli>("poli", { pageSize: 100 }),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["antrean", poliId, statusFilter, page],
    queryFn: () =>
      listAntrean({
        page,
        pageSize: 15,
        poliId: poliId ? Number(poliId) : undefined,
        status: statusFilter || undefined,
      }),
  });

  const { data: current } = useQuery({
    queryKey: ["antrean-current"],
    queryFn: getCurrentQueue,
    refetchInterval: 15000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["antrean"] });
    queryClient.invalidateQueries({ queryKey: ["antrean-current"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: string }) => antreanAction(id, action as any),
    onSuccess: (data) => {
      toast.success(data && (data as any).message ? (data as any).message : "Status antrean berhasil diperbarui.");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Aksi gagal."),
  });

  const doAction = (id: number, action: string) => actionMutation.mutate({ id, action });

  const columns = [
    { key: "nomor", header: "No Antrean", render: (a: Antrean) => <span className="font-bold text-lg text-primary-700">{String(a.nomor).padStart(2, "0")}</span> },
    { key: "pasien", header: "Pasien", render: (a: Antrean) => a.kunjungan?.pasien?.nama || "-" },
    { key: "rm", header: "RM", render: (a: Antrean) => a.kunjungan?.pasien?.noRm || "-" },
    { key: "poli", header: "Poli", render: (a: Antrean) => a.kunjungan?.poli?.nama || "-" },
    { key: "dokter", header: "Dokter", render: (a: Antrean) => a.kunjungan?.dokter?.nama || "-" },
    { key: "waktu", header: "Waktu", render: (a: Antrean) => formatTime(a.createdAt) },
    { key: "status", header: "Status", render: (a: Antrean) => <StatusBadge status={a.status} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (a: Antrean) => (
        <div className="flex gap-1 flex-wrap">
          {a.status === "MENUNGGU" && (
            <>
              <Button size="sm" onClick={() => doAction(a.id, "panggil")}><Volume2 className="w-4 h-4" /> Panggil</Button>
              <Button size="sm" variant="secondary" onClick={() => doAction(a.id, "lewati")}><SkipForward className="w-4 h-4" /></Button>
              <Button size="sm" variant="danger" onClick={() => setBatalTarget(a)}><X className="w-4 h-4" /></Button>
            </>
          )}
          {a.status === "DIPANGGIL" && (
            <Button size="sm" variant="secondary" onClick={() => doAction(a.id, "mulai")}><Stethoscope className="w-4 h-4" /> Mulai</Button>
          )}
          {a.status === "DIPERIKSA" && (
            <Button size="sm" onClick={() => doAction(a.id, "selesai")}><CheckCheck className="w-4 h-4" /> Selesai</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Antrean" description="Kelola antrean pelayanan pasien." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <Card className="p-5">
          <p className="text-sm text-gray-500">Menunggu</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{current?.menunggu ?? 0}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-gray-500">Dipanggil / Sedang Diperiksa</p>
          <div className="flex gap-3 mt-2">
            {(current?.dipanggil || []).map((a) => (
              <span key={a.id} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm font-medium">{a.nomor}</span>
            ))}
            {(current?.diperiksa || []).map((a) => (
              <span key={a.id} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-md text-sm font-medium">{a.nomor}</span>
            ))}
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center">
            <MonitorSpeaker className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Tampilan Antrean</p>
            <p className="text-sm text-gray-400">Fitur tampilan display tersedia.</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3">
          <SelectInput label="" value={poliId} onChange={(e) => { setPoliId(e.target.value); setPage(1); }}>
            <option value="">Semua Poli</option>
            {poliData?.items.map((p) => (
              <option key={p.id} value={p.id}>{p.nama}</option>
            ))}
          </SelectInput>
          <SelectInput label="" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Semua Status</option>
            <option value="MENUNGGU">Menunggu</option>
            <option value="DIPANGGIL">Dipanggil</option>
            <option value="DIPERIKSA">Diperiksa</option>
            <option value="SELESAI">Selesai</option>
            <option value="BATAL">Batal</option>
          </SelectInput>
        </div>

        <DataTable
          columns={columns}
          data={data?.items || []}
          loading={isLoading}
          keyField={(a) => a.id}
          page={page}
          pageSize={15}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>

      <ConfirmDialog
        open={!!batalTarget}
        message={`Batalkan antrean nomor ${batalTarget?.nomor} atas nama ${batalTarget?.kunjungan?.pasien?.nama}?`}
        loading={actionMutation.isPending}
        onConfirm={() => {
          if (batalTarget) doAction(batalTarget.id, "batal");
          setBatalTarget(null);
        }}
        onCancel={() => setBatalTarget(null)}
      />
    </div>
  );
}
