'use client';

import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, MapPin } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import type { Order } from '@digikala/shared';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { accessToken } = useAuthStore();

  const { data: order, isLoading } = useQuery<Order>({
    queryKey: ['orders', id],
    queryFn: () => apiFetch<Order>(`/orders/${id}`, { token: accessToken! }),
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

  if (!order) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Link
        href="/orders"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
        بازگشت به سفارش‌ها
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">
          سفارش <span className="font-mono text-sm text-muted-foreground">#{order.id.slice(-8)}</span>
        </h1>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="flex flex-col gap-5">
        {/* Items */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <h2 className="font-bold mb-4">کالاها</h2>
          <div className="flex flex-col gap-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{formatPrice(item.price)} × {item.quantity}</p>
                </div>
                <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <h2 className="font-bold mb-4">مبالغ</h2>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">مجموع کالاها</span>
              <span>{formatPrice(order.itemsTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">هزینه ارسال</span>
              <span className={order.shippingFee === 0 ? 'text-green-600' : ''}>
                {order.shippingFee === 0 ? 'رایگان' : formatPrice(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-base border-t border-border pt-2 mt-1">
              <span>جمع کل</span>
              <span className="text-primary">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Address */}
        {order.address && (
          <div className="bg-white rounded-2xl border border-border p-5">
            <h2 className="font-bold mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              آدرس تحویل
            </h2>
            <p className="text-sm font-medium">{order.address.fullName} — {order.address.phone}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {order.address.province}، {order.address.city}، {order.address.line}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">کد پستی: {order.address.postalCode}</p>
          </div>
        )}
      </div>
    </div>
  );
}
