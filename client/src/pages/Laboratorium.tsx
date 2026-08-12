import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Plus, FlaskConical, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { SelectInput, TextInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useAuthStore } from "@/store/auth";
import { listAntrean } from "@/services/pelayanan";
import { listLab, createLabRequest, setLabStatus, inputLabHasil } from "@/services/laboratorium";
import type { Antrean } from "@/types/pelayanan";
import type { LabRow, HasilItem } from "@/services/laboratorium";
import { formatDateShort, formatTime } from "@/utils/time";

export function LaboratoriumPage() {
  const queryClient = useQueryClient();
  const role = useAuthStore((s) => s.user?.role);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  const [reqOpen, setReqOpen] = useState(false);
  const [selectedAntrean, setSelectedAntrean] = useState("");
  const [jenis, setJenis] = useState("");
  const [prioritas, setPrioritas] = useState("NORMAL");

  const [prosesTarget, setProsesTarget] = useState<LabRow | null>(null);
  const [hasilTarget, setHasilTarget] = useState<LabRow | null>(null);
  const [hasilItems, setHasilItems] = useState<HasilItem[]>([]);

  const isLab = role === "LABORATORIUM" || role === "ADMIN";

  const { data, isLoading } = useQuery({
    queryKey: ["laboratorium", page, statusFilter],
    queryFn: () => listLab({ page, pageSize: 12, status: statusFilter || undefined }),
    refetchInterval: 10000,
  });

  const { data: antreanData } = useQuery({
    queryKey: ["antrean", "lab"],
    queryFn: () => listAntrean({ page: 1, pageSize: 50, status: "DIPERIKSA" }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["laboratorium"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      createLabRequest({
        kunjunganId: Number(selectedAntrean),
        jenis,
        prioritas,
      }),
    onSuccess: () => {
      toast.success("Permintaan laboratorium berhasil dibuat.");
      setReqOpen(false);
      setSelectedAntrean("");
      setJenis("");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Gagal membuat permintaan."),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => setLabStatus(id, status),
    onSuccess: () => {
      toast.success("Status laboratorium berhasil diperbarui.");
      invalidate();
      setProsesTarget(null);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Gagal memperbarui status."),
  });

  const hasilMutation = useMutation({
    mutationFn: () => inputLabHasil(hasilTarget!.id, hasilItems.filter((h) => h.pemeriksaan)),
    onSuccess: () => {
      toast.success("Hasil laboratorium berhasil disimpan.");
      invalidate();
      setHasilTarget(null);
      setHasilItems([]);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Gagal menyimpan hasil."),
  });

  const openHasil = (row: LabRow) => {
    setHasilTarget(row);
    setHasilItems(
      row.hasil && row.hasil.length > 0
        ? row.hasil.map((h) => ({ pemeriksaan: h.pemeriksaan, hasil: h.hasil || "", nilaiNormal: h.nilaiNormal || "", satuan: h.satuan || "" }))
        : [{ pemeriksaan: "", hasil: "", nilaiNormal: "", satuan: "" }]
    );
  };

  const addHasilItem = () => setHasilItems((prev) => [...prev, { pemeriksaan: "", hasil: "", nilaiNormal: "", satuan: "" }]);
  const updateHasilItem = (i: number, field: keyof HasilItem, value: string) =>
    setHasilItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  const removeHasilItem = (i: number) => setHasilItems((prev) => prev.filter((_, idx) => idx !== i));

  const columns = [
    { key: "jenis", header: "Pemeriksaan", render: (r: LabRow) => <span className="font-medium">{r.jenis}</span> },
    { key: "pasien", header: "Pasien", render: (r: LabRow) => r.kunjungan?.pasien?.nama || "-" },
    { key: "dokter", header: "Poli", render: (r: LabRow) => r.kunjungan?.poli?.nama || "-" },
    { key: "prioritas", header: "Prioritas", render: (r: LabRow) => <StatusBadge status={r.prioritas} /> },
    { key: "waktu", header: "Waktu", render: (r: LabRow) => <span>{formatDateShort(r.createdAt)} {formatTime(r.createdAt)}</span> },
    { key: "status", header: "Status", render: (r: LabRow) => <StatusBadge status={r.status} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (r: LabRow) => (
        <div className="flex gap-1 flex-wrap">
          {r.status === "SELESAI" ? (
            <Button size="sm" variant="secondary" onClick={() => openHasil(r)}>Lihat Hasil</Button>
          ) : isLab ? (
            <>
              {r.status === "MENUNGGU" && <Button size="sm" onClick={() => setProsesTarget(r)}>Proses</Button>}
              {r.status === "DIPROSES" && <Button size="sm" onClick={() => openHasil(r)}><FlaskConical className="w-4 h-4" /> Input Hasil</Button>}
            </>
          ) : (
            <span className="text-xs text-gray-400">Menunggu lab</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Laboratorium"
        description="Kelola pemeriksaan laboratorium."
        action={
          role === "DOKTER" || role === "ADMIN" ? (
            <Button onClick={() => setReqOpen(true)}><Plus className="w-4 h-4" /> Buat Permintaan</Button>
          ) : undefined
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <SelectInput label="" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Semua Status</option>
            <option value="MENUNGGU">Menunggu</option>
            <option value="DIPROSES">Diproses</option>
            <option value="SELESAI">Selesai</option>
          </SelectInput>
        </div>

        <DataTable
          columns={columns}
          data={data?.items || []}
          loading={isLoading}
          keyField={(r) => r.id}
          page={page}
          pageSize={12}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        open={reqOpen}
        onClose={() => setReqOpen(false)}
        title="Buat Permintaan Laboratorium"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReqOpen(false)}>Batal</Button>
            <Button disabled={!selectedAntrean || !jenis} loading={createMutation.isPending} onClick={() => createMutation.mutate()}>Simpan</Button>
          </>
        }
      >
        <div className="space-y-4">
          <SelectInput label="Pasien (yang sedang diperiksa)" required value={selectedAntrean} onChange={(e) => setSelectedAntrean(e.target.value)}>
            <option value="">Pilih pasien</option>
            {antreanData?.items.map((a: Antrean) => (
              <option key={a.id} value={a.kunjunganId}>{a.kunjungan?.pasien?.nama} ({a.kunjungan?.pasien?.noRm})</option>
            ))}
          </SelectInput>
          <TextInput label="Jenis Pemeriksaan" required placeholder="Contoh: Darah Lengkap, Urine, Gula Darah" value={jenis} onChange={(e) => setJenis(e.target.value)} />
          <SelectInput label="Prioritas" value={prioritas} onChange={(e) => setPrioritas(e.target.value)}>
            <option value="NORMAL">Normal</option>
            <option value="CEPAT">Cepat</option>
            <option value="URGENT">Urgent</option>
          </SelectInput>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!prosesTarget}
        message={`Mulai proses pemeriksaan "${prosesTarget?.jenis}"?`}
        confirmLabel="Proses"
        loading={statusMutation.isPending}
        onConfirm={() => {
          if (prosesTarget) statusMutation.mutate({ id: prosesTarget.id, status: "DIPROSES" });
        }}
        onCancel={() => setProsesTarget(null)}
      />

      <Modal
        open={!!hasilTarget}
        onClose={() => setHasilTarget(null)}
        title={`Input Hasil: ${hasilTarget?.jenis}`}
        description={hasilTarget ? `${hasilTarget.kunjungan?.pasien?.nama} • ${formatDateShort(hasilTarget.createdAt)}` : ""}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setHasilTarget(null)}>Batal</Button>
            <Button onClick={() => hasilMutation.mutate()} loading={hasilMutation.isPending}>Simpan Hasil</Button>
          </>
        }
      >
        <div className="space-y-3">
          {hasilItems.map((item, i) => (
            <div key={i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end p-3 bg-gray-50 rounded-md">
              <div className="sm:col-span-1">
                <TextInput label="Pemeriksaan" value={item.pemeriksaan} onChange={(e) => updateHasilItem(i, "pemeriksaan", e.target.value)} />
              </div>
              <TextInput label="Hasil" value={item.hasil || ""} onChange={(e) => updateHasilItem(i, "hasil", e.target.value)} />
              <TextInput label="Nilai Normal" value={item.nilaiNormal || ""} onChange={(e) => updateHasilItem(i, "nilaiNormal", e.target.value)} />
              <div className="flex gap-1 items-end">
                <TextInput label="Satuan" value={item.satuan || ""} onChange={(e) => updateHasilItem(i, "satuan", e.target.value)} />
                <Button variant="ghost" size="sm" onClick={() => removeHasilItem(i)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
              </div>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={addHasilItem}><Plus className="w-4 h-4" /> Tambah Baris</Button>
        </div>
      </Modal>
    </div>
  );
}
