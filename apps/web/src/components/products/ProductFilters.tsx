'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { cn } from '@/lib/utils';
import type { Category } from '@digikala/shared';

const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'price_asc', label: 'ارزان‌ترین' },
  { value: 'price_desc', label: 'گران‌ترین' },
  { value: 'rating', label: 'بهترین امتیاز' },
];

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page');
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  const currentSort = searchParams.get('sort') ?? 'newest';
  const currentCategory = searchParams.get('category');

  return (
    <aside className="flex flex-col gap-5">
      {/* Sort */}
      <div>
        <p className="font-semibold text-sm mb-3">مرتب‌سازی</p>
        <div className="flex flex-col gap-1">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateParam('sort', opt.value)}
              className={cn(
                'text-right text-sm px-3 py-2 rounded-lg transition-colors',
                currentSort === opt.value
                  ? 'bg-primary text-white font-medium'
                  : 'hover:bg-muted text-foreground'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <p className="font-semibold text-sm mb-3">دسته‌بندی</p>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => updateParam('category', null)}
              className={cn(
                'text-right text-sm px-3 py-2 rounded-lg transition-colors',
                !currentCategory
                  ? 'bg-primary text-white font-medium'
                  : 'hover:bg-muted text-foreground'
              )}
            >
              همه
            </button>
            {categories.map((cat) => (
              <div key={cat.id}>
                <button
                  onClick={() => updateParam('category', cat.slug)}
                  className={cn(
                    'w-full text-right text-sm px-3 py-2 rounded-lg transition-colors',
                    currentCategory === cat.slug
                      ? 'bg-primary text-white font-medium'
                      : 'hover:bg-muted text-foreground'
                  )}
                >
                  {cat.name}
                </button>
                {cat.children?.map((child) => (
                  <button
                    key={child.id}
                    onClick={() => updateParam('category', child.slug)}
                    className={cn(
                      'w-full text-right text-sm px-6 py-1.5 rounded-lg transition-colors',
                      currentCategory === child.slug
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'hover:bg-muted text-muted-foreground'
                    )}
                  >
                    {child.name}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
