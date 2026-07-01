import { Suspense } from 'react';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductFilters } from '@/components/products/ProductFilters';
import { apiFetch } from '@/lib/api';
import type { PaginatedResponse, Product, Category } from '@digikala/shared';

interface HomePageProps {
  searchParams: Promise<Record<string, string>>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.page) query.set('page', params.page);
  if (params.sort) query.set('sort', params.sort);
  if (params.category) query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  query.set('limit', '20');

  let productsData: PaginatedResponse<Product>;
  let categories: Category[];

  try {
    [productsData, categories] = await Promise.all([
      apiFetch<PaginatedResponse<Product>>(`/products?${query.toString()}`),
      apiFetch<Category[]>('/categories'),
    ]);
  } catch {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-xl font-bold mb-2">سرور در دسترس نیست</p>
        <p className="text-muted-foreground text-sm">
          لطفاً مطمئن شوید سرور API روی پورت ۴۰۰۰ در حال اجراست.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex gap-6">
        <div className="hidden lg:block w-56 shrink-0">
          <Suspense>
            <ProductFilters categories={categories} />
          </Suspense>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-lg font-bold">همه محصولات</h1>
            <p className="text-sm text-muted-foreground">
              {productsData.pagination.total} کالا
            </p>
          </div>
          <ProductGrid
            products={productsData.items}
            pagination={productsData.pagination}
            searchParams={params}
          />
        </div>
      </div>
    </div>
  );
}
