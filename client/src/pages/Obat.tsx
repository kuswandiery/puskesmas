import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { TextInput, NumberInput, DateInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useMasterData } from "@/hooks/useMasterData";
import type { Obat } from "@/types/master";
import { formatDate } from "@/utils/format";

function stokBadge(o: Obat) {
  if (o.stok <= 0) return "BATAL";
  if (o.stok <= o.stokMinimum) return "MENUNGGU";
  return "SELESAI";
}

export function ObatPage() {
  const crud = useMasterData<Obat>("obat", (f) => ({
    kode: String(f.kode || "").toUpperCase(),
    nama: String(f.nama || ""),
    satuan: f.satuan ? String(f.satuan) : null,
    stok: Number(f.stok) || 0,
    stokMinimum: Number(f.stokMinimum) || 0,
    expiredAt: f.expiredAt ? String(f.expiredAt) : null,
  }));

  const columns = [
    { key: "no", header: "No", render: (_: Obat, i: number) => crud.page * 10 - 9 + i },
    { key: "kode", header: "Kode", render: (o: Obat) => <span className="font-medium">{o.kode}</span> },
    { key: "nama", header: "Nama Obat", render: (o: Obat) => o.nama },
    { key: "satuan", header: "Satuan", render: (o: Obat) => o.satuan || "-" },
    { key: "stok", header: "Stok", render: (o: Obat) => <span className="font-medium">{o.stok}</span> },
    { key: "min", header: "Min", render: (o: Obat) => o.stokMinimum },
    { key: "expired", header: "Kedaluwarsa", render: (o: Obat) => formatDate(o.expiredAt) },
    { key: "status", header: "Status", render: (o: Obat) => <StatusBadge status={stokBadge(o)} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (o: Obat) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => crud.openEdit(o, { kode: o.kode, nama: o.nama, satuan: o.satuan || "", stok: o.stok, stokMinimum: o.stokMinimum, expiredAt: o.expiredAt ? o.expiredAt.slice(0, 10) : "" })}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => crud.setDeleting(o)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Obat"
        description="Kelola data obat dan stok."
        action={
          <Button onClick={() => crud.openCreate({ kode: "", nama: "", satuan: "", stok: 0, stokMinimum: 0, expiredAt: "" })}>
            <Plus className="w-4 h-4" /> Tambah Obat
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari nama atau kode obat..." value={crud.search} onChange={(e) => { crud.setSearch(e.target.value); crud.setPage(1); }} />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={crud.data?.items || []}
          loading={crud.isLoading}
          keyField={(o) => o.id}
          page={crud.page}
          pageSize={10}
          total={crud.data?.total}
          onPageChange={crud.setPage}
          emptyAction={<Button onClick={() => crud.openCreate({ kode: "", nama: "", satuan: "", stok: 0, stokMinimum: 0, expiredAt: "" })}><Plus className="w-4 h-4" /> Tambah Obat</Button>}
        />
      </Card>

      <Modal
        open={crud.modalOpen}
        onClose={() => crud.setModalOpen(false)}
        title={crud.editing ? "Edit Obat" : "Tambah Obat"}
        footer={
          <>
            <Button variant="secondary" onClick={() => crud.setModalOpen(false)}>Batal</Button>
            <Button onClick={() => crud.saveMutation.mutate()} loading={crud.saveMutation.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextInput label="Kode" required value={String(crud.form.kode || "")} onChange={(e) => crud.setField("kode", e.target.value)} />
          <TextInput label="Nama Obat" required value={String(crud.form.nama || "")} onChange={(e) => crud.setField("nama", e.target.value)} />
          <TextInput label="Satuan" placeholder="Strip, botol, sachet" value={String(crud.form.satuan || "")} onChange={(e) => crud.setField("satuan", e.target.value)} />
          <NumberInput label="Stok" value={Number(crud.form.stok) || 0} onChange={(e) => crud.setField("stok", e.target.value)} />
          <NumberInput label="Minimum Stok" value={Number(crud.form.stokMinimum) || 0} onChange={(e) => crud.setField("stokMinimum", e.target.value)} />
          <DateInput label="Tanggal Kedaluwarsa" value={String(crud.form.expiredAt || "")} onChange={(e) => crud.setField("expiredAt", e.target.value)} />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!crud.deleting}
        message={`Apakah Anda yakin ingin menghapus obat "${(crud.deleting as Obat)?.nama}"?`}
        loading={crud.deleteMutation.isPending}
        onConfirm={() => crud.deleteMutation.mutate()}
        onCancel={() => crud.setDeleting(null)}
      />
    </div>
  );
}
