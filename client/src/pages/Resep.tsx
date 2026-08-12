import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Plus, Trash2, Pill } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextInput, NumberInput, SelectInput } from "@/components/ui/Inputs";
import { StatusBadge } from "@/components/ui/Badge";
import { listAntrean } from "@/services/pelayanan";
import { listResource } from "@/services/resource";
import { createResep } from "@/services/resep";
import type { Antrean } from "@/types/pelayanan";
import type { Obat } from "@/types/master";
import type { ResepItem } from "@/services/resep";
import { formatTime } from "@/utils/time";

export function ResepPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Antrean | null>(null);
  const [items, setItems] = useState<ResepItem[]>([]);
  const [catatan, setCatatan] = useState("");

  const { data: antreanData } = useQuery({
    queryKey: ["antrean", "resep"],
    queryFn: () => listAntrean({ page: 1, pageSize: 50, status: "DIPERIKSA" }),
    refetchInterval: 15000,
  });
  const { data: obatData } = useQuery({
    queryKey: ["obat", "all"],
    queryFn: () => listResource<Obat>("obat", { pageSize: 100 }),
  });

  const selectAntrean = (a: Antrean) => {
    setSelected(a);
    setItems([]);
    setCatatan("");
  };

  const addItem = () => {
    setItems((prev) => [...prev, { obatId: 0, jumlah: 1, dosis: "", frekuensi: "" }]);
  };

  const updateItem = (index: number, field: keyof ResepItem, value: string | number) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
  };

  const removeItem = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index));

  const saveMutation = useMutation({
    mutationFn: () => createResep({ kunjunganId: selected!.kunjunganId, catatan: catatan || undefined, items }),
    onSuccess: () => {
      toast.success("Resep berhasil dibuat dan dikirim ke apotek.");
      queryClient.invalidateQueries({ queryKey: ["resep"] });
      setSelected(null);
      setItems([]);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Gagal membuat resep."),
  });

  const validItems = items.filter((it) => it.obatId);
  const canSave = !!selected && validItems.length > 0;

  return (
    <div>
      <PageHeader title="Resep" description="Buat resep obat untuk pasien." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-base font-semibold text-gray-800">Pasien Diperiksa</h3>
          </div>
          <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {antreanData?.items.length === 0 && <p className="p-4 text-sm text-gray-400">Tidak ada pasien sedang diperiksa.</p>}
            {antreanData?.items.map((a) => (
              <button key={a.id} onClick={() => selectAntrean(a)} className={`w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition ${selected?.id === a.id ? "bg-primary-50" : ""}`}>
                <div>
                  <p className="font-medium text-gray-800">{a.kunjungan?.pasien?.nama}</p>
                  <p className="text-xs text-gray-400">{a.kunjungan?.poli?.nama} • {formatTime(a.createdAt)}</p>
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
                <Pill className="w-7 h-7 text-gray-400" />
              </div>
              <p className="font-medium text-gray-600">Pilih pasien untuk membuat resep</p>
              <p className="text-sm text-gray-400 mt-1">Pilih pasien yang sedang diperiksa.</p>
            </Card>
          ) : (
            <>
              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-semibold text-gray-800">Resep untuk {selected.kunjungan?.pasien?.nama}</p>
                    <p className="text-xs text-gray-400">{selected.kunjungan?.pasien?.noRm}</p>
                  </div>
                  <Button size="sm" onClick={addItem}><Plus className="w-4 h-4" /> Tambah Obat</Button>
                </div>

                {items.length === 0 && <p className="text-sm text-gray-400 py-4 text-center">Belum ada obat. Klik "Tambah Obat".</p>}

                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end p-3 bg-gray-50 rounded-md">
                      <div className="sm:col-span-2">
                        <SelectInput label="Obat" required value={String(item.obatId || "")} onChange={(e) => updateItem(index, "obatId", Number(e.target.value))}>
                          <option value="">Pilih obat</option>
                          {(obatData?.items || []).map((o) => (
                            <option key={o.id} value={o.id}>{o.nama} (stok {o.stok})</option>
                          ))}
                        </SelectInput>
                      </div>
                      <NumberInput label="Jumlah" value={item.jumlah} onChange={(e) => updateItem(index, "jumlah", Number(e.target.value))} />
                      <TextInput label="Dosis" value={item.dosis || ""} onChange={(e) => updateItem(index, "dosis", e.target.value)} />
                      <div className="flex gap-1 items-end">
                        <TextInput label="Frekuensi" placeholder="3x1" value={item.frekuensi || ""} onChange={(e) => updateItem(index, "frekuensi", e.target.value)} />
                        <Button variant="ghost" size="sm" onClick={() => removeItem(index)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                      </div>
                      <div className="sm:col-span-5">
                        <TextInput label="Aturan Pakai" placeholder="Sebelum makan" value={item.aturanPakai || ""} onChange={(e) => updateItem(index, "aturanPakai", e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <TextInput label="Catatan" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
              </Card>

              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setSelected(null)}>Batal</Button>
                <Button disabled={!canSave} loading={saveMutation.isPending} onClick={() => saveMutation.mutate()}>
                  Simpan Resep
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
