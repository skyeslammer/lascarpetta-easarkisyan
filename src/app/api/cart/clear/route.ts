import { prisma } from "@/lib/prisma";

type Body = {
  userId?: number;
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

export async function DELETE(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const userId = body.userId;

  if (!isPosInt(userId)) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const order = await getOrCreateCartOrder(userId);

  await prisma.$transaction(async (tx) => {
    await tx.orderItem.deleteMany({ where: { orderId: order.id } });
    await tx.order.update({ where: { id: order.id }, data: { totalPrice: 0 } });
  });

  return Response.json({ orderId: order.id, totalPrice: 0, items: [] });
}

