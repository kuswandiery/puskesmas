import { Construction } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="card flex flex-col items-center justify-center py-16 text-center">
        <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <Construction className="w-7 h-7 text-gray-400" />
        </div>
        <p className="font-medium text-gray-600">Modul Sedang Dikembangkan</p>
        <p className="text-sm text-gray-400 mt-1 max-w-md">
          Modul ini akan diimplementasikan pada fase pengembangan berikutnya sesuai rencana implementasi.
        </p>
      </div>
    </div>
  );
}
