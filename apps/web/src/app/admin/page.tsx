'use client';

import Link from 'next/link';
import { Package, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import type { PaginatedResponse, Product } from '@digikala/shared';

export default function AdminDashboard() {
  const { accessToken } = useAuthStore();

  const { data } = useQuery<PaginatedResponse<Product>>({
    queryKey: ['admin-products-count'],
    queryFn: () => apiFetch<PaginatedResponse<Product>>('/products?limit=1', { token: accessToken! }),
    enabled: !!accessToken,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">داشبورد</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-primary" />
            <span className="text-sm text-muted-foreground">تعداد کالاها</span>
          </div>
          <p className="text-3xl font-bold">{data?.pagination.total ?? '—'}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href="/admin/products"
          className="flex items-center gap-2 bg-white border border-border px-4 py-2.5 rounded-xl text-sm hover:bg-muted transition-colors"
        >
          <Package className="w-4 h-4" />
          لیست کالاها
        </Link>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-sm hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          افزودن کالای جدید
        </Link>
      </div>
    </div>
  );
}
