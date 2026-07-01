'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Upload, Loader2, ImageIcon } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';
import type { Category, Product } from '@digikala/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
const STATIC_BASE = API_BASE.replace('/api/v1', '');

interface ImageItem {
  url: string;      // URL ذخیره‌شده روی سرور (برای submit)
  preview: string;  // blob URL یا همان url (برای نمایش)
  alt: string;
  position: number;
}

interface FormState {
  title: string;
  slug: string;
  description: string;
  price: string;
  compareAt: string;
  stock: string;
  categoryId: string;
  images: ImageItem[];
}

function toSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .slice(0, 100);
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState<FormState>({
    title: product?.title ?? '',
    slug: product?.slug ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    compareAt: product?.compareAt ? String(product.compareAt) : '',
    stock: product ? String(product.stock) : '0',
    categoryId: product?.categoryId ?? '',
    images:
      product?.images.map((img) => ({
        url: img.url,
        preview: img.url,
        alt: img.alt,
        position: img.position,
      })) ?? [],
  });

  // آزاد کردن blob URL‌ها هنگام unmount
  useEffect(() => {
    return () => {
      form.images.forEach((img) => {
        if (img.preview.startsWith('blob:')) URL.revokeObjectURL(img.preview);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // جلوگیری از باز شدن فایل توسط مرورگر هنگام drop خارج از ناحیه
  useEffect(() => {
    function prevent(e: DragEvent) {
      e.preventDefault();
    }
    window.addEventListener('dragover', prevent);
    window.addEventListener('drop', prevent);
    return () => {
      window.removeEventListener('dragover', prevent);
      window.removeEventListener('drop', prevent);
    };
  }, []);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => apiFetch<Category[]>('/categories'),
  });

  const flatCategories =
    categories?.flatMap((cat) => [
      cat,
      ...(cat.children ?? []).flatMap((c) => [c, ...(c.children ?? [])]),
    ]) ?? [];

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: object) =>
      product
        ? apiFetch<Product>(`/products/${product.id}`, {
            method: 'PATCH',
            token: accessToken!,
            body: JSON.stringify(payload),
          })
        : apiFetch<Product>('/products', {
            method: 'POST',
            token: accessToken!,
            body: JSON.stringify(payload),
          }),
    onSuccess: () => router.push('/admin/products'),
    onError: (err) => setError(err instanceof ApiError ? err.message : 'خطا در ذخیره‌سازی'),
  });

  async function uploadFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setUploadError('فقط فایل تصویری مجاز است');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('حجم فایل نباید بیشتر از ۵ مگابایت باشد');
      return;
    }

    setUploadError('');
    setUploading(true);

    // blob URL برای نمایش فوری preview
    const blobUrl = URL.createObjectURL(file);
    const tempIndex = form.images.length;

    // اضافه کردن به لیست با preview فوری
    setForm((f) => ({
      ...f,
      images: [
        ...f.images,
        { url: '', preview: blobUrl, alt: file.name.replace(/\.[^.]+$/, ''), position: tempIndex },
      ],
    }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE}/uploads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message ?? 'خطا در آپلود');
      }

      const { url } = await res.json();
      const serverUrl = `${STATIC_BASE}${url}`;

      // جایگزین کردن URL با آدرس سرور
      setForm((f) => ({
        ...f,
        images: f.images.map((img, i) =>
          i === tempIndex ? { ...img, url: serverUrl } : img
        ),
      }));
    } catch (err) {
      // حذف تصویر ناموفق
      URL.revokeObjectURL(blobUrl);
      setForm((f) => ({
        ...f,
        images: f.images.filter((_, i) => i !== tempIndex),
      }));
      setUploadError(err instanceof Error ? err.message : 'آپلود ناموفق');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  }

  function addImageUrl() {
    if (!newImageUrl.trim()) return;
    setForm((f) => ({
      ...f,
      images: [
        ...f.images,
        { url: newImageUrl.trim(), preview: newImageUrl.trim(), alt: '', position: f.images.length },
      ],
    }));
    setNewImageUrl('');
  }

  function removeImage(index: number) {
    setForm((f) => {
      const img = f.images[index];
      if (img?.preview.startsWith('blob:')) URL.revokeObjectURL(img.preview);
      return { ...f, images: f.images.filter((_, i) => i !== index) };
    });
  }

  function handleTitleChange(title: string) {
    setForm((f) => ({ ...f, title, slug: product ? f.slug : toSlug(title) }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.title || !form.slug || !form.price || !form.categoryId) {
      setError('نام، اسلاگ، قیمت و دسته‌بندی الزامی است');
      return;
    }

    const pending = form.images.some((img) => !img.url);
    if (pending) {
      setError('لطفاً صبر کنید تا آپلود تصاویر تمام شود');
      return;
    }

    const price = parseInt(form.price.replace(/\D/g, ''), 10);
    const compareAt = form.compareAt ? parseInt(form.compareAt.replace(/\D/g, ''), 10) : undefined;
    const stock = parseInt(form.stock || '0', 10);

    if (isNaN(price) || price <= 0) {
      setError('قیمت معتبر وارد کنید');
      return;
    }

    mutate({
      title: form.title,
      slug: form.slug,
      description: form.description,
      price,
      ...(compareAt ? { compareAt } : {}),
      stock,
      categoryId: form.categoryId,
      images: form.images.map((img) => ({ url: img.url, alt: img.alt, position: img.position })),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col gap-5">
      <Field label="نام کالا *">
        <input
          value={form.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="مثال: گوشی اپل iPhone 15 Pro"
          className={inputCls}
        />
      </Field>

      <Field label="اسلاگ (URL) *" hint="فقط حروف انگلیسی، اعداد و خط تیره">
        <input
          value={form.slug}
          onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          placeholder="iphone-15-pro"
          dir="ltr"
          className={inputCls}
        />
      </Field>

      <Field label="توضیحات">
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          rows={4}
          placeholder="توضیحات کامل کالا..."
          className={cn(inputCls, 'resize-none')}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="قیمت (ریال) *">
          <input
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="۱۵۰۰۰۰۰۰۰"
            dir="ltr"
            className={inputCls}
          />
        </Field>
        <Field label="قیمت قبل از تخفیف (ریال)">
          <input
            value={form.compareAt}
            onChange={(e) => setForm((f) => ({ ...f, compareAt: e.target.value }))}
            placeholder="اختیاری"
            dir="ltr"
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="موجودی انبار">
          <input
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            className={inputCls}
          />
        </Field>
        <Field label="دسته‌بندی *">
          <select
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            className={inputCls}
          >
            <option value="">انتخاب کنید...</option>
            {flatCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* تصاویر */}
      <Field label="تصاویر کالا">
        {/* ناحیه drag & drop */}
        <div
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={cn(
            'flex flex-col items-center justify-center gap-2 w-full py-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors text-sm mb-3 select-none',
            isDragging
              ? 'border-primary bg-primary/5 text-primary scale-[1.01]'
              : uploading
              ? 'border-primary/40 bg-primary/5 text-primary cursor-not-allowed'
              : 'border-border hover:border-primary/50 hover:bg-muted/50 text-muted-foreground'
          )}
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>در حال آپلود...</span>
            </>
          ) : isDragging ? (
            <>
              <Upload className="w-6 h-6" />
              <span>فایل را رها کنید</span>
            </>
          ) : (
            <>
              <Upload className="w-6 h-6" />
              <span>کلیک کنید یا فایل را اینجا بکشید</span>
              <span className="text-xs opacity-60">jpg، png، webp — حداکثر ۵ مگابایت</span>
            </>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileInput}
          className="hidden"
        />

        {uploadError && (
          <p className="text-xs text-red-500 mb-2">{uploadError}</p>
        )}

        {/* یا URL دستی */}
        <div className="flex gap-2 mb-3">
          <input
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImageUrl())}
            placeholder="یا URL تصویر را مستقیم وارد کنید..."
            dir="ltr"
            className={cn(inputCls, 'flex-1 text-xs')}
          />
          <button
            type="button"
            onClick={addImageUrl}
            className="flex items-center gap-1 px-3 py-2 bg-muted rounded-lg text-sm hover:bg-border transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            افزودن
          </button>
        </div>

        {/* پیش‌نمایش تصاویر */}
        {form.images.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {form.images.map((img, i) => (
              <div
                key={i}
                className="relative group aspect-square rounded-lg overflow-hidden border border-border bg-muted"
              >
                {img.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img.preview}
                    alt={img.alt || `تصویر ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}

                {/* نشانگر در حال آپلود */}
                {!img.url && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}

                {/* دکمه حذف */}
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 left-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>

                {/* برچسب تصویر اصلی */}
                {i === 0 && img.url && (
                  <span className="absolute bottom-1 right-1 bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-full leading-none">
                    اصلی
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Field>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending || uploading}
          className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-60 transition-colors"
        >
          {isPending ? 'در حال ذخیره...' : product ? 'ذخیره تغییرات' : 'ایجاد کالا'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 rounded-xl border border-border text-sm hover:bg-muted transition-colors"
        >
          انصراف
        </button>
      </div>
    </form>
  );
}

const inputCls =
  'w-full border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all bg-white';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-medium block mb-1">
        {label}
        {hint && <span className="text-xs text-muted-foreground font-normal mr-1">({hint})</span>}
      </label>
      {children}
    </div>
  );
}
