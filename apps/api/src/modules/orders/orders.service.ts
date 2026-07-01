import { prisma } from '../../lib/prisma';
import { ApiError } from '../../lib/errors';

// Flat shipping fee (Rial). Free above a threshold — tweak as business rules grow.
const SHIPPING_FEE = 400_000;
const FREE_SHIPPING_THRESHOLD = 5_000_000;

export async function checkout(userId: string, addressId: string) {
  const address = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!address) throw ApiError.notFound('Address not found');

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) throw ApiError.badRequest('Cart is empty');

  // Run the whole checkout atomically so stock and order stay consistent.
  return prisma.$transaction(async (tx) => {
    let itemsTotal = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      const product = item.product;
      if (!product.isActive) {
        throw ApiError.badRequest(`"${product.title}" is no longer available`);
      }
      if (item.quantity > product.stock) {
        throw ApiError.badRequest(`"${product.title}" has only ${product.stock} in stock`);
      }
      itemsTotal += product.price * item.quantity;
      orderItemsData.push({
        productId: product.id,
        title: product.title,
        price: product.price,
        quantity: item.quantity,
      });

      // Decrement stock.
      await tx.product.update({
        where: { id: product.id },
        data: { stock: { decrement: item.quantity } },
      });
    }

    const shippingFee = itemsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    const order = await tx.order.create({
      data: {
        userId,
        addressId,
        itemsTotal,
        shippingFee,
        grandTotal: itemsTotal + shippingFee,
        items: { create: orderItemsData },
      },
      include: { items: true, address: true },
    });

    // Empty the cart now that its contents are captured in the order.
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
}

export async function listForUser(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { items: true },
  });
}

export async function getForUser(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true, address: true },
  });
  if (!order) throw ApiError.notFound('Order not found');
  return order;
}
