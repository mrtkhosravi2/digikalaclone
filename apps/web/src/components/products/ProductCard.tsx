import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { formatPrice, discountPercent } from '@/lib/utils';
import type { Product } from '@digikala/shared';

export function ProductCard({ product }: { product: Product }) {
  const mainImage = product.images[0];
  const hasDiscount = product.compareAt && product.compareAt > product.price;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group bg-white rounded-xl border border-border hover:shadow-md transition-shadow overflow-hidden flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-square bg-muted overflow-hidden">
        {mainImage ? (
          <Image
            src={mainImage.url}
            alt={mainImage.alt || product.title}
            fill
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            بدون تصویر
          </div>
        )}
        {hasDiscount && (
          <span className="absolute top-2 right-2 bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {discountPercent(product.price, product.compareAt!)}٪
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-2 flex-1">
        <h3 className="text-sm font-medium line-clamp-2 text-foreground group-hover:text-primary transition-colors">
          {product.title}
        </h3>

        {product.ratingCount > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span>({product.ratingCount})</span>
          </div>
        )}

        <div className="mt-auto">
          {hasDiscount && (
            <p className="text-xs text-muted-foreground line-through">
              {formatPrice(product.compareAt!)}
            </p>
          )}
          <p className="text-base font-bold text-primary">{formatPrice(product.price)}</p>
        </div>

        {product.stock === 0 && (
          <p className="text-xs text-red-500">ناموجود</p>
        )}
      </div>
    </Link>
  );
}
