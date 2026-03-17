import { prisma } from "@/lib/prisma";

function parseUserIdFromUrl(req: Request) {
  const url = new URL(req.url);
  const userIdRaw = url.searchParams.get("userId");
  const userId = userIdRaw ? Number(userIdRaw) : NaN;
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}

async function getOrCreateCartOrder(userId: number) {
  const existing = await prisma.order.findFirst({
    where: { userId, status: "cart" },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return existing;

  return prisma.order.create({
    data: { userId, totalPrice: 0, status: "cart" },
  });
}

export async function GET(req: Request) {
  const userId = parseUserIdFromUrl(req);
  if (!userId) {
    return Response.json({ error: "Invalid userId" }, { status: 400 });
  }

  const order = await getOrCreateCartOrder(userId);

  const full = await prisma.order.findUnique({
    where: { id: order.id },
    include: {
      items: {
        orderBy: { id: "asc" },
        include: { dish: true },
      },
    },
  });

  if (!full) {
    return Response.json({ error: "Cart not found" }, { status: 404 });
  }

  return Response.json({
    orderId: full.id,
    totalPrice: full.totalPrice,
    items: full.items.map((it) => ({
      dishId: it.dishId,
      quantity: it.quantity,
      price: it.price,
      name: it.dish.name,
      image: it.dish.image,
    })),
  });
}

