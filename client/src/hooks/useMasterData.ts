import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { listResource, createResource, updateResource, deleteResource } from "@/services/resource";
import { useDebounce } from "@/hooks/useDebounce";

export function useMasterData<T>(resource: string, formToPayload: (form: Record<string, unknown>) => Record<string, unknown>) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});

  const { data, isLoading } = useQuery({
    queryKey: [resource, page, debouncedSearch],
    queryFn: () => listResource<T>(resource, { page, pageSize: 10, search: debouncedSearch }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [resource] });

  const openCreate = (initial: Record<string, unknown>) => {
    setEditing(null);
    setForm(initial);
    setModalOpen(true);
  };

  const openEdit = (item: T, values: Record<string, unknown>) => {
    setEditing(item);
    setForm(values);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? updateResource<T>(resource, (editing as unknown as { id: number }).id, formToPayload(form))
        : createResource<T>(resource, formToPayload(form)),
    onSuccess: () => {
      toast.success(editing ? "Data berhasil diperbarui." : "Data berhasil disimpan.");
      setModalOpen(false);
      invalidate();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Data gagal disimpan. Silakan coba kembali.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteResource(resource, (deleting as unknown as { id: number }).id),
    onSuccess: () => {
      toast.success("Data berhasil dihapus.");
      setDeleting(null);
      invalidate();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Data gagal dihapus.");
      setDeleting(null);
    },
  });

  const setField = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  return {
    data,
    isLoading,
    page,
    setPage,
    search,
    setSearch,
    modalOpen,
    setModalOpen,
    editing,
    setEditing,
    deleting,
    setDeleting,
    form,
    setForm,
    setField,
    openCreate,
    openEdit,
    saveMutation,
    deleteMutation,
  };
}
