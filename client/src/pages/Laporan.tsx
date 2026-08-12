import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Printer, FileDown, Calendar } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, LoadingState, ErrorState } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { SelectInput } from "@/components/ui/Inputs";
import { StatusBadge } from "@/components/ui/Badge";
import {
  getLaporanKunjungan,
  getLaporanDiagnosis,
  getLaporanObat,
  getLaporanLab,
  exportCsvUrl,
} from "@/services/laporan";
import { formatDateShort, formatTime } from "@/utils/time";

type ReportTab = "kunjungan" | "diagnosis" | "obat" | "laboratorium";

export function LaporanPage() {
  const [tab, setTab] = useState<ReportTab>("kunjungan");
  const [periode, setPeriode] = useState("bulan");

  const common = { periode: periode as any };

  const kunjungan = useQuery({ queryKey: ["laporan-kunjungan", periode], queryFn: () => getLaporanKunjungan(common.periode) });
  const diagnosis = useQuery({ queryKey: ["laporan-diagnosis", periode], queryFn: () => getLaporanDiagnosis(common.periode) });
  const obat = useQuery({ queryKey: ["laporan-obat", periode], queryFn: () => getLaporanObat(common.periode) });
  const lab = useQuery({ queryKey: ["laporan-lab", periode], queryFn: () => getLaporanLab(common.periode) });

  const handlePrint = () => window.print();

  const handleCsv = () => {
    const typeMap: Record<ReportTab, string> = { kunjungan: "kunjungan", diagnosis: "kunjungan", obat: "obat", laboratorium: "kunjungan" };
    const url = exportCsvUrl(typeMap[tab], common.periode);
    const a = document.createElement("a");
    a.href = url;
    a.download = "";
    a.click();
  };

  const tabs: { key: ReportTab; label: string }[] = [
    { key: "kunjungan", label: "Kunjungan" },
    { key: "diagnosis", label: "Diagnosis" },
    { key: "obat", label: "Obat" },
    { key: "laboratorium", label: "Laboratorium" },
  ];

  return (
    <div className="print-area">
      <PageHeader
        title="Laporan"
        description="Laporan pelayanan puskesmas."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handlePrint}><Printer className="w-4 h-4" /> Print</Button>
            <Button onClick={handleCsv}><FileDown className="w-4 h-4" /> Export CSV</Button>
          </div>
        }
      />

      <Card className="p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="flex gap-1 bg-gray-100 rounded-md p-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                  tab === t.key ? "bg-white shadow-sm text-primary-700" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <SelectInput label="" value={periode} onChange={(e) => setPeriode(e.target.value)}>
              <option value="hari">Hari Ini</option>
              <option value="minggu">7 Hari Terakhir</option>
              <option value="bulan">Bulan Ini</option>
              <option value="tahun">Tahun Ini</option>
            </SelectInput>
          </div>
        </div>
      </Card>

      {tab === "kunjungan" && (
        kunjungan.isLoading ? <LoadingState /> : kunjungan.isError ? <ErrorState onRetry={() => kunjungan.refetch()} /> : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-5"><p className="text-sm text-gray-500">Total Kunjungan</p><p className="text-3xl font-bold text-gray-800 mt-1">{kunjungan.data?.total}</p></Card>
            <Card className="p-5">
              <p className="text-sm text-gray-500 mb-2">Per Poli</p>
              <div className="space-y-1.5">
                {kunjungan.data?.perPoli.map((p) => (
                  <div key={p.nama} className="flex justify-between text-sm"><span className="text-gray-600">{p.nama}</span><span className="font-medium">{p.jumlah}</span></div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-gray-500 mb-2">Per Pembayaran</p>
              <div className="space-y-1.5">
                {kunjungan.data?.perPembayaran.map((p) => (
                  <div key={p.jenis} className="flex justify-between text-sm"><StatusBadge status={p.jenis} /><span className="font-medium">{p.jumlah}</span></div>
                ))}
              </div>
            </Card>
          </div>
        )
      )}

      {tab === "diagnosis" && (
        diagnosis.isLoading ? <LoadingState /> : diagnosis.isError ? <ErrorState onRetry={() => diagnosis.refetch()} /> : (
          <Card>
            <DataTable
              columns={[
                { key: "no", header: "No", render: (_: any, i: number) => i + 1 },
                { key: "kode", header: "Kode", render: (r: any) => <span className="font-medium">{r.kode}</span> },
                { key: "nama", header: "Diagnosis", render: (r: any) => r.nama },
                { key: "jumlah", header: "Jumlah", render: (r: any) => r.jumlah },
              ]}
              data={diagnosis.data?.data || []}
              keyField={(r: any) => r.kode}
            />
          </Card>
        )
      )}

      {tab === "obat" && (
        obat.isLoading ? <LoadingState /> : obat.isError ? <ErrorState onRetry={() => obat.refetch()} /> : (
          <Card>
            <DataTable
              columns={[
                { key: "kode", header: "Kode", render: (r: any) => <span className="font-medium">{r.kode}</span> },
                { key: "nama", header: "Obat", render: (r: any) => r.nama },
                { key: "stok", header: "Stok", render: (r: any) => r.stok },
                { key: "keluar", header: "Obat Keluar", render: (r: any) => r.keluar },
                { key: "status", header: "Status", render: (r: any) => <StatusBadge status={r.stok <= r.stokMinimum ? "MENUNGGU" : "SELESAI"} /> },
              ]}
              data={obat.data?.data || []}
              keyField={(r: any) => r.kode}
            />
          </Card>
        )
      )}

      {tab === "laboratorium" && (
        lab.isLoading ? <LoadingState /> : lab.isError ? <ErrorState onRetry={() => lab.refetch()} /> : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5"><p className="text-sm text-gray-500">Total</p><p className="text-3xl font-bold text-gray-800 mt-1">{lab.data?.total}</p></Card>
              {lab.data?.perStatus.map((s) => (
                <Card key={s.status} className="p-5"><StatusBadge status={s.status} /><p className="text-3xl font-bold text-gray-800 mt-2">{s.jumlah}</p></Card>
              ))}
            </div>
            <Card>
              <DataTable
                columns={[
                  { key: "jenis", header: "Pemeriksaan", render: (r: any) => <span className="font-medium">{r.jenis}</span> },
                  { key: "pasien", header: "Pasien", render: (r: any) => r.kunjungan?.pasien?.nama || "-" },
                  { key: "waktu", header: "Waktu", render: (r: any) => <span>{formatDateShort(r.createdAt)} {formatTime(r.createdAt)}</span> },
                  { key: "status", header: "Status", render: (r: any) => <StatusBadge status={r.status} /> },
                ]}
                data={lab.data?.items || []}
                keyField={(r: any) => r.id}
              />
            </Card>
          </div>
        )
      )}
    </div>
  );
}
