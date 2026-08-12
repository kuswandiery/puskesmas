import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ChevronDown, ChevronLeft, Activity, LogOut, X } from "lucide-react";
import { navItems, NavItem } from "./nav";
import { useAuthStore } from "@/store/auth";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

function SidebarContent({ collapsed, onNavigate }: { collapsed: boolean; onNavigate: () => void }) {
  const user = useAuthStore((s) => s.user);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  if (!user) return null;

  const items = navItems.filter((item) => item.roles.includes(user.role));

  const renderItem = (item: NavItem) => {
    if (item.children) {
      const childItems = item.children.filter((c) => c.roles.includes(user.role));
      if (childItems.length === 0) return null;
      const open = openGroups[item.to];
      return (
        <div key={item.to}>
          <button
            onClick={() => setOpenGroups((prev) => ({ ...prev, [item.to]: !open }))}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition"
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 text-left">{item.label}</span>
                <ChevronDown className={`w-4 h-4 transition ${open ? "rotate-180" : ""}`} />
              </>
            )}
          </button>
          {open && !collapsed && (
            <div className="ml-6 border-l border-gray-200 pl-2 mt-1 space-y-1">
              {childItems.map((child) => (
                <NavLink
                  key={child.to}
                  to={child.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 text-sm rounded-md transition ${
                      isActive ? "bg-primary-50 text-primary-700 font-medium" : "text-gray-600 hover:bg-gray-100"
                    }`
                  }
                >
                  <child.icon className="w-4 h-4 shrink-0" />
                  {child.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          `flex items-center gap-3 px-4 py-2.5 text-sm rounded-md transition ${
            isActive ? "bg-primary-50 text-primary-700 font-medium" : "text-gray-600 hover:bg-gray-100"
          }`
        }
      >
        <item.icon className="w-5 h-5 shrink-0" />
        {!collapsed && <span>{item.label}</span>}
      </NavLink>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className={`flex items-center gap-2 px-4 py-4 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-9 h-9 bg-primary-600 text-white rounded-lg flex items-center justify-center shrink-0">
          <Activity className="w-5 h-5" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-semibold text-gray-800 leading-tight">EPUSKESMAS</p>
            <p className="text-xs text-gray-400">Sistem Pelayanan</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2 space-y-1 overflow-y-auto">{items.map(renderItem)}</nav>

      <div className={`px-4 py-4 border-t border-gray-200 flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold shrink-0">
          {user.nama.charAt(0)}
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-700 truncate">{user.nama}</p>
            <p className="text-xs text-gray-400 truncate">{user.role}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({ collapsed, mobileOpen, onCloseMobile, onLogout }: SidebarProps) {
  return (
    <>
      <aside
        className={`hidden lg:flex flex-col border-r border-gray-200 bg-white transition-all duration-200 ${collapsed ? "w-16" : "w-64"}`}
      >
        <SidebarContent collapsed={collapsed} onNavigate={() => undefined} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onCloseMobile} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl flex flex-col">
            <button onClick={onCloseMobile} className="absolute right-3 top-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
            <div className="px-4 pb-4">
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-md"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {collapsed && (
        <button
          onClick={onCloseMobile}
          className="hidden"
          aria-hidden="true"
        />
      )}
    </>
  );
}

export function CollapseToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="hidden lg:flex items-center justify-center w-8 h-8 rounded-md text-gray-500 hover:bg-gray-100 transition"
      aria-label="Perluas atau ciutkan sidebar"
    >
      <ChevronLeft className={`w-5 h-5 transition ${collapsed ? "rotate-180" : ""}`} />
    </button>
  );
}
