interface BadgeProps {
  status: string;
}

const styles: Record<string, string> = {
  AKTIF: "bg-green-100 text-green-700",
  NONAKTIF: "bg-gray-100 text-gray-600",
  MENUNGGU: "bg-amber-100 text-amber-700",
  DIPANGGIL: "bg-blue-100 text-blue-700",
  DIPERIKSA: "bg-indigo-100 text-indigo-700",
  SELESAI: "bg-green-100 text-green-700",
  BATAL: "bg-red-100 text-red-700",
  DIPROSES: "bg-blue-100 text-blue-700",
  DIBATALKAN: "bg-red-100 text-red-700",
  NORMAL: "bg-gray-100 text-gray-600",
  URGENT: "bg-red-100 text-red-700",
  CEPAT: "bg-amber-100 text-amber-700",
  UMUM: "bg-teal-100 text-teal-700",
  BPJS: "bg-blue-100 text-blue-700",
  GRATIS: "bg-green-100 text-green-700",
  LAKI_LAKI: "bg-blue-100 text-blue-700",
  PEREMPUAN: "bg-pink-100 text-pink-700",
  ADMIN: "bg-purple-100 text-purple-700",
  DOKTER: "bg-blue-100 text-blue-700",
  PETUGAS: "bg-teal-100 text-teal-700",
  PERAWAT: "bg-indigo-100 text-indigo-700",
  APOTEKER: "bg-green-100 text-green-700",
  LABORATORIUM: "bg-amber-100 text-amber-700",
  KEPALA_PUSKESMAS: "bg-gray-100 text-gray-700",
};

export function labelOf(status: string): string {
  const map: Record<string, string> = {
    AKTIF: "Aktif",
    NONAKTIF: "Nonaktif",
    MENUNGGU: "Menunggu",
    DIPANGGIL: "Dipanggil",
    DIPERIKSA: "Diperiksa",
    SELESAI: "Selesai",
    BATAL: "Batal",
    DIPROSES: "Diproses",
    DIBATALKAN: "Dibatalkan",
    NORMAL: "Normal",
    URGENT: "Urgent",
    CEPAT: "Cepat",
    UMUM: "Umum",
    BPJS: "BPJS",
    GRATIS: "Gratis",
    LAKI_LAKI: "Laki-laki",
    PEREMPUAN: "Perempuan",
    ADMIN: "Admin",
    PETUGAS: "Petugas",
    DOKTER: "Dokter",
    PERAWAT: "Perawat",
    APOTEKER: "Apoteker",
    LABORATORIUM: "Laboratorium",
    KEPALA_PUSKESMAS: "Kepala Puskesmas",
  };
  return map[status] || status;
}

export function StatusBadge({ status }: BadgeProps) {
  const style = styles[status] || "bg-gray-100 text-gray-600";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${style}`}>
      {labelOf(status)}
    </span>
  );
}
