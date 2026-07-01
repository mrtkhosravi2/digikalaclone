'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MapPin, Plus } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/utils';
import type { Address, CartWithTotals, Order } from '@digikala/shared';

interface NewAddressForm {
  fullName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  line: string;
}

const EMPTY_FORM: NewAddressForm = {
  fullName: '',
  phone: '',
  province: '',
  city: '',
  postalCode: '',
  line: '',
};

export default function CheckoutPage() {
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [form, setForm] = useState<NewAddressForm>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const { data: addresses, refetch: refetchAddresses } = useQuery<Address[]>({
    queryKey: ['addresses'],
    queryFn: () => apiFetch<Address[]>('/addresses', { token: accessToken! }),
    enabled: !!accessToken,
  });

  const { data: cart } = useQuery<CartWithTotals>({
    queryKey: ['cart'],
    queryFn: () => apiFetch<CartWithTotals>('/cart', { token: accessToken! }),
    enabled: !!accessToken,
  });

  const { mutate: addAddress, isPending: savingAddress } = useMutation({
    mutationFn: (data: NewAddressForm) =>
      apiFetch<Address>('/addresses', {
        method: 'POST',
        token: accessToken!,
        body: JSON.stringify({ ...data, isDefault: false }),
      }),
    onSuccess: (addr) => {
      refetchAddresses();
      setSelectedAddressId(addr.id);
      setShowNewForm(false);
      setForm(EMPTY_FORM);
    },
    onError: (err: Error) => setFormError(err.message),
  });

  const { mutate: checkout, isPending: ordering } = useMutation({
    mutationFn: (addressId: string) =>
      apiFetch<Order>('/orders/checkout', {
        method: 'POST',
        token: accessToken!,
        body: JSON.stringify({ addressId }),
      }),
    onSuccess: (order) => {
      router.push(`/orders/${order.id}`);
    },
  });

  const shippingFee = cart && cart.itemsTotal >= 5_000_000_000 ? 0 : 4_000_000;
  const grandTotal = cart ? cart.itemsTotal + shippingFee : 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!form.fullName || !form.phone || !form.province || !form.city || !form.postalCode || !form.line) {
      setFormError('لطفاً همه فیلدها را پر کنید');
      return;
    }
    addAddress(form);
  }

  if (!accessToken) {
    router.push('/auth/login');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">تکمیل سفارش</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Address Selection */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-border p-5">
            <h2 className="font-bold mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              آدرس تحویل
            </h2>

            {addresses && addresses.length > 0 && (
              <div className="flex flex-col gap-3 mb-4">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium text-sm">{addr.fullName} — {addr.phone}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {addr.province}، {addr.city}، {addr.line}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {!showNewForm ? (
              <button
                onClick={() => setShowNewForm(true)}
                className="flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <Plus className="w-4 h-4" />
                افزودن آدرس جدید
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'fullName', label: 'نام گیرنده', placeholder: 'نام و نام خانوادگی' },
                    { key: 'phone', label: 'شماره موبایل', placeholder: '09xxxxxxxxx' },
                    { key: 'province', label: 'استان', placeholder: 'تهران' },
                    { key: 'city', label: 'شهر', placeholder: 'تهران' },
                    { key: 'postalCode', label: 'کد پستی', placeholder: '۱۲۳۴۵۶۷۸۹۰' },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key}>
                      <label className="text-xs text-muted-foreground block mb-1">{label}</label>
                      <input
                        value={form[key as keyof NewAddressForm]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        placeholder={placeholder}
                        className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">آدرس کامل</label>
                  <textarea
                    value={form.line}
                    onChange={(e) => setForm({ ...form, line: e.target.value })}
                    placeholder="خیابان، کوچه، پلاک..."
                    rows={2}
                    className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary resize-none"
                  />
                </div>
                {formError && (
                  <p className="text-xs text-red-500">{formError}</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-60"
                  >
                    {savingAddress ? 'در حال ذخیره...' : 'ذخیره آدرس'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowNewForm(false); setFormError(''); }}
                    className="px-4 py-2 rounded-lg text-sm border border-border hover:bg-muted"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-border p-5 h-fit">
          <h2 className="font-bold mb-4">خلاصه سفارش</h2>

          {cart && (
            <>
              <div className="flex flex-col gap-2 mb-4 text-sm">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-muted-foreground line-clamp-1 flex-1 ml-2">
                      {item.product.title} ×{item.quantity}
                    </span>
                    <span>{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-3 mb-4 flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">هزینه ارسال</span>
                  <span className={shippingFee === 0 ? 'text-green-600' : ''}>
                    {shippingFee === 0 ? 'رایگان' : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base">
                  <span>جمع کل</span>
                  <span className="text-primary">{formatPrice(grandTotal)}</span>
                </div>
              </div>
            </>
          )}

          <button
            onClick={() => selectedAddressId && checkout(selectedAddressId)}
            disabled={!selectedAddressId || ordering || !cart?.items.length}
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {ordering
              ? 'در حال ثبت سفارش...'
              : !selectedAddressId
              ? 'ابتدا آدرس انتخاب کنید'
              : 'ثبت سفارش'}
          </button>
        </div>
      </div>
    </div>
  );
}
