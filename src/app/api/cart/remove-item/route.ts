import { prisma } from "@/lib/prisma";

type Body = {
  userId?: number;
  dishId?: number;
};

function isPosInt(n: unknown): n is number {
  return Number.isInteger(n) && (n as number) > 0;
}

async function getOrCreateCartOrder(userId: number) {
  const existing = await prisma.order.findFirst({
    where: { userId, status: "cart" },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return existing;
  return prisma.order.create({ data: { userId, totalPrice: 0, status: "cart" } });
}

async function buildCartResponse(orderId: number) {
  const full = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { orderBy: { id: "asc" }, include: { dish: true } } },
  });
  if (!full) return null;
  return {
    orderId: full.id,
    totalPrice: full.totalPrice,
    items: full.items.map((it) => ({
      dishId: it.dishId,
      quantity: it.quantity,
      price: it.price,
      name: it.dish.name,
      image: it.dish.image,
    })),
  };
}

export async function DELETE(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const userId = body.userId;
  const dishId = body.dishId;

  if (!isPosInt(userId) || !isPosInt(dishId)) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const order = await getOrCreateCartOrder(userId);

  await prisma.$transaction(async (tx) => {
    await tx.orderItem.deleteMany({ where: { orderId: order.id, dishId } });
    const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
    const totalPrice = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    await tx.order.update({ where: { id: order.id }, data: { totalPrice } });
  });

  const response = await buildCartResponse(order.id);
  if (!response) return Response.json({ error: "Cart not found" }, { status: 404 });
  return Response.json(response);
}

