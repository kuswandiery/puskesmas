import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { TextInput, NumberInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useMasterData } from "@/hooks/useMasterData";
import type { Tindakan } from "@/types/master";
import { formatNumber } from "@/utils/format";

export function TindakanPage() {
  const crud = useMasterData<Tindakan>("tindakan", (f) => ({
    kode: String(f.kode || "").toUpperCase(),
    nama: String(f.nama || ""),
    tarif: f.tarif === "" || f.tarif === undefined ? 0 : Number(f.tarif),
  }));

  const columns = [
    { key: "no", header: "No", render: (_: Tindakan, i: number) => crud.page * 10 - 9 + i },
    { key: "kode", header: "Kode", render: (t: Tindakan) => <span className="font-medium">{t.kode}</span> },
    { key: "nama", header: "Nama Tindakan", render: (t: Tindakan) => t.nama },
    { key: "tarif", header: "Tarif", render: (t: Tindakan) => `Rp ${formatNumber(Number(t.tarif) || 0)}` },
    {
      key: "aksi",
      header: "Aksi",
      render: (t: Tindakan) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => crud.openEdit(t, { kode: t.kode, nama: t.nama, tarif: Number(t.tarif) || 0 })}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => crud.setDeleting(t)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Tindakan"
        description="Kelola katalog tindakan medis."
        action={
          <Button onClick={() => crud.openCreate({ kode: "", nama: "", tarif: 0 })}>
            <Plus className="w-4 h-4" /> Tambah Tindakan
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari nama atau kode tindakan..." value={crud.search} onChange={(e) => { crud.setSearch(e.target.value); crud.setPage(1); }} />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={crud.data?.items || []}
          loading={crud.isLoading}
          keyField={(t) => t.id}
          page={crud.page}
          pageSize={10}
          total={crud.data?.total}
          onPageChange={crud.setPage}
          emptyAction={<Button onClick={() => crud.openCreate({ kode: "", nama: "", tarif: 0 })}><Plus className="w-4 h-4" /> Tambah Tindakan</Button>}
        />
      </Card>

      <Modal
        open={crud.modalOpen}
        onClose={() => crud.setModalOpen(false)}
        title={crud.editing ? "Edit Tindakan" : "Tambah Tindakan"}
        footer={
          <>
            <Button variant="secondary" onClick={() => crud.setModalOpen(false)}>Batal</Button>
            <Button onClick={() => crud.saveMutation.mutate()} loading={crud.saveMutation.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4">
          <TextInput label="Kode" required value={String(crud.form.kode || "")} onChange={(e) => crud.setField("kode", e.target.value)} />
          <TextInput label="Nama Tindakan" required value={String(crud.form.nama || "")} onChange={(e) => crud.setField("nama", e.target.value)} />
          <NumberInput label="Tarif" value={Number(crud.form.tarif) || 0} onChange={(e) => crud.setField("tarif", e.target.value)} />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!crud.deleting}
        message={`Apakah Anda yakin ingin menghapus tindakan "${(crud.deleting as Tindakan)?.nama}"?`}
        loading={crud.deleteMutation.isPending}
        onConfirm={() => crud.deleteMutation.mutate()}
        onCancel={() => crud.setDeleting(null)}
      />
    </div>
  );
}
