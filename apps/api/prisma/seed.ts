import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // --- Admin & demo customer ---
  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@digikala.local' },
    update: {},
    create: {
      name: 'Site Admin',
      email: 'admin@digikala.local',
      passwordHash: adminPassword,
      role: 'ADMIN',
      cart: { create: {} },
    },
  });

  const customerPassword = await bcrypt.hash('Test@1234', 10);
  await prisma.user.upsert({
    where: { email: 'customer@digikala.local' },
    update: {},
    create: {
      name: 'Demo Customer',
      email: 'customer@digikala.local',
      phone: '09120000000',
      passwordHash: customerPassword,
      cart: { create: {} },
    },
  });

  // --- Categories ---
  const digital = await prisma.category.upsert({
    where: { slug: 'digital' },
    update: {},
    create: { name: 'کالای دیجیتال', slug: 'digital' },
  });
  const mobile = await prisma.category.upsert({
    where: { slug: 'mobile' },
    update: {},
    create: { name: 'موبایل', slug: 'mobile', parentId: digital.id },
  });
  const laptop = await prisma.category.upsert({
    where: { slug: 'laptop' },
    update: {},
    create: { name: 'لپ‌تاپ', slug: 'laptop', parentId: digital.id },
  });

  // --- Brands ---
  const apple = await prisma.brand.upsert({
    where: { slug: 'apple' },
    update: {},
    create: { name: 'Apple', slug: 'apple' },
  });
  const samsung = await prisma.brand.upsert({
    where: { slug: 'samsung' },
    update: {},
    create: { name: 'Samsung', slug: 'samsung' },
  });

  // --- Products ---
  const products = [
    {
      title: 'گوشی موبایل اپل iPhone 15 Pro',
      slug: 'iphone-15-pro',
      description: 'آیفون ۱۵ پرو با تراشه A17 Pro و بدنه تیتانیومی.',
      price: 850_000_000,
      compareAt: 920_000_000,
      stock: 12,
      categoryId: mobile.id,
      brandId: apple.id,
      images: ['https://picsum.photos/seed/iphone15/600/600'],
    },
    {
      title: 'گوشی موبایل سامسونگ Galaxy S24 Ultra',
      slug: 'galaxy-s24-ultra',
      description: 'گلکسی S24 اولترا با قلم S Pen و دوربین ۲۰۰ مگاپیکسلی.',
      price: 720_000_000,
      stock: 20,
      categoryId: mobile.id,
      brandId: samsung.id,
      images: ['https://picsum.photos/seed/s24ultra/600/600'],
    },
    {
      title: 'لپ‌تاپ اپل MacBook Air M3',
      slug: 'macbook-air-m3',
      description: 'مک‌بوک ایر با تراشه M3، سبک و کم‌مصرف.',
      price: 1_150_000_000,
      stock: 8,
      categoryId: laptop.id,
      brandId: apple.id,
      images: ['https://picsum.photos/seed/macbookair/600/600'],
    },
  ];

  for (const p of products) {
    const { images, ...data } = p;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...data,
        images: { create: images.map((url, i) => ({ url, position: i })) },
      },
    });
  }

  console.log(`✅ Seed complete. Admin: ${admin.email} / Admin@1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
