'use client';

import { use } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { ProductForm } from '@/components/admin/ProductForm';
import type { Product } from '@digikala/shared';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: slug } = use(params);
  const { accessToken } = useAuthStore();

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ['product-slug', slug],
    queryFn: () => apiFetch<Product>(`/products/${slug}`, { token: accessToken! }),
    enabled: !!accessToken,
  });

  if (isLoading) {
    return (
      <div className="text-center text-muted-foreground py-16">در حال بارگذاری...</div>
    );
  }

  if (!product) {
    return <div className="text-center text-red-500 py-16">محصول یافت نشد</div>;
  }

  return (
    <div>
      <Link
        href="/admin/products"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors w-fit"
      >
        <ChevronRight className="w-4 h-4" />
        بازگشت به لیست
      </Link>
      <h1 className="text-2xl font-bold mb-6">ویرایش: {product.title}</h1>
      <ProductForm product={product} />
    </div>
  );
}
