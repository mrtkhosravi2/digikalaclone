'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, User, LogOut, Package, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { apiLogout } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { CartWithTotals } from '@digikala/shared';

export function Header() {
  const router = useRouter();
  const { user, accessToken, refreshToken, clearAuth } = useAuthStore();

  const { data: cart } = useQuery<CartWithTotals>({
    queryKey: ['cart'],
    queryFn: () => apiFetch<CartWithTotals>('/cart', { token: accessToken! }),
    enabled: !!accessToken,
    staleTime: 10_000,
  });

  async function handleLogout() {
    if (accessToken && refreshToken) {
      await apiLogout(accessToken, refreshToken).catch(() => {});
    }
    clearAuth();
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="text-primary font-bold text-2xl shrink-0">
          دیجی‌کالا
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Cart */}
        <Link
          href="/cart"
          className="relative flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="hidden sm:inline">سبد خرید</span>
          {cart && cart.itemCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {cart.itemCount}
            </span>
          )}
        </Link>

        {/* Auth */}
        {user ? (
          <div className="flex items-center gap-3">
            {user.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">پنل ادمین</span>
              </Link>
            )}
            <Link
              href="/orders"
              className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors"
            >
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">سفارش‌ها</span>
            </Link>
            <span className="text-sm text-muted-foreground hidden md:inline">
              {user.name}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/auth/login"
            className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors"
          >
            <User className="w-5 h-5" />
            <span className="hidden sm:inline">ورود</span>
          </Link>
        )}
      </div>
    </header>
  );
}
