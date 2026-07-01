import Link from 'next/link';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { ProductCard } from './ProductCard';
import type { Product, Pagination } from '@digikala/shared';

interface ProductGridProps {
  products: Product[];
  pagination: Pagination;
  searchParams: Record<string, string>;
}

export function ProductGrid({ products, pagination, searchParams }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        محصولی یافت نشد
      </div>
    );
  }

  function buildUrl(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return `?${params.toString()}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {pagination.page > 1 && (
            <Link
              href={buildUrl(pagination.page - 1)}
              className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border hover:bg-muted text-sm transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
              قبلی
            </Link>
          )}

          <span className="text-sm text-muted-foreground px-3">
            صفحه {pagination.page} از {pagination.totalPages}
          </span>

          {pagination.page < pagination.totalPages && (
            <Link
              href={buildUrl(pagination.page + 1)}
              className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border hover:bg-muted text-sm transition-colors"
            >
              بعدی
              <ChevronLeft className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
