import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <div>
      <Link
        href="/admin/products"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors w-fit"
      >
        <ChevronRight className="w-4 h-4" />
        بازگشت به لیست
      </Link>
      <h1 className="text-2xl font-bold mb-6">افزودن کالای جدید</h1>
      <ProductForm />
    </div>
  );
}
