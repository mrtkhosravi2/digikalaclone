'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const isApiDown =
    error.message.includes('fetch failed') ||
    error.message.includes('ECONNREFUSED') ||
    error.message.includes('ECONNRESET');

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-xl font-bold mb-2">
        {isApiDown ? 'سرور API در دسترس نیست' : 'خطایی رخ داد'}
      </p>
      <p className="text-muted-foreground text-sm mb-6">
        {isApiDown
          ? 'ابتدا سرور بک‌اند را با دستور npm run dev:api روشن کنید.'
          : error.message}
      </p>
      <button
        onClick={reset}
        className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
      >
        تلاش مجدد
      </button>
    </div>
  );
}
