import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Activity, Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { loginRequest } from "@/services/auth";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Inputs";

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      const res = await loginRequest(username, password);
      setAuth(res.token, res.user);
      toast.success(`Selamat datang, ${res.user.nama}`);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Login gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-primary-600 text-white rounded-xl flex items-center justify-center mb-3">
            <Activity className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">EPUSKESMAS</h1>
          <p className="text-sm text-gray-500 mt-1">Sistem Informasi Pelayanan Puskesmas</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Masuk ke Akun</h2>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</div>
          )}

          <TextInput
            label="Username"
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />

          <div className="relative">
            <TextInput
              label="Password"
              placeholder="Masukkan password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 bottom-2.5 text-gray-400 hover:text-gray-600"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Login
          </Button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-6">
          Akun demo: admin / Admin@123
        </p>
      </div>
    </div>
  );
}
