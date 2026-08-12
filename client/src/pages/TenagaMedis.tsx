import { useQuery } from "@tanstack/react-query";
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
import { listResource } from "@/services/resource";
import type { TenagaMedis, Poli } from "@/types/master";

export function TenagaMedisPage() {
  const { data: poliData } = useQuery({
    queryKey: ["poli", "all"],
    queryFn: () => listResource<Poli>("poli", { pageSize: 100 }),
  });

  const crud = useMasterData<TenagaMedis>("tenaga-medis", (f) => ({
    nama: String(f.nama || ""),
    nip: f.nip ? String(f.nip) : null,
    jabatan: f.jabatan ? String(f.jabatan) : null,
    profesi: f.profesi ? String(f.profesi) : null,
    poliId: f.poliId ? Number(f.poliId) : null,
    nomorSip: f.nomorSip ? String(f.nomorSip) : null,
  }));

  const poliOptions = poliData?.items || [];

  const columns = [
    { key: "no", header: "No", render: (_: TenagaMedis, i: number) => crud.page * 10 - 9 + i },
    { key: "nama", header: "Nama", render: (t: TenagaMedis) => <span className="font-medium">{t.nama}</span> },
    { key: "nip", header: "NIP", render: (t: TenagaMedis) => t.nip || "-" },
    { key: "jabatan", header: "Jabatan", render: (t: TenagaMedis) => t.jabatan || "-" },
    { key: "profesi", header: "Profesi", render: (t: TenagaMedis) => t.profesi || "-" },
    { key: "poli", header: "Poli", render: (t: TenagaMedis) => t.poli?.nama || "-" },
    { key: "status", header: "Status", render: (t: TenagaMedis) => <StatusBadge status={t.status} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (t: TenagaMedis) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => crud.openEdit(t, { nama: t.nama, nip: t.nip || "", jabatan: t.jabatan || "", profesi: t.profesi || "", poliId: t.poliId || "", nomorSip: t.nomorSip || "" })}>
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
        title="Tenaga Medis"
        description="Kelola data tenaga medis puskesmas."
        action={
          <Button onClick={() => crud.openCreate({ nama: "", nip: "", jabatan: "", profesi: "", poliId: "", nomorSip: "" })}>
            <Plus className="w-4 h-4" /> Tambah Tenaga Medis
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari nama atau NIP..." value={crud.search} onChange={(e) => { crud.setSearch(e.target.value); crud.setPage(1); }} />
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
          emptyAction={<Button onClick={() => crud.openCreate({ nama: "", nip: "", jabatan: "", profesi: "", poliId: "", nomorSip: "" })}><Plus className="w-4 h-4" /> Tambah Tenaga Medis</Button>}
        />
      </Card>

      <Modal
        open={crud.modalOpen}
        onClose={() => crud.setModalOpen(false)}
        title={crud.editing ? "Edit Tenaga Medis" : "Tambah Tenaga Medis"}
        footer={
          <>
            <Button variant="secondary" onClick={() => crud.setModalOpen(false)}>Batal</Button>
            <Button onClick={() => crud.saveMutation.mutate()} loading={crud.saveMutation.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextInput label="Nama" required value={String(crud.form.nama || "")} onChange={(e) => crud.setField("nama", e.target.value)} />
          <TextInput label="NIP" value={String(crud.form.nip || "")} onChange={(e) => crud.setField("nip", e.target.value)} />
          <TextInput label="Jabatan" value={String(crud.form.jabatan || "")} onChange={(e) => crud.setField("jabatan", e.target.value)} />
          <TextInput label="Profesi" value={String(crud.form.profesi || "")} onChange={(e) => crud.setField("profesi", e.target.value)} />
          <SelectInput label="Poli" value={String(crud.form.poliId || "")} onChange={(e) => crud.setField("poliId", e.target.value)}>
            <option value="">Pilih poli</option>
            {poliOptions.map((p) => (
              <option key={p.id} value={p.id}>{p.nama}</option>
            ))}
          </SelectInput>
          <TextInput label="Nomor SIP" value={String(crud.form.nomorSip || "")} onChange={(e) => crud.setField("nomorSip", e.target.value)} />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!crud.deleting}
        message={`Apakah Anda yakin ingin menghapus tenaga medis "${(crud.deleting as TenagaMedis)?.nama}"?`}
        loading={crud.deleteMutation.isPending}
        onConfirm={() => crud.deleteMutation.mutate()}
        onCancel={() => crud.setDeleting(null)}
      />
    </div>
  );
}
