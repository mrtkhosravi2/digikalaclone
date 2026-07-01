'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Package, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { apiLogout } from '@/lib/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, accessToken, refreshToken, clearAuth } = useAuthStore();

  useEffect(() => {
    if (user !== null && user.role !== 'ADMIN') {
      router.replace('/');
    }
  }, [user, router]);

  async function handleLogout() {
    if (accessToken && refreshToken) {
      await apiLogout(accessToken, refreshToken).catch(() => {});
    }
    clearAuth();
    router.push('/');
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        در حال بررسی دسترسی...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-white border-l border-border flex flex-col">
        <div className="p-5 border-b border-border">
          <p className="font-bold text-primary text-lg">پنل ادمین</p>
          <p className="text-xs text-muted-foreground mt-0.5">{user.name}</p>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            داشبورد
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors"
          >
            <Package className="w-4 h-4" />
            مدیریت کالاها
          </Link>
        </nav>

        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}
