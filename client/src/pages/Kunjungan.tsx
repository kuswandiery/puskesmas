import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { SelectInput } from "@/components/ui/Inputs";
import { StatusBadge } from "@/components/ui/Badge";
import { listResource } from "@/services/resource";
import { listKunjungan } from "@/services/pelayanan";
import type { Poli } from "@/types/master";
import type { Kunjungan } from "@/types/pelayanan";
import { formatDateShort, formatTime } from "@/utils/time";

export function KunjunganPage() {
  const [page, setPage] = useState(1);
  const [poliId, setPoliId] = useState("");
  const [tanggal, setTanggal] = useState("");

  const { data: poliData } = useQuery({
    queryKey: ["poli", "all"],
    queryFn: () => listResource<Poli>("poli", { pageSize: 100 }),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["kunjungan", page, poliId, tanggal],
    queryFn: () =>
      listKunjungan({
        page,
        pageSize: 12,
        poliId: poliId ? Number(poliId) : undefined,
        tanggal: tanggal || undefined,
      }),
  });

  const columns = [
    { key: "tanggal", header: "Tanggal", render: (k: Kunjungan) => <span>{formatDateShort(k.tanggal)} {formatTime(k.tanggal)}</span> },
    { key: "pasien", header: "Pasien", render: (k: Kunjungan) => <span className="font-medium">{k.pasien?.nama || "-"}</span> },
    { key: "rm", header: "RM", render: (k: Kunjungan) => k.pasien?.noRm || "-" },
    { key: "poli", header: "Poli", render: (k: Kunjungan) => k.poli?.nama || "-" },
    { key: "dokter", header: "Dokter", render: (k: Kunjungan) => k.dokter?.nama || "-" },
    { key: "bayar", header: "Pembayaran", render: (k: Kunjungan) => <StatusBadge status={k.jenisPembayaran} /> },
    { key: "antrean", header: "No Antrean", render: (k: Kunjungan) => k.antrean ? String(k.antrean.nomor).padStart(2, "0") : "-" },
    { key: "status", header: "Status", render: (k: Kunjungan) => <StatusBadge status={k.antrean?.status || "SELESAI"} /> },
  ];

  return (
    <div>
      <PageHeader title="Kunjungan" description="Riwayat kunjungan pasien." />

      <Card>
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari pasien..." />
          </div>
          <SelectInput label="" value={poliId} onChange={(e) => { setPoliId(e.target.value); setPage(1); }}>
            <option value="">Semua Poli</option>
            {poliData?.items.map((p) => (
              <option key={p.id} value={p.id}>{p.nama}</option>
            ))}
          </SelectInput>
          <input type="date" className="input-base sm:max-w-[180px]" value={tanggal} onChange={(e) => { setTanggal(e.target.value); setPage(1); }} />
        </div>

        <DataTable
          columns={columns}
          data={data?.items || []}
          loading={isLoading}
          keyField={(k) => k.id}
          page={page}
          pageSize={12}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
