'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ShoppingBag } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/utils';
import { CartItem } from '@/components/cart/CartItem';
import type { CartWithTotals } from '@digikala/shared';

export default function CartPage() {
  const { accessToken } = useAuthStore();

  const { data: cart, isLoading } = useQuery<CartWithTotals>({
    queryKey: ['cart'],
    queryFn: () => apiFetch<CartWithTotals>('/cart', { token: accessToken! }),
    enabled: !!accessToken,
  });

  if (!accessToken) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold mb-2">سبد خرید شما خالی است</h1>
        <p className="text-muted-foreground mb-6">برای مشاهده سبد خرید وارد شوید</p>
        <Link
          href="/auth/login"
          className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
        >
          ورود به حساب
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-muted-foreground">
        در حال بارگذاری...
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold mb-2">سبد خرید شما خالی است</h1>
        <Link
          href="/"
          className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors inline-block mt-4"
        >
          رفتن به فروشگاه
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">سبد خرید ({cart.itemCount} کالا)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border p-4">
          {cart.items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl border border-border p-5 h-fit">
          <h2 className="font-bold mb-4">خلاصه سفارش</h2>

          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">مجموع ({cart.itemCount} کالا)</span>
            <span>{formatPrice(cart.itemsTotal)}</span>
          </div>

          <div className="flex justify-between text-sm mb-4 pb-4 border-b border-border">
            <span className="text-muted-foreground">هزینه ارسال</span>
            <span className="text-green-600">
              {cart.itemsTotal >= 5_000_000_000 ? 'رایگان' : formatPrice(4_000_000)}
            </span>
          </div>

          <div className="flex justify-between font-bold mb-5">
            <span>جمع کل</span>
            <span className="text-primary">
              {formatPrice(
                cart.itemsTotal +
                  (cart.itemsTotal >= 5_000_000_000 ? 0 : 4_000_000)
              )}
            </span>
          </div>

          <Link
            href="/checkout"
            className="block w-full bg-primary text-white text-center py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            ادامه و پرداخت
          </Link>
        </div>
      </div>
    </div>
  );
}
