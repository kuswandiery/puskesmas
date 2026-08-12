import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ListOrdered,
  Stethoscope,
  FileText,
  Pill,
  FlaskConical,
  BarChart3,
  UserCog,
  Settings,
  HeartPulse,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
  roles: Role[];
  children?: NavItem[];
}

export const navItems: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, roles: ["ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "APOTEKER", "LABORATORIUM", "KEPALA_PUSKESMAS"] },
  {
    label: "Pelayanan",
    icon: HeartPulse,
    to: "/pelayanan",
    roles: ["ADMIN", "PETUGAS"],
    children: [
      { label: "Pendaftaran", to: "/pendaftaran", icon: ClipboardList, roles: ["ADMIN", "PETUGAS"] },
      { label: "Antrean", to: "/antrean", icon: ListOrdered, roles: ["ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"] },
      { label: "Kunjungan", to: "/kunjungan", icon: HeartPulse, roles: ["ADMIN", "PETUGAS"] },
    ],
  },
  {
    label: "Data",
    icon: Users,
    to: "/data",
    roles: ["ADMIN", "PETUGAS"],
    children: [
      { label: "Pasien", to: "/pasien", icon: Users, roles: ["ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"] },
      { label: "Tenaga Medis", to: "/tenaga-medis", icon: UserCog, roles: ["ADMIN"] },
      { label: "Poli", to: "/poli", icon: Settings, roles: ["ADMIN"] },
    ],
  },
  {
    label: "Medis",
    icon: Stethoscope,
    to: "/medis",
    roles: ["ADMIN", "DOKTER", "PERAWAT"],
    children: [
      { label: "Pemeriksaan", to: "/pemeriksaan", icon: Stethoscope, roles: ["ADMIN", "DOKTER", "PERAWAT"] },
      { label: "Rekam Medis", to: "/rekam-medis", icon: FileText, roles: ["ADMIN", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"] },
      { label: "Diagnosis", to: "/diagnosis", icon: FileText, roles: ["ADMIN", "DOKTER"] },
      { label: "Tindakan", to: "/tindakan", icon: Stethoscope, roles: ["ADMIN", "DOKTER"] },
    ],
  },
  {
    label: "Farmasi",
    icon: Pill,
    to: "/farmasi",
    roles: ["ADMIN", "APOTEKER"],
    children: [
      { label: "Obat", to: "/obat", icon: Pill, roles: ["ADMIN", "APOTEKER", "KEPALA_PUSKESMAS"] },
      { label: "Resep", to: "/resep", icon: FileText, roles: ["ADMIN", "APOTEKER"] },
      { label: "Apotek", to: "/apotek", icon: Pill, roles: ["ADMIN", "APOTEKER"] },
    ],
  },
  {
    label: "Laboratorium",
    icon: FlaskConical,
    to: "/laboratorium",
    roles: ["ADMIN", "LABORATORIUM", "DOKTER"],
    children: [
      { label: "Pemeriksaan", to: "/laboratorium", icon: FlaskConical, roles: ["ADMIN", "LABORATORIUM", "DOKTER"] },
    ],
  },
  {
    label: "Laporan",
    icon: BarChart3,
    to: "/laporan",
    roles: ["ADMIN", "KEPALA_PUSKESMAS", "APOTEKER"],
  },
  {
    label: "Pengguna",
    icon: UserCog,
    to: "/pengguna",
    roles: ["ADMIN"],
  },
  {
    label: "Pengaturan",
    icon: Settings,
    to: "/pengaturan",
    roles: ["ADMIN"],
  },
  {
    label: "Audit Log",
    icon: BarChart3,
    to: "/audit-log",
    roles: ["ADMIN", "KEPALA_PUSKESMAS"],
  },
];
