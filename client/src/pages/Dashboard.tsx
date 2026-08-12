import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Activity,
  Clock,
  Stethoscope,
  Pill,
  FlaskConical,
  AlertTriangle,
  ListOrdered,
} from "lucide-react";
import { getDashboard } from "@/services/dashboard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, LoadingState, ErrorState } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/auth";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

function StatCard({ label, value, icon: Icon, accent = "bg-primary-50 text-primary-600", trend }: { label: string; value: number; icon: React.ElementType; accent?: string; trend?: string }) {
  return (
    <Card className="p-5 flex items-start gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${accent}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        {trend && <p className="text-xs text-gray-400 mt-1">{trend}</p>}
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboard,
  });

  const canRegister = user?.role === "ADMIN" || user?.role === "PETUGAS";

  if (isLoading) return <LoadingState label="Memuat dashboard..." />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const s = data.stats;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Selamat datang, ${user?.nama}. Ringkasan pelayanan hari ini.`}
        action={
          canRegister ? (
            <Button onClick={() => navigate("/pendaftaran")}>
              <ListOrdered className="w-4 h-4" /> Pendaftaran
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Pasien Hari Ini" value={s.pasienHariIni} icon={Users} accent="bg-teal-50 text-teal-600" />
        <StatCard label="Kunjungan Hari Ini" value={s.kunjunganHariIni} icon={Activity} accent="bg-primary-50 text-primary-600" />
        <StatCard label="Pasien Menunggu" value={s.pasienMenunggu} icon={Clock} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Sedang Diperiksa" value={s.sedangDiperiksa} icon={Stethoscope} accent="bg-indigo-50 text-indigo-600" />
        <StatCard label="Tenaga Medis" value={s.totalTenagaMedis} icon={Users} />
        <StatCard label="Total Obat" value={s.totalObat} icon={Pill} accent="bg-green-50 text-green-600" />
        <StatCard label="Obat Hampir Habis" value={s.obatMenipis} icon={AlertTriangle} accent="bg-red-50 text-red-600" />
        <StatCard label="Lab Menunggu" value={s.labMenunggu} icon={FlaskConical} accent="bg-blue-50 text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <Card className="lg:col-span-2 p-5">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Kunjungan 7 Hari Terakhir</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.charts.kunjungan7Hari}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="tanggal" tickFormatter={(v) => new Date(v).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })} stroke="#9ca3af" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#9ca3af" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="jumlah" stroke="#0d9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Kunjungan per Poli</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.perPoli}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="nama" stroke="#9ca3af" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#9ca3af" fontSize={12} />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {data.obatMenipisList.length > 0 && (
        <Card className="mt-6 p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="text-base font-semibold text-gray-800">Obat Stok Menipis</h3>
          </div>
          <div className="space-y-2">
            {data.obatMenipisList.map((o) => (
              <div key={o.id} className="flex items-center justify-between p-3 bg-red-50 rounded-md">
                <div>
                  <p className="text-sm font-medium text-gray-700">{o.nama}</p>
                  <p className="text-xs text-gray-500">{o.kode}</p>
                </div>
                <StatusBadge status={o.stok <= 0 ? "BATAL" : "MENUNGGU"} />
                <span className="text-sm font-medium text-red-600">
                  Stok {o.stok} / min {o.stokMinimum}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
