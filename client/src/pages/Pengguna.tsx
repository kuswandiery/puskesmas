import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Pencil, KeyRound, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { TextInput, SelectInput } from "@/components/ui/Inputs";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/Badge";
import { toast } from "react-toastify";
import {
  getUsers,
  createUser,
  updateUser,
  resetUserPassword,
  deleteUser,
  ROLES,
  type UserRow,
} from "@/services/admin";
import { formatDateShort, formatTime } from "@/utils/time";

export function PenggunaPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const query = useQuery({
    queryKey: ["users", page, search],
    queryFn: () => getUsers({ page, search: search || undefined }),
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [form, setForm] = useState({ username: "", email: "", nama: "", role: "PETUGAS", password: "" });
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null);
  const [resetPass, setResetPass] = useState("");
  const [toggleTarget, setToggleTarget] = useState<UserRow | null>(null);

  const setField = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditing(null);
    setForm({ username: "", email: "", nama: "", role: "PETUGAS", password: "" });
    setModalOpen(true);
  };

  const openEdit = (u: UserRow) => {
    setEditing(u);
    setForm({ username: u.username, email: u.email || "", nama: u.nama, role: u.role, password: "" });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? updateUser(editing.id, { nama: form.nama, email: form.email, role: form.role })
        : createUser({ username: form.username, email: form.email || undefined, nama: form.nama, role: form.role, password: form.password }),
    onSuccess: () => {
      toast.success(editing ? "Pengguna diperbarui." : "Pengguna dibuat.");
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "Gagal menyimpan."),
  });

  const resetMutation = useMutation({
    mutationFn: () => resetUserPassword(resetTarget!.id, resetPass),
    onSuccess: () => {
      toast.success("Password berhasil direset.");
      setResetTarget(null);
      setResetPass("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "Gagal reset password."),
  });

  const toggleMutation = useMutation({
    mutationFn: () =>
      updateUser(toggleTarget!.id, { status: toggleTarget!.status === "AKTIF" ? "NONAKTIF" : "AKTIF" }),
    onSuccess: (r) => {
      toast.success(`Pengguna ${r.status === "AKTIF" ? "diaktifkan" : "dinonaktifkan"}.`);
      setToggleTarget(null);
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "Gagal mengubah status."),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteUser(toggleTarget!.id),
    onSuccess: () => {
      toast.success("Pengguna dinonaktifkan.");
      setToggleTarget(null);
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "Gagal menghapus."),
  });

  const columns = [
    { key: "no", header: "No", render: (_: UserRow, i: number) => page * 10 - 9 + i },
    { key: "nama", header: "Nama", render: (u: UserRow) => (
        <div>
          <p className="font-medium text-gray-800">{u.nama}</p>
          <p className="text-xs text-gray-400">{u.username}</p>
        </div>
      ) },
    { key: "email", header: "Email", render: (u: UserRow) => u.email || "-" },
    { key: "role", header: "Role", render: (u: UserRow) => <span className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded-full text-xs font-medium">{u.role}</span> },
    { key: "status", header: "Status", render: (u: UserRow) => <StatusBadge status={u.status} /> },
    { key: "lastLogin", header: "Login Terakhir", render: (u: UserRow) => u.lastLoginAt ? `${formatDateShort(u.lastLoginAt)} ${formatTime(u.lastLoginAt)}` : "-" },
    { key: "aksi", header: "Aksi", render: (u: UserRow) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(u)}><Pencil className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => { setResetTarget(u); setResetPass(""); }}><KeyRound className="w-4 h-4 text-amber-500" /></Button>
          <Button variant="ghost" size="sm" onClick={() => setToggleTarget(u)}><ShieldAlert className="w-4 h-4 text-red-500" /></Button>
        </div>
      ) },
  ];

  return (
    <div>
      <PageHeader
        title="Pengguna"
        description="Kelola akun pengguna sistem."
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Tambah Pengguna</Button>}
      />

      <Card>
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input className="input-base pl-9" placeholder="Cari nama, username, email..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={query.data?.items || []}
          loading={query.isLoading}
          keyField={(u) => u.id}
          page={page}
          pageSize={10}
          total={query.data?.total}
          onPageChange={setPage}
          emptyAction={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Tambah Pengguna</Button>}
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Pengguna" : "Tambah Pengguna"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending}>Simpan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4">
          <TextInput label="Username" required disabled={!!editing} value={form.username} onChange={(e) => setField("username", e.target.value)} />
          <TextInput label="Nama Lengkap" required value={form.nama} onChange={(e) => setField("nama", e.target.value)} />
          <TextInput label="Email" type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
          <SelectInput label="Role" required value={form.role} onChange={(e) => setField("role", e.target.value)} disabled={!!editing}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </SelectInput>
          {!editing && (
            <TextInput label="Password" required type="password" value={form.password} onChange={(e) => setField("password", e.target.value)} placeholder="Minimal 6 karakter" />
          )}
        </div>
      </Modal>

      <Modal
        open={!!resetTarget}
        onClose={() => setResetTarget(null)}
        title={`Reset Password - ${resetTarget?.username || ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetTarget(null)}>Batal</Button>
            <Button onClick={() => resetMutation.mutate()} loading={resetMutation.isPending}>Reset</Button>
          </>
        }
      >
        <TextInput label="Password Baru" required type="password" value={resetPass} onChange={(e) => setResetPass(e.target.value)} placeholder="Minimal 6 karakter" />
      </Modal>

      <ConfirmDialog
        open={!!toggleTarget}
        message={
          toggleTarget?.status === "AKTIF"
            ? `Apakah Anda yakin ingin menonaktifkan pengguna "${toggleTarget?.nama}"?`
            : `Apakah Anda yakin ingin mengaktifkan kembali pengguna "${toggleTarget?.nama}"?`
        }
        loading={toggleMutation.isPending || deleteMutation.isPending}
        confirmLabel={toggleTarget?.status === "AKTIF" ? "Nonaktifkan" : "Aktifkan"}
        onConfirm={() => toggleMutation.mutate()}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}
