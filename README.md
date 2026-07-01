# Digikala Clone

پلتفرم فروشگاهی مشابه [digikala.com](https://www.digikala.com) بر پایه Node.js.

## معماری (Monorepo)

```
digikalaclone/
├── apps/
│   ├── api/       # بک‌اند REST API — Node.js + Express + TypeScript + Prisma (PostgreSQL)
│   ├── web/       # فرانت‌اند وب — Next.js (به‌زودی)
│   └── mobile/    # اپ اندروید — React Native (به‌زودی)
├── packages/
│   └── shared/    # تایپ‌ها و ابزارهای مشترک (به‌زودی)
└── docker-compose.yml   # PostgreSQL + Redis
```

## پیش‌نیازها

- Node.js ≥ 20
- Docker (برای PostgreSQL و Redis)

## راه‌اندازی بک‌اند

```bash
# ۱) نصب وابستگی‌ها (از ریشه‌ی مخزن)
npm install

# ۲) بالا آوردن دیتابیس
npm run db:up

# ۳) تنظیم متغیرهای محیطی
cp apps/api/.env.example apps/api/.env

# ۴) اجرای مایگریشن و ساخت کلاینت Prisma
npm run db:migrate

# ۵) پر کردن داده‌های اولیه (ادمین/محصولات نمونه)
npm run db:seed

# ۶) اجرای سرور توسعه
npm run dev:api
```

API روی `http://localhost:4000/api/v1` بالا می‌آید.

### کاربران نمونه (بعد از seed)

| نقش    | ایمیل                     | رمز عبور     |
| ------ | ------------------------- | ------------ |
| ادمین  | admin@digikala.local      | Admin@1234   |
| مشتری  | customer@digikala.local   | Test@1234    |

## نقشه‌ی راه

- [x] بک‌اند API: احراز هویت، محصولات، دسته‌بندی، سبد خرید، آدرس، سفارش
- [ ] پرداخت (درگاه) و وضعیت سفارش
- [ ] فرانت‌اند وب با Next.js
- [ ] اپ اندروید با React Native
- [ ] پنل ادمین
- [ ] جستجوی پیشرفته، پیشنهادها، نظرات و امتیازها

## مرجع API

مسیر پایه: `/api/v1`

| متد   | مسیر                       | توضیح                         | احراز هویت |
| ----- | -------------------------- | ----------------------------- | ---------- |
| GET   | `/health`                  | سلامت سرویس                   | —          |
| POST  | `/auth/register`           | ثبت‌نام                        | —          |
| POST  | `/auth/login`              | ورود                          | —          |
| POST  | `/auth/refresh`            | تازه‌سازی توکن                 | —          |
| POST  | `/auth/logout`             | خروج                          | —          |
| GET   | `/auth/me`                 | پروفایل کاربر جاری            | ✅         |
| GET   | `/products`                | لیست محصولات (فیلتر/جستجو)    | —          |
| GET   | `/products/:slug`          | جزئیات محصول                  | —          |
| POST  | `/products`                | ساخت محصول                    | ادمین      |
| PATCH | `/products/:id`            | ویرایش محصول                  | ادمین      |
| DELETE| `/products/:id`            | حذف (نرم) محصول               | ادمین      |
| GET   | `/categories`              | درخت دسته‌بندی                | —          |
| GET   | `/cart`                    | مشاهده سبد خرید               | ✅         |
| POST  | `/cart/items`              | افزودن به سبد                 | ✅         |
| PATCH | `/cart/items/:productId`   | تغییر تعداد                   | ✅         |
| DELETE| `/cart/items/:productId`   | حذف قلم                       | ✅         |
| GET   | `/addresses`               | لیست آدرس‌ها                  | ✅         |
| POST  | `/addresses`               | افزودن آدرس                   | ✅         |
| POST  | `/orders/checkout`         | ثبت سفارش از روی سبد          | ✅         |
| GET   | `/orders`                  | تاریخچه سفارش‌ها              | ✅         |
| GET   | `/orders/:id`              | جزئیات سفارش                  | ✅         |
