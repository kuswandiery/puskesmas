import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, FileText, Stethoscope, FlaskConical, Pill } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, LoadingState, ErrorState } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { useDebounce } from "@/hooks/useDebounce";
import { listResource } from "@/services/resource";
import { getRekamMedis } from "@/services/pemeriksaan";
import type { Pasien } from "@/types/master";
import type { Kunjungan } from "@/types/pelayanan";
import { formatDateShort, formatTime } from "@/utils/time";
import { calculateAge } from "@/utils/format";

export function RekamMedisPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [pasienId, setPasienId] = useState<number | null>(null);

  const { data: hasilCari, isLoading: searching } = useQuery({
    queryKey: ["rekam-cari", debouncedSearch],
    queryFn: () => listResource<Pasien>("pasien", { page: 1, pageSize: 6, search: debouncedSearch }),
    enabled: debouncedSearch.length > 0,
  });

  const { data: rm, isLoading, isError, refetch } = useQuery({
    queryKey: ["rekam-medis", pasienId],
    queryFn: () => getRekamMedis(pasienId!),
    enabled: !!pasienId,
  });

  return (
    <div>
      <PageHeader title="Rekam Medis" description="Riwayat rekam medis pasien." />

      <Card className="mb-4">
        <div className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              className="input-base pl-9"
              placeholder="Cari pasien berdasarkan nama, NIK, atau RM..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {debouncedSearch && hasilCari && hasilCari.items.length > 0 && (
            <div className="mt-3 space-y-2">
              {hasilCari.items.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setPasienId(p.id);
                    setSearch("");
                  }}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-primary-50 rounded-md transition text-left"
                >
                  <div>
                    <p className="font-medium text-gray-800">{p.nama}</p>
                    <p className="text-xs text-gray-400">{p.noRm} • {p.nik}</p>
                  </div>
                  <StatusBadge status={p.gender} />
                </button>
              ))}
            </div>
          )}
          {debouncedSearch && !searching && hasilCari && hasilCari.items.length === 0 && (
            <p className="text-sm text-gray-400 mt-3">Pasien tidak ditemukan.</p>
          )}
        </div>
      </Card>

      {!pasienId && (
        <Card className="p-8 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
            <FileText className="w-7 h-7 text-gray-400" />
          </div>
          <p className="font-medium text-gray-600">Pilih pasien untuk melihat rekam medis</p>
          <p className="text-sm text-gray-400 mt-1">Cari pasien di atas untuk menampilkan riwayat kunjungan, pemeriksaan, diagnosis, resep, dan laboratorium.</p>
        </Card>
      )}

      {pasienId && isLoading && <LoadingState label="Memuat rekam medis..." />}
      {pasienId && isError && <ErrorState onRetry={() => refetch()} />}
      {pasienId && rm && (
        <>
          <Card className="p-5 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-lg">
                {rm.pasien.nama.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">{rm.pasien.nama}</h2>
                <p className="text-sm text-gray-400">
                  {rm.pasien.noRm} • {rm.pasien.nik} • {calculateAge(rm.pasien.tanggalLahir) ?? "-"} tahun
                </p>
              </div>
              <div className="ml-auto text-right text-xs text-gray-500">
                <p>Total Kunjungan</p>
                <p className="text-xl font-bold text-gray-800">{rm.kunjungan.length}</p>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {rm.kunjungan.length === 0 && (
              <Card className="p-6 text-center text-sm text-gray-400">Belum ada riwayat kunjungan.</Card>
            )}
            {rm.kunjungan.map((k) => (
              <KunjunganTimeline key={k.id} kunjungan={k} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function KunjunganTimeline({ kunjungan }: { kunjungan: Kunjungan }) {
  const pemeriksaan = kunjungan.pemeriksaan?.[0];
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <h3 className="font-semibold text-gray-800">{formatDateShort(kunjungan.tanggal)} {formatTime(kunjungan.tanggal)}</h3>
        <span className="text-xs text-gray-400">{kunjungan.poli?.nama}</span>
        {kunjungan.dokter && <span className="text-xs text-gray-400">• {kunjungan.dokter.nama}</span>}
        <div className="ml-auto"><StatusBadge status={kunjungan.antrean?.status || "SELESAI"} /></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        {pemeriksaan && (
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 font-medium mb-2">
              <Stethoscope className="w-4 h-4" /> Pemeriksaan
            </div>
            <div className="space-y-1 text-gray-600">
              {pemeriksaan.keluhan && <p><span className="text-gray-400">Keluhan:</span> {pemeriksaan.keluhan}</p>}
              {pemeriksaan.catatanDokter && <p><span className="text-gray-400">Catatan:</span> {pemeriksaan.catatanDokter}</p>}
              {pemeriksaan.tandaVital && (
                <p className="text-gray-400">
                  TD {pemeriksaan.tandaVital.tekananDarah || "-"} • S {pemeriksaan.tandaVital.suhu || "-"} • BB {pemeriksaan.tandaVital.beratBadan || "-"} kg
                </p>
              )}
            </div>
          </div>
        )}

        {kunjungan.diagnosis && kunjungan.diagnosis.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 font-medium mb-2">
              <FileText className="w-4 h-4" /> Diagnosis
            </div>
            <div className="flex flex-wrap gap-1.5">
              {kunjungan.diagnosis.map((d) => (
                <span key={d.id} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">
                  {d.diagnosis.kode} - {d.diagnosis.nama}
                </span>
              ))}
            </div>
          </div>
        )}

        {kunjungan.laboratorium && kunjungan.laboratorium.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 font-medium mb-2">
              <FlaskConical className="w-4 h-4" /> Laboratorium
            </div>
            <div className="flex flex-wrap gap-1.5">
              {kunjungan.laboratorium.map((l) => (
                <span key={l.id} className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full text-xs">
                  {l.jenis} <StatusBadge status={l.status} />
                </span>
              ))}
            </div>
          </div>
        )}

        {kunjungan.resep && kunjungan.resep.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 font-medium mb-2">
              <Pill className="w-4 h-4" /> Resep
            </div>
            <div className="flex flex-wrap gap-1.5">
              {kunjungan.resep.map((r) => (
                <span key={r.id} className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs">
                  {r.detail.map((d) => d.obat.nama).join(", ")} <StatusBadge status={r.status} />
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
