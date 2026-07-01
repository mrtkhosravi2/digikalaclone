'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Package } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import type { Order } from '@digikala/shared';

export default function OrdersPage() {
  const router = useRouter();
  const { accessToken } = useAuthStore();

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ['orders'],
    queryFn: () => apiFetch<Order[]>('/orders', { token: accessToken! }),
    enabled: !!accessToken,
  });

  if (!accessToken) {
    router.push('/auth/login');
    return null;
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-muted-foreground">
        در حال بارگذاری...
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold mb-2">سفارشی ندارید</h1>
        <Link
          href="/"
          className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors inline-block mt-4"
        >
          شروع خرید
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">سفارش‌های من</h1>

      <div className="flex flex-col gap-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="bg-white rounded-2xl border border-border p-5 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <p className="text-sm text-muted-foreground mb-0.5">
                  کد سفارش: <span className="font-mono text-xs">{order.id.slice(-8)}</span>
                </p>
                <p className="font-bold text-primary">{formatPrice(order.grandTotal)}</p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="flex flex-wrap gap-1">
              {order.items.slice(0, 3).map((item) => (
                <span
                  key={item.id}
                  className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full"
                >
                  {item.title} ×{item.quantity}
                </span>
              ))}
              {order.items.length > 3 && (
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  +{order.items.length - 3} کالای دیگر
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
