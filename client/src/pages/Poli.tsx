import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useMasterData } from "@/hooks/useMasterData";
import type { Poli } from "@/types/master";

export function PoliPage() {
  const crud = useMasterData<Poli>("poli", (f) => ({
    kode: String(f.kode || "").toUpperCase(),
    nama: String(f.nama || ""),
    deskripsi: f.deskripsi ? String(f.deskripsi) : null,
  }));

  const columns = [
    { key: "no", header: "No", render: (_: Poli, i: number) => crud.page * 10 - 9 + i },
    { key: "kode", header: "Kode", render: (p: Poli) => <span className="font-medium">{p.kode}</span> },
    { key: "nama", header: "Nama Poli", render: (p: Poli) => p.nama },
    { key: "deskripsi", header: "Deskripsi", render: (p: Poli) => p.deskripsi || "-" },
    {
      key: "aksi",
      header: "Aksi",
      render: (p: Poli) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => crud.openEdit(p, { kode: p.kode, nama: p.nama, deskripsi: p.deskripsi || "" })}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => crud.setDeleting(p)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Poli"
        description="Kelola poli pelayanan puskesmas."
        action={
          <Button onClick={() => crud.openCreate({ kode: "", nama: "", deskripsi: "" })}>
            <Plus className="w-4 h-4" /> Tambah Poli
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari nama atau kode poli..." value={crud.search} onChange={(e) => { crud.setSearch(e.target.value); crud.setPage(1); }} />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={crud.data?.items || []}
          loading={crud.isLoading}
          keyField={(p) => p.id}
          page={crud.page}
          pageSize={10}
          total={crud.data?.total}
          onPageChange={crud.setPage}
          emptyAction={<Button onClick={() => crud.openCreate({ kode: "", nama: "", deskripsi: "" })}><Plus className="w-4 h-4" /> Tambah Poli</Button>}
        />
      </Card>

      <Modal
        open={crud.modalOpen}
        onClose={() => crud.setModalOpen(false)}
        title={crud.editing ? "Edit Poli" : "Tambah Poli"}
        footer={
          <>
            <Button variant="secondary" onClick={() => crud.setModalOpen(false)}>Batal</Button>
            <Button onClick={() => crud.saveMutation.mutate()} loading={crud.saveMutation.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4">
          <TextInput label="Kode" required placeholder="Contoh: UMUM" value={String(crud.form.kode || "")} onChange={(e) => crud.setField("kode", e.target.value)} />
          <TextInput label="Nama Poli" required value={String(crud.form.nama || "")} onChange={(e) => crud.setField("nama", e.target.value)} />
          <TextInput label="Deskripsi" value={String(crud.form.deskripsi || "")} onChange={(e) => crud.setField("deskripsi", e.target.value)} />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!crud.deleting}
        message={`Apakah Anda yakin ingin menghapus poli "${(crud.deleting as Poli)?.nama}"?`}
        loading={crud.deleteMutation.isPending}
        onConfirm={() => crud.deleteMutation.mutate()}
        onCancel={() => crud.setDeleting(null)}
      />
    </div>
  );
}
