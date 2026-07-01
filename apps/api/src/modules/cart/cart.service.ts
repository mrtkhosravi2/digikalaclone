import { prisma } from '../../lib/prisma';
import { ApiError } from '../../lib/errors';

const cartInclude = {
  items: {
    include: {
      product: {
        include: { images: { orderBy: { position: 'asc' }, take: 1 } },
      },
    },
    orderBy: { id: 'asc' },
  },
} as const;

// Fetch (or lazily create) the user's cart, with a computed total.
async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId }, include: cartInclude });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId }, include: cartInclude });
  }
  return cart;
}

function withTotals(cart: Awaited<ReturnType<typeof getOrCreateCart>>) {
  const itemsTotal = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  return { ...cart, itemsTotal, itemCount };
}

export async function getCart(userId: string) {
  return withTotals(await getOrCreateCart(userId));
}

export async function addItem(userId: string, productId: string, quantity: number) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) throw ApiError.notFound('Product not found');

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((i) => i.productId === productId);
  const nextQty = (existing?.quantity ?? 0) + quantity;
  if (nextQty > product.stock) {
    throw ApiError.badRequest(`Only ${product.stock} unit(s) in stock`);
  }

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    create: { cartId: cart.id, productId, quantity },
    update: { quantity: nextQty },
  });

  return withTotals(await getOrCreateCart(userId));
}

export async function updateItem(userId: string, productId: string, quantity: number) {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.find((i) => i.productId === productId);
  if (!item) throw ApiError.notFound('Item not in cart');

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    if (quantity > item.product.stock) {
      throw ApiError.badRequest(`Only ${item.product.stock} unit(s) in stock`);
    }
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } });
  }
  return withTotals(await getOrCreateCart(userId));
}

export async function removeItem(userId: string, productId: string) {
  const cart = await getOrCreateCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
  return withTotals(await getOrCreateCart(userId));
}

export async function clear(userId: string) {
  const cart = await getOrCreateCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return withTotals(await getOrCreateCart(userId));
}
