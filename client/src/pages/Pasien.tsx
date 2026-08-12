import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { TextInput, SelectInput, DateInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { useDebounce } from "@/hooks/useDebounce";
import {
  listResource,
  createResource,
  updateResource,
  deleteResource,
} from "@/services/resource";
import type { Pasien } from "@/types/master";
import { calculateAge, formatDate } from "@/utils/format";

interface FormState {
  nik: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
  gender: string;
  alamat: string;
  telepon: string;
  pekerjaan: string;
  statusPerkawinan: string;
  namaKepalaKeluarga: string;
}

const emptyForm: FormState = {
  nik: "",
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  gender: "LAKI_LAKI",
  alamat: "",
  telepon: "",
  pekerjaan: "",
  statusPerkawinan: "",
  namaKepalaKeluarga: "",
};

export function PasienPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Pasien | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [detail, setDetail] = useState<Pasien | null>(null);
  const [deleting, setDeleting] = useState<Pasien | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["pasien", page, debouncedSearch],
    queryFn: () => listResource<Pasien>("pasien", { page, pageSize: 10, search: debouncedSearch }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["pasien"] });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (p: Pasien) => {
    setEditing(p);
    setForm({
      nik: p.nik,
      nama: p.nama,
      tempatLahir: p.tempatLahir || "",
      tanggalLahir: p.tanggalLahir ? p.tanggalLahir.slice(0, 10) : "",
      gender: p.gender,
      alamat: p.alamat || "",
      telepon: p.telepon || "",
      pekerjaan: p.pekerjaan || "",
      statusPerkawinan: p.statusPerkawinan || "",
      namaKepalaKeluarga: p.namaKepalaKeluarga || "",
    });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? updateResource<Pasien>("pasien", editing.id, { ...form, tanggalLahir: form.tanggalLahir || null })
        : createResource<Pasien>("pasien", { ...form, tanggalLahir: form.tanggalLahir || null }),
    onSuccess: () => {
      toast.success(editing ? "Data pasien berhasil diperbarui." : "Data pasien berhasil disimpan.");
      setModalOpen(false);
      invalidate();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Data pasien gagal disimpan. Silakan coba kembali.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteResource("pasien", deleting!.id),
    onSuccess: () => {
      toast.success("Data pasien berhasil dihapus.");
      setDeleting(null);
      invalidate();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Data pasien gagal dihapus.");
      setDeleting(null);
    },
  });

  const updateField = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const columns = [
    { key: "no", header: "No", render: (_: Pasien, i: number) => (page - 1) * 10 + i + 1 },
    { key: "rm", header: "RM", render: (p: Pasien) => <span className="font-medium">{p.noRm}</span> },
    { key: "nik", header: "NIK", render: (p: Pasien) => p.nik },
    { key: "nama", header: "Nama", render: (p: Pasien) => p.nama },
    { key: "gender", header: "Gender", render: (p: Pasien) => <StatusBadge status={p.gender} /> },
    { key: "umur", header: "Umur", render: (p: Pasien) => (calculateAge(p.tanggalLahir) ?? "-") + " th" },
    { key: "alamat", header: "Alamat", render: (p: Pasien) => p.alamat || "-" },
    { key: "telepon", header: "Telepon", render: (p: Pasien) => p.telepon || "-" },
    { key: "status", header: "Status", render: (p: Pasien) => <StatusBadge status={p.status} /> },
    {
      key: "aksi",
      header: "Aksi",
      render: (p: Pasien) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setDetail(p)} title="Detail">
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => openEdit(p)} title="Edit">
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleting(p)} title="Hapus">
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Data Pasien"
        description="Kelola data pasien puskesmas."
        action={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" /> Tambah Pasien
          </Button>
        }
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              className="input-base pl-9"
              placeholder="Cari nama, NIK, RM, atau telepon..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={data?.items || []}
          loading={isLoading}
          keyField={(p) => p.id}
          page={page}
          pageSize={10}
          total={data?.total}
          onPageChange={setPage}
          emptyAction={
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" /> Tambah Pasien
            </Button>
          }
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Pasien" : "Tambah Pasien"}
        description={editing ? `Nomor RM: ${editing.noRm}` : "Lengkapi identitas pasien baru."}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending}>
              Simpan
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextInput label="NIK" required placeholder="Nomor Induk Kependudukan" value={form.nik} onChange={(e) => updateField("nik", e.target.value)} />
          <TextInput label="Nama Lengkap" required value={form.nama} onChange={(e) => updateField("nama", e.target.value)} />
          <TextInput label="Tempat Lahir" value={form.tempatLahir} onChange={(e) => updateField("tempatLahir", e.target.value)} />
          <DateInput label="Tanggal Lahir" value={form.tanggalLahir} onChange={(e) => updateField("tanggalLahir", e.target.value)} />
          <SelectInput label="Jenis Kelamin" required value={form.gender} onChange={(e) => updateField("gender", e.target.value)}>
            <option value="LAKI_LAKI">Laki-laki</option>
            <option value="PEREMPUAN">Perempuan</option>
          </SelectInput>
          <SelectInput label="Status Pernikahan" value={form.statusPerkawinan} onChange={(e) => updateField("statusPerkawinan", e.target.value)}>
            <option value="">Pilih status</option>
            <option value="BELUM_KAWIN">Belum Kawin</option>
            <option value="KAWIN">Kawin</option>
            <option value="CERAI">Cerai</option>
          </SelectInput>
          <TextInput label="Nomor Telepon" value={form.telepon} onChange={(e) => updateField("telepon", e.target.value)} />
          <TextInput label="Pekerjaan" value={form.pekerjaan} onChange={(e) => updateField("pekerjaan", e.target.value)} />
          <TextInput label="Nama Kepala Keluarga" value={form.namaKepalaKeluarga} onChange={(e) => updateField("namaKepalaKeluarga", e.target.value)} />
          <div className="sm:col-span-2">
            <TextInput label="Alamat" value={form.alamat} onChange={(e) => updateField("alamat", e.target.value)} />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Detail Pasien"
        description={detail?.noRm}
      >
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-gray-500">Nama</p><p className="font-medium">{detail.nama}</p></div>
              <div><p className="text-gray-500">NIK</p><p className="font-medium">{detail.nik}</p></div>
              <div><p className="text-gray-500">Tempat, Tgl Lahir</p><p className="font-medium">{detail.tempatLahir || "-"}, {formatDate(detail.tanggalLahir)}</p></div>
              <div><p className="text-gray-500">Umur</p><p className="font-medium">{calculateAge(detail.tanggalLahir) ?? "-"} tahun</p></div>
              <div><p className="text-gray-500">Gender</p><p className="font-medium"><StatusBadge status={detail.gender} /></p></div>
              <div><p className="text-gray-500">Status</p><p className="font-medium"><StatusBadge status={detail.status} /></p></div>
              <div><p className="text-gray-500">Telepon</p><p className="font-medium">{detail.telepon || "-"}</p></div>
              <div><p className="text-gray-500">Pekerjaan</p><p className="font-medium">{detail.pekerjaan || "-"}</p></div>
              <div className="col-span-2"><p className="text-gray-500">Alamat</p><p className="font-medium">{detail.alamat || "-"}</p></div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        message={`Apakah Anda yakin ingin menghapus data pasien "${deleting?.nama}"?`}
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
