import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { TextInput, SelectInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useMasterData } from "@/hooks/useMasterData";
import type { Diagnosis } from "@/types/master";

export function DiagnosisPage() {
  const crud = useMasterData<Diagnosis>("diagnosis", (f) => ({
    kode: String(f.kode || "").toUpperCase(),
    nama: String(f.nama || ""),
    tipe: String(f.tipe || "PRIMER"),
  }));

  const columns = [
    { key: "no", header: "No", render: (_: Diagnosis, i: number) => crud.page * 10 - 9 + i },
    { key: "kode", header: "Kode", render: (d: Diagnosis) => <span className="font-medium">{d.kode}</span> },
    { key: "nama", header: "Nama Diagnosis", render: (d: Diagnosis) => d.nama },
    { key: "tipe", header: "Tipe", render: (d: Diagnosis) => <StatusBadge status={d.tipe || "PRIMER"} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (d: Diagnosis) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => crud.openEdit(d, { kode: d.kode, nama: d.nama, tipe: d.tipe || "PRIMER" })}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => crud.setDeleting(d)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Diagnosis"
        description="Kelola katalog diagnosis."
        action={
          <Button onClick={() => crud.openCreate({ kode: "", nama: "", tipe: "PRIMER" })}>
            <Plus className="w-4 h-4" /> Tambah Diagnosis
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari nama atau kode diagnosis..." value={crud.search} onChange={(e) => { crud.setSearch(e.target.value); crud.setPage(1); }} />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={crud.data?.items || []}
          loading={crud.isLoading}
          keyField={(d) => d.id}
          page={crud.page}
          pageSize={10}
          total={crud.data?.total}
          onPageChange={crud.setPage}
          emptyAction={<Button onClick={() => crud.openCreate({ kode: "", nama: "", tipe: "PRIMER" })}><Plus className="w-4 h-4" /> Tambah Diagnosis</Button>}
        />
      </Card>

      <Modal
        open={crud.modalOpen}
        onClose={() => crud.setModalOpen(false)}
        title={crud.editing ? "Edit Diagnosis" : "Tambah Diagnosis"}
        footer={
          <>
            <Button variant="secondary" onClick={() => crud.setModalOpen(false)}>Batal</Button>
            <Button onClick={() => crud.saveMutation.mutate()} loading={crud.saveMutation.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4">
          <TextInput label="Kode" required placeholder="Contoh: J00" value={String(crud.form.kode || "")} onChange={(e) => crud.setField("kode", e.target.value)} />
          <TextInput label="Nama Diagnosis" required value={String(crud.form.nama || "")} onChange={(e) => crud.setField("nama", e.target.value)} />
          <SelectInput label="Tipe" value={String(crud.form.tipe || "PRIMER")} onChange={(e) => crud.setField("tipe", e.target.value)}>
            <option value="PRIMER">Primer</option>
            <option value="SEKUNDER">Sekunder</option>
          </SelectInput>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!crud.deleting}
        message={`Apakah Anda yakin ingin menghapus diagnosis "${(crud.deleting as Diagnosis)?.nama}"?`}
        loading={crud.deleteMutation.isPending}
        onConfirm={() => crud.deleteMutation.mutate()}
        onCancel={() => crud.setDeleting(null)}
      />
    </div>
  );
}
