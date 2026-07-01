'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/utils';
import type { CartItem as CartItemType, CartWithTotals } from '@digikala/shared';

export function CartItem({ item }: { item: CartItemType }) {
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();

  const { mutate: update, isPending } = useMutation({
    mutationFn: (quantity: number) =>
      apiFetch<CartWithTotals>(`/cart/items/${item.productId}`, {
        method: 'PATCH',
        token: accessToken!,
        body: JSON.stringify({ quantity }),
      }),
    onSuccess: (data) => queryClient.setQueryData(['cart'], data),
  });

  const { mutate: remove, isPending: removing } = useMutation({
    mutationFn: () =>
      apiFetch<CartWithTotals>(`/cart/items/${item.productId}`, {
        method: 'DELETE',
        token: accessToken!,
      }),
    onSuccess: (data) => queryClient.setQueryData(['cart'], data),
  });

  const image = item.product.images[0];
  const busy = isPending || removing;

  return (
    <div className="flex gap-4 py-4 border-b border-border last:border-0">
      {/* Image */}
      <div className="relative w-20 h-20 shrink-0 bg-muted rounded-lg overflow-hidden">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || item.product.title}
            fill
            className="object-contain p-2"
            sizes="80px"
          />
        ) : (
          <div className="w-full h-full bg-muted" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/products/${item.product.slug}`}
          className="text-sm font-medium line-clamp-2 hover:text-primary transition-colors"
        >
          {item.product.title}
        </Link>
        <p className="text-primary font-bold mt-1">{formatPrice(item.product.price)}</p>

        <div className="flex items-center gap-3 mt-3">
          {/* Qty controls */}
          <div className="flex items-center gap-2 border border-border rounded-lg px-2 py-1">
            <button
              onClick={() => update(item.quantity - 1)}
              disabled={busy || item.quantity <= 1}
              className="w-6 h-6 flex items-center justify-center hover:text-primary disabled:opacity-40 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-sm w-5 text-center">{item.quantity}</span>
            <button
              onClick={() => update(item.quantity + 1)}
              disabled={busy || item.quantity >= item.product.stock}
              className="w-6 h-6 flex items-center justify-center hover:text-primary disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => remove()}
            disabled={busy}
            className="text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subtotal */}
      <div className="text-sm font-semibold text-left shrink-0">
        {formatPrice(item.product.price * item.quantity)}
      </div>
    </div>
  );
}
