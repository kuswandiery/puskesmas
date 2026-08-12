import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Stethoscope, User, Activity } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextInput, NumberInput, Textarea, SelectInput } from "@/components/ui/Inputs";
import { StatusBadge } from "@/components/ui/Badge";
import { listAntrean, antreanAction } from "@/services/pelayanan";
import { listResource } from "@/services/resource";
import { savePemeriksaan } from "@/services/pemeriksaan";
import type { Diagnosis, Tindakan } from "@/types/master";
import type { Antrean } from "@/types/pelayanan";
import { formatTime } from "@/utils/time";

export function PemeriksaanPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Antrean | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [keluhan, setKeluhan] = useState("");
  const [riwayat, setRiwayat] = useState("");
  const [pemeriksaanFisik, setPemeriksaanFisik] = useState("");
  const [catatan, setCatatan] = useState("");

  const [td, setTd] = useState("");
  const [suhu, setSuhu] = useState("");
  const [nadi, setNadi] = useState("");
  const [respirasi, setRespirasi] = useState("");
  const [berat, setBerat] = useState("");
  const [tinggi, setTinggi] = useState("");

  const [selectedDiagnosis, setSelectedDiagnosis] = useState<number[]>([]);
  const [diagnosisUtama, setDiagnosisUtama] = useState("");
  const [selectedTindakan, setSelectedTindakan] = useState<number[]>([]);

  const { data: antreanData, isLoading } = useQuery({
    queryKey: ["antrean", "pemeriksaan"],
    queryFn: () => listAntrean({ page: 1, pageSize: 50, status: "DIPERIKSA" }),
    refetchInterval: 15000,
  });

  const { data: dxData } = useQuery({
    queryKey: ["diagnosis", "all"],
    queryFn: () => listResource<Diagnosis>("diagnosis", { pageSize: 100 }),
  });
  const { data: tindakanData } = useQuery({
    queryKey: ["tindakan", "all"],
    queryFn: () => listResource<Tindakan>("tindakan", { pageSize: 100 }),
  });

  const selectPatient = async (a: Antrean) => {
    setSelected(a);
    setLoadingDetail(true);
    setSelectedDiagnosis([]);
    setSelectedTindakan([]);
    setDiagnosisUtama("");
    setKeluhan("");
    setRiwayat("");
    setPemeriksaanFisik("");
    setCatatan("");
    setTd("");
    setSuhu("");
    setNadi("");
    setRespirasi("");
    setBerat("");
    setTinggi("");
    setLoadingDetail(false);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      savePemeriksaan({
        kunjunganId: selected!.kunjunganId,
        keluhan: keluhan || undefined,
        riwayatPenyakit: riwayat || undefined,
        pemeriksaanFisik: pemeriksaanFisik || undefined,
        catatanDokter: catatan || undefined,
        tandaVital: {
          tekananDarah: td || undefined,
          suhu: suhu ? Number(suhu) : undefined,
          nadi: nadi ? Number(nadi) : undefined,
          respirasi: respirasi ? Number(respirasi) : undefined,
          beratBadan: berat ? Number(berat) : undefined,
          tinggiBadan: tinggi ? Number(tinggi) : undefined,
        },
        diagnosisIds: selectedDiagnosis,
        diagnosisUtama: diagnosisUtama ? Number(diagnosisUtama) : undefined,
        tindakanIds: selectedTindakan,
      }),
    onSuccess: async () => {
      toast.success("Data pemeriksaan berhasil disimpan.");
      await antreanAction(selected!.id, "selesai").catch(() => undefined);
      queryClient.invalidateQueries({ queryKey: ["antrean"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setSelected(null);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Pemeriksaan gagal disimpan."),
  });

  const toggleDiagnosis = (id: number) =>
    setSelectedDiagnosis((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleTindakan = (id: number) =>
    setSelectedTindakan((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div>
      <PageHeader title="Pemeriksaan" description="Lakukan pemeriksaan pasien yang sedang diperiksa." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-base font-semibold text-gray-800">Pasien Diperiksa</h3>
          </div>
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {isLoading && <p className="p-4 text-sm text-gray-400">Memuat...</p>}
            {antreanData?.items.length === 0 && !isLoading && <p className="p-4 text-sm text-gray-400">Tidak ada pasien sedang diperiksa.</p>}
            {antreanData?.items.map((a) => (
              <button
                key={a.id}
                onClick={() => selectPatient(a)}
                className={`w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition ${
                  selected?.id === a.id ? "bg-primary-50" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center font-bold">
                    {String(a.nomor).padStart(2, "0")}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{a.kunjungan?.pasien?.nama}</p>
                    <p className="text-xs text-gray-400">
                      {a.kunjungan?.poli?.nama} • {a.kunjungan?.pasien?.noRm} • {formatTime(a.createdAt)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {!selected ? (
            <Card className="p-8 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <Stethoscope className="w-7 h-7 text-gray-400" />
              </div>
              <p className="font-medium text-gray-600">Pilih pasien dari daftar</p>
              <p className="text-sm text-gray-400 mt-1">Pilih pasien yang sedang diperiksa untuk memulai.</p>
            </Card>
          ) : (
            <>
              <Card className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold">
                    {selected.kunjungan?.pasien?.nama.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{selected.kunjungan?.pasien?.nama}</p>
                    <p className="text-xs text-gray-400">{selected.kunjungan?.pasien?.noRm} • {selected.kunjungan?.pasien?.nik}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2 text-xs text-gray-500">
                    <User className="w-4 h-4" /> {selected.kunjungan?.poli?.nama}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <NumberInput label="Berat Badan (kg)" value={berat} onChange={(e) => setBerat(e.target.value)} />
                  <NumberInput label="Tinggi Badan (cm)" value={tinggi} onChange={(e) => setTinggi(e.target.value)} />
                  <TextInput label="Tekanan Darah" placeholder="120/80" value={td} onChange={(e) => setTd(e.target.value)} />
                  <NumberInput label="Suhu (°C)" value={suhu} onChange={(e) => setSuhu(e.target.value)} />
                  <NumberInput label="Nadi" value={nadi} onChange={(e) => setNadi(e.target.value)} />
                  <NumberInput label="Respirasi" value={respirasi} onChange={(e) => setRespirasi(e.target.value)} />
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary-600" /> Pemeriksaan Klinis
                </h3>
                <div className="space-y-4">
                  <Textarea label="Keluhan Utama" value={keluhan} onChange={(e) => setKeluhan(e.target.value)} />
                  <Textarea label="Riwayat Penyakit" value={riwayat} onChange={(e) => setRiwayat(e.target.value)} />
                  <Textarea label="Pemeriksaan Fisik" value={pemeriksaanFisik} onChange={(e) => setPemeriksaanFisik(e.target.value)} />
                  <Textarea label="Catatan Dokter" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="text-base font-semibold text-gray-800 mb-3">Diagnosis</h3>
                <div className="mb-4">
                  <SelectInput label="Diagnosis Utama" value={diagnosisUtama} onChange={(e) => setDiagnosisUtama(e.target.value)}>
                    <option value="">Pilih diagnosis utama</option>
                    {(dxData?.items || []).map((d) => (
                      <option key={d.id} value={d.id} disabled={!selectedDiagnosis.includes(d.id)}>{d.kode} - {d.nama}</option>
                    ))}
                  </SelectInput>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(dxData?.items || []).map((d) => (
                    <button
                      key={d.id}
                      onClick={() => toggleDiagnosis(d.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        selectedDiagnosis.includes(d.id)
                          ? "bg-primary-600 text-white border-primary-600"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {d.kode} - {d.nama}
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="text-base font-semibold text-gray-800 mb-3">Tindakan</h3>
                <div className="flex flex-wrap gap-2">
                  {(tindakanData?.items || []).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => toggleTindakan(t.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        selectedTindakan.includes(t.id)
                          ? "bg-primary-600 text-white border-primary-600"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {t.kode} - {t.nama}
                    </button>
                  ))}
                </div>
              </Card>

              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setSelected(null)}>Batal</Button>
                <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending} disabled={loadingDetail}>
                  Simpan Pemeriksaan & Selesaikan
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
