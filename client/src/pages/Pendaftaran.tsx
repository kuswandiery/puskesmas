import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Search, UserPlus, CheckCircle2, ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextInput, SelectInput, DateInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/Badge";
import { useDebounce } from "@/hooks/useDebounce";
import { listResource, createResource } from "@/services/resource";
import { createKunjungan } from "@/services/pelayanan";
import type { Pasien, Poli } from "@/types/master";
import type { TenagaMedis } from "@/types/master";
import type { PendaftaranResult } from "@/types/pelayanan";
import { formatDate } from "@/utils/format";

export function PendaftaranPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const [pasienBaruOpen, setPasienBaruOpen] = useState(false);
  const [selected, setSelected] = useState<Pasien | null>(null);

  const [poliId, setPoliId] = useState("");
  const [dokterId, setDokterId] = useState("");
  const [jenisPembayaran, setJenisPembayaran] = useState("UMUM");

  const [result, setResult] = useState<PendaftaranResult | null>(null);

  const { data: hasilCari, isLoading: searching } = useQuery({
    queryKey: ["pendaftaran-cari", debouncedSearch],
    queryFn: () => listResource<Pasien>("pasien", { page: 1, pageSize: 8, search: debouncedSearch }),
    enabled: debouncedSearch.length > 0,
  });

  const { data: poliData } = useQuery({
    queryKey: ["poli", "all"],
    queryFn: () => listResource<Poli>("poli", { pageSize: 100 }),
  });
  const { data: tmData } = useQuery({
    queryKey: ["tenaga-medis", "all"],
    queryFn: () => listResource<TenagaMedis>("tenaga-medis", { pageSize: 100 }),
  });

  const polis = poliData?.items || [];
  const dokterList = (tmData?.items || []).filter((t) => t.profesi === "Dokter" || t.jabatan === "Dokter");

  const [form, setForm] = useState({
    nik: "",
    nama: "",
    tempatLahir: "",
    tanggalLahir: "",
    gender: "LAKI_LAKI",
    alamat: "",
    telepon: "",
  });

  const createPasien = useMutation({
    mutationFn: () =>
      createResource<Pasien>("pasien", {
        ...form,
        tanggalLahir: form.tanggalLahir || null,
      }),
    onSuccess: (p) => {
      toast.success("Pasien baru berhasil didaftarkan.");
      setSelected(p);
      setPasienBaruOpen(false);
      setSearch(p.nama);
      setForm({ nik: "", nama: "", tempatLahir: "", tanggalLahir: "", gender: "LAKI_LAKI", alamat: "", telepon: "" });
      queryClient.invalidateQueries({ queryKey: ["pendaftaran-cari"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Gagal menyimpan pasien."),
  });

  const daftarMutation = useMutation({
    mutationFn: () =>
      createKunjungan({
        pasienId: selected!.id,
        poliId: Number(poliId),
        dokterId: dokterId ? Number(dokterId) : undefined,
        jenisPembayaran,
      }),
    onSuccess: (res) => {
      toast.success(res.antrean ? `Nomor antrean ${res.antrean.nomor}` : "Pasien berhasil didaftarkan.");
      setResult(res);
      queryClient.invalidateQueries({ queryKey: ["antrean"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Pendaftaran gagal."),
  });

  const reset = () => {
    setResult(null);
    setSelected(null);
    setSearch("");
    setPoliId("");
    setDokterId("");
    setJenisPembayaran("UMUM");
  };

  return (
    <div>
      <PageHeader title="Pendaftaran" description="Daftarkan pasien untuk pelayanan puskesmas." />

      {result ? (
        <Card className="p-8 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Pendaftaran Berhasil</h2>
          <p className="text-sm text-gray-500 mt-1">
            {result.kunjungan.pasien?.nama} - {result.kunjungan.poli?.nama}
          </p>
          <div className="mt-6 p-6 bg-primary-50 border border-primary-200 rounded-lg">
            <p className="text-sm text-primary-700 font-medium">Nomor Antrean</p>
            <p className="text-5xl font-bold text-primary-700 mt-2">{result.antrean.nomor}</p>
          </div>
          <div className="flex gap-2 mt-8">
            <Button onClick={reset}>
              <ClipboardList className="w-4 h-4" /> Pendaftaran Baru
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-800">
                {selected ? "Pasien Terpilih" : "Cari Pasien"}
              </h3>
              <Button variant="secondary" size="sm" onClick={() => setPasienBaruOpen(true)}>
                <UserPlus className="w-4 h-4" /> Daftarkan Pasien Baru
              </Button>
            </div>

            {!selected && (
              <>
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    className="input-base pl-9"
                    placeholder="Cari nama, NIK, atau nomor RM..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {debouncedSearch && searching && <p className="text-sm text-gray-400 py-4">Mencari...</p>}
                {debouncedSearch && !searching && hasilCari && hasilCari.items.length === 0 && (
                  <p className="text-sm text-gray-500 py-4">
                    Pasien tidak ditemukan. Silakan{" "}
                    <button className="text-primary-600 font-medium" onClick={() => setPasienBaruOpen(true)}>
                      daftarkan pasien baru
                    </button>.
                  </p>
                )}
                {hasilCari && hasilCari.items.length > 0 && (
                  <div className="divide-y divide-gray-100">
                    {hasilCari.items.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelected(p);
                          setSearch("");
                        }}
                        className="w-full flex items-center justify-between py-3 text-left hover:bg-gray-50 rounded-md px-2 transition"
                      >
                        <div>
                          <p className="font-medium text-gray-800">{p.nama}</p>
                          <p className="text-xs text-gray-400">
                            {p.noRm} • {p.nik}
                          </p>
                        </div>
                        <StatusBadge status={p.gender} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {selected && (
              <div className="p-4 bg-gray-50 rounded-md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{selected.nama}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{selected.noRm} • {selected.nik}</p>
                    <p className="text-xs text-gray-400">
                      {selected.tempatLahir}, {formatDate(selected.tanggalLahir)} • {formatDate(selected.tanggalLahir) === "-" ? "-" : ""}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Ganti</Button>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="text-base font-semibold text-gray-800 mb-4">Form Pendaftaran</h3>
            {!selected ? (
              <p className="text-sm text-gray-400">Pilih atau daftarkan pasien terlebih dahulu.</p>
            ) : (
              <div className="space-y-4">
                <SelectInput label="Poli Tujuan" required value={poliId} onChange={(e) => setPoliId(e.target.value)}>
                  <option value="">Pilih poli</option>
                  {polis.map((p) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </SelectInput>
                <SelectInput label="Dokter" value={dokterId} onChange={(e) => setDokterId(e.target.value)}>
                  <option value="">Belum ditentukan</option>
                  {dokterList.map((d) => (
                    <option key={d.id} value={d.id}>{d.nama}</option>
                  ))}
                </SelectInput>
                <SelectInput label="Jenis Pembayaran" value={jenisPembayaran} onChange={(e) => setJenisPembayaran(e.target.value)}>
                  <option value="UMUM">Umum</option>
                  <option value="BPJS">BPJS</option>
                  <option value="GRATIS">Gratis</option>
                </SelectInput>
                <Button className="w-full" disabled={!poliId} loading={daftarMutation.isPending} onClick={() => daftarMutation.mutate()}>
                  Daftarkan & Buat Antrean
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={pasienBaruOpen}
        onClose={() => setPasienBaruOpen(false)}
        title="Daftarkan Pasien Baru"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPasienBaruOpen(false)}>Batal</Button>
            <Button onClick={() => createPasien.mutate()} loading={createPasien.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextInput label="NIK" required value={form.nik} onChange={(e) => setForm((f) => ({ ...f, nik: e.target.value }))} />
          <TextInput label="Nama Lengkap" required value={form.nama} onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))} />
          <TextInput label="Tempat Lahir" value={form.tempatLahir} onChange={(e) => setForm((f) => ({ ...f, tempatLahir: e.target.value }))} />
          <DateInput label="Tanggal Lahir" value={form.tanggalLahir} onChange={(e) => setForm((f) => ({ ...f, tanggalLahir: e.target.value }))} />
          <SelectInput label="Jenis Kelamin" value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}>
            <option value="LAKI_LAKI">Laki-laki</option>
            <option value="PEREMPUAN">Perempuan</option>
          </SelectInput>
          <TextInput label="Telepon" value={form.telepon} onChange={(e) => setForm((f) => ({ ...f, telepon: e.target.value }))} />
          <div className="sm:col-span-2">
            <TextInput label="Alamat" value={form.alamat} onChange={(e) => setForm((f) => ({ ...f, alamat: e.target.value }))} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
