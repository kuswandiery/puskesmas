import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Menu, Bell, LogOut, ChevronDown, UserCog, CheckCheck, Info, AlertTriangle, XCircle } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { CollapseToggle } from "./Sidebar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { getNotifications, markAllNotificationsRead } from "@/services/admin";
import { formatTime } from "@/utils/time";

interface TopbarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
}

export function Topbar({ collapsed, onToggleCollapse, onOpenMobile }: TopbarProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();

  const notifQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    refetchInterval: 30000,
  });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const markReadAll = async () => {
    await markAllNotificationsRead();
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };

  const notifIcon = (tipe: string) => {
    switch (tipe) {
      case "ERROR": return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "WARNING": return <XCircle className="w-4 h-4 text-amber-500" />;
      default: return <Info className="w-4 h-4 text-primary-600" />;
    }
  };

  const handleLogout = () => {
    setConfirmOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <header className="flex items-center justify-between h-16 px-4 bg-white border-b border-gray-200">
      <div className="flex items-center gap-2">
        <button onClick={onOpenMobile} className="lg:hidden flex items-center justify-center w-8 h-8 rounded-md text-gray-500 hover:bg-gray-100">
          <Menu className="w-5 h-5" />
        </button>
        <CollapseToggle collapsed={collapsed} onToggle={onToggleCollapse} />
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex items-center justify-center w-9 h-9 rounded-md text-gray-500 hover:bg-gray-100 transition"
            aria-label="Notifikasi"
          >
            <Bell className="w-5 h-5" />
            {(notifQuery.data?.unread || 0) > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {notifQuery.data?.unread}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-h-96 bg-white rounded-md border border-gray-200 shadow-lg z-50 flex flex-col">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-700">Notifikasi</p>
                <button onClick={markReadAll} className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700">
                  <CheckCheck className="w-3.5 h-3.5" /> Tandai dibaca
                </button>
              </div>
              <div className="overflow-y-auto">
                {notifQuery.isLoading ? (
                  <p className="px-4 py-6 text-sm text-gray-400 text-center">Memuat...</p>
                ) : (notifQuery.data?.items.length || 0) === 0 ? (
                  <p className="px-4 py-6 text-sm text-gray-400 text-center">Tidak ada notifikasi.</p>
                ) : (
                  notifQuery.data?.items.map((n) => (
                    <div key={n.id} className={`flex gap-3 px-4 py-3 border-b border-gray-50 hover:bg-gray-50 ${n.isRead ? "opacity-70" : ""}`}>
                      <div className="mt-0.5">{notifIcon(n.tipe)}</div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800">{n.judul}</p>
                        {n.pesan && <p className="text-xs text-gray-500">{n.pesan}</p>}
                        <p className="text-[11px] text-gray-400 mt-0.5">{formatTime(n.createdAt)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-gray-100 transition"
          >
            <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-semibold text-sm">
              {user?.nama.charAt(0)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-700 leading-tight">{user?.nama}</p>
              <p className="text-xs text-gray-400">{user?.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md border border-gray-200 shadow-lg py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-700">{user?.nama}</p>
                <p className="text-xs text-gray-400">{user?.email || user?.username}</p>
              </div>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/pengaturan");
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                <UserCog className="w-4 h-4" /> Pengaturan
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmOpen(true);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        message="Apakah Anda yakin ingin logout?"
        confirmLabel="Logout"
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </header>
  );
}
