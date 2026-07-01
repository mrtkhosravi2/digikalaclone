import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';
import { formatPrice, discountPercent } from '@/lib/utils';
import { AddToCartButton } from '@/components/products/AddToCartButton';
import type { Product } from '@digikala/shared';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await apiFetch<Product>(`/products/${slug}`);
    return {
      title: product.title,
      description: product.description?.slice(0, 160),
    };
  } catch {
    return { title: 'محصول یافت نشد' };
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;

  let product: Product;
  try {
    product = await apiFetch<Product>(`/products/${slug}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-xl font-bold mb-2">خطا در بارگذاری محصول</p>
        <p className="text-muted-foreground text-sm">لطفاً مطمئن شوید سرور API در حال اجراست.</p>
      </div>
    );
  }

  const mainImage = product.images[0];
  const hasDiscount = product.compareAt && product.compareAt > product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="relative aspect-square bg-muted rounded-2xl overflow-hidden">
          {mainImage ? (
            <Image
              src={mainImage.url}
              alt={mainImage.alt || product.title}
              fill
              className="object-contain p-8"
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              بدون تصویر
            </div>
          )}
          {hasDiscount && (
            <span className="absolute top-4 right-4 bg-primary text-white text-sm font-bold px-3 py-1 rounded-full">
              {discountPercent(product.price, product.compareAt!)}٪ تخفیف
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-5">
          <div>
            {product.brand && (
              <p className="text-sm text-primary font-medium mb-1">{product.brand.name}</p>
            )}
            <h1 className="text-2xl font-bold leading-snug">{product.title}</h1>
          </div>

          {product.ratingCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
              <span>({product.ratingCount} نظر)</span>
            </div>
          )}

          {product.description && (
            <p className="text-sm text-muted-foreground leading-7">{product.description}</p>
          )}

          <div className="border-t border-border pt-5">
            {hasDiscount && (
              <p className="text-sm text-muted-foreground line-through">
                {formatPrice(product.compareAt!)}
              </p>
            )}
            <p className="text-3xl font-bold text-primary">{formatPrice(product.price)}</p>
          </div>

          <div className="flex items-center gap-3">
            {product.stock > 0 ? (
              <>
                <span className="text-sm text-green-600 font-medium">موجود در انبار</span>
                <span className="text-xs text-muted-foreground">({product.stock} عدد)</span>
              </>
            ) : (
              <span className="text-sm text-red-500 font-medium">ناموجود</span>
            )}
          </div>

          <AddToCartButton product={product} />
        </div>
      </div>

      {/* Reviews */}
      {product.reviews && product.reviews.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">نظرات کاربران</h2>
          <div className="flex flex-col gap-4">
            {product.reviews.map((review) => (
              <div key={review.id} className="bg-muted rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{review.user.name}</span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    {review.rating}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
