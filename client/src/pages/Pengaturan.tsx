import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, LoadingState, ErrorState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Inputs";
import { getSettings, updateSettings } from "@/services/admin";

const GRUP_LABEL: Record<string, string> = {
  umum: "Informasi Umum",
  operasional: "Operasional",
  lainnya: "Lainnya",
};

const GRUP_ORDER = ["umum", "operasional", "lainnya"];

export function PengaturanPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Record<string, Record<string, string>>>({});

  const query = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  });

  useEffect(() => {
    if (query.data) setForm(query.data);
  }, [query.data]);

  const mutation = useMutation({
    mutationFn: () => updateSettings(form),
    onSuccess: () => {
      toast.success("Pengaturan berhasil disimpan.");
      qc.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "Gagal menyimpan pengaturan."),
  });

  const setValue = (grup: string, key: string, value: string) =>
    setForm((f) => ({ ...f, [grup]: { ...f[grup], [key]: value } }));

  const grups = GRUP_ORDER.filter((g) => form[g]);

  return (
    <div>
      <PageHeader
        title="Pengaturan"
        description="Atur informasi dan konfigurasi puskesmas."
        action={
          <Button onClick={() => mutation.mutate()} loading={mutation.isPending}>
            <Save className="w-4 h-4" /> Simpan Pengaturan
          </Button>
        }
      />

      {query.isLoading ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {grups.map((g) => (
            <Card key={g}>
              <div className="p-5 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">{GRUP_LABEL[g] || g}</h3>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(form[g] || {}).map(([key, value]) => (
                  <TextInput
                    key={key}
                    label={key.replace(/_/g, " ")}
                    value={value}
                    onChange={(e) => setValue(g, key, e.target.value)}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
