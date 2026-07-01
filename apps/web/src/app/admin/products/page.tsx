'use client';

import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/utils';
import type { PaginatedResponse, Product } from '@digikala/shared';

export default function AdminProductsPage() {
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PaginatedResponse<Product>>({
    queryKey: ['admin-products'],
    queryFn: () =>
      apiFetch<PaginatedResponse<Product>>('/products?limit=60&sort=newest', {
        token: accessToken!,
      }),
    enabled: !!accessToken,
  });

  const { mutate: deleteProduct } = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/products/${id}`, { method: 'DELETE', token: accessToken! }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
  });

  function handleDelete(product: Product) {
    if (confirm(`کالای «${product.title}» حذف شود؟`)) {
      deleteProduct(product.id);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">مدیریت کالاها</h1>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          کالای جدید
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-16">در حال بارگذاری...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">نام کالا</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">قیمت</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">موجودی</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">وضعیت</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.items.map((product) => (
                <tr key={product.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium line-clamp-1">{product.title}</p>
                      <p className="text-xs text-muted-foreground">{product.slug}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-primary">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        product.stock === 0 ? 'text-red-500' : 'text-green-600'
                      }
                    >
                      {product.stock} عدد
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        product.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {product.isActive ? 'فعال' : 'غیرفعال'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/admin/products/${product.slug}/edit`}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(product)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {data?.items.length === 0 && (
            <div className="text-center text-muted-foreground py-12">
              هیچ کالایی وجود ندارد
            </div>
          )}
        </div>
      )}
    </div>
  );
}
