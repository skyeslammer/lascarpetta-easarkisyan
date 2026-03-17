import { prisma } from "@/lib/prisma";

type Body = {
  userId?: number;
  dishId?: number;
  delta?: number; // default +1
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

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const userId = body.userId;
  const dishId = body.dishId;
  const deltaRaw = body.delta ?? 1;
  const delta = Number.isInteger(deltaRaw) ? (deltaRaw as number) : NaN;

  if (!isPosInt(userId) || !isPosInt(dishId) || !Number.isInteger(delta) || delta <= 0) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const order = await getOrCreateCartOrder(userId);

  const cart = await prisma.$transaction(async (tx) => {
    const dish = await tx.dish.findUnique({ where: { id: dishId } });
    if (!dish) return { kind: "not_found" as const };

    const existingItem = await tx.orderItem.findFirst({
      where: { orderId: order.id, dishId },
      orderBy: { id: "desc" },
    });

    const nextQty = Math.min(10, (existingItem?.quantity ?? 0) + delta);

    if (existingItem) {
      await tx.orderItem.update({
        where: { id: existingItem.id },
        data: { quantity: nextQty },
      });
    } else {
      await tx.orderItem.create({
        data: {
          orderId: order.id,
          dishId,
          quantity: nextQty,
          price: dish.price,
        },
      });
    }

    const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
    const totalPrice = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    await tx.order.update({ where: { id: order.id }, data: { totalPrice } });

    return { kind: "ok" as const };
  });

  if (cart.kind === "not_found") {
    return Response.json({ error: "Dish not found" }, { status: 404 });
  }

  const response = await buildCartResponse(order.id);
  if (!response) return Response.json({ error: "Cart not found" }, { status: 404 });
  return Response.json(response);
}

