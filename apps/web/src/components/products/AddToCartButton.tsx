'use client';

import { ShoppingCart } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';
import type { CartWithTotals, Product } from '@digikala/shared';

export function AddToCartButton({ product }: { product: Product }) {
  const { accessToken } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      apiFetch<CartWithTotals>('/cart/items', {
        method: 'POST',
        token: accessToken!,
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
    },
  });

  function handleClick() {
    if (!accessToken) {
      router.push('/auth/login');
      return;
    }
    mutate();
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending || product.stock === 0}
      className={cn(
        'flex items-center justify-center gap-2 w-full py-3 rounded-xl text-white font-semibold transition-colors',
        product.stock === 0
          ? 'bg-muted text-muted-foreground cursor-not-allowed'
          : 'bg-primary hover:bg-primary/90 active:scale-95'
      )}
    >
      <ShoppingCart className="w-5 h-5" />
      {isPending ? 'در حال افزودن...' : product.stock === 0 ? 'ناموجود' : 'افزودن به سبد خرید'}
    </button>
  );
}
