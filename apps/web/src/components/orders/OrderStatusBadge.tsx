import { cn } from '@/lib/utils';
import type { OrderStatus } from '@digikala/shared';

const STATUS_MAP: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: { label: 'در انتظار پرداخت', className: 'bg-yellow-100 text-yellow-700' },
  PAID: { label: 'پرداخت شده', className: 'bg-blue-100 text-blue-700' },
  PROCESSING: { label: 'در حال پردازش', className: 'bg-purple-100 text-purple-700' },
  SHIPPED: { label: 'ارسال شده', className: 'bg-indigo-100 text-indigo-700' },
  DELIVERED: { label: 'تحویل داده شده', className: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'لغو شده', className: 'bg-red-100 text-red-700' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = STATUS_MAP[status] ?? STATUS_MAP.PENDING;
  return (
    <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap', className)}>
      {label}
    </span>
  );
}
