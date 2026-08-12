import { Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoginPage } from "@/pages/Login";
import { DashboardPage } from "@/pages/Dashboard";
import { LaporanPage } from "@/pages/Laporan";
import { PasienPage } from "@/pages/Pasien";
import { PoliPage } from "@/pages/Poli";
import { TenagaMedisPage } from "@/pages/TenagaMedis";
import { ObatPage } from "@/pages/Obat";
import { DiagnosisPage } from "@/pages/Diagnosis";
import { TindakanPage } from "@/pages/Tindakan";
import { PendaftaranPage } from "@/pages/Pendaftaran";
import { AntreanPage } from "@/pages/Antrean";
import { KunjunganPage } from "@/pages/Kunjungan";
import { PemeriksaanPage } from "@/pages/Pemeriksaan";
import { RekamMedisPage } from "@/pages/RekamMedis";
import { ResepPage } from "@/pages/Resep";
import { ApotekPage } from "@/pages/Apotek";
import { LaboratoriumPage } from "@/pages/Laboratorium";
import { PenggunaPage } from "@/pages/Pengguna";
import { PengaturanPage } from "@/pages/Pengaturan";
import { AuditLogPage } from "@/pages/AuditLog";
import { useAuthStore } from "@/store/auth";

function ProtectedRoute() {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export default function App() {
  const token = useAuthStore((s) => s.token);

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route path="/pendaftaran" element={<PendaftaranPage />} />
        <Route path="/antrean" element={<AntreanPage />} />
        <Route path="/kunjungan" element={<KunjunganPage />} />

        <Route path="/pasien" element={<PasienPage />} />
        <Route path="/tenaga-medis" element={<TenagaMedisPage />} />
        <Route path="/poli" element={<PoliPage />} />

        <Route path="/pemeriksaan" element={<PemeriksaanPage />} />
        <Route path="/rekam-medis" element={<RekamMedisPage />} />
        <Route path="/diagnosis" element={<DiagnosisPage />} />
        <Route path="/tindakan" element={<TindakanPage />} />

        <Route path="/obat" element={<ObatPage />} />
        <Route path="/resep" element={<ResepPage />} />
        <Route path="/apotek" element={<ApotekPage />} />

        <Route path="/laboratorium" element={<LaboratoriumPage />} />

        <Route path="/laporan" element={<LaporanPage />} />
        <Route path="/pengguna" element={<PenggunaPage />} />
        <Route path="/pengaturan" element={<PengaturanPage />} />
        <Route path="/audit-log" element={<AuditLogPage />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
}
