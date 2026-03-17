import { prisma } from "@/lib/prisma";

type Body = {
  userId?: number;
  name?: string;
  phone?: string;
  address?: string;
  comment?: string;
  paymentMethod?: "cash" | "card";
};

function isPosInt(n: unknown): n is number {
  return Number.isInteger(n) && (n as number) > 0;
}

function paymentLabel(method: "cash" | "card") {
  return method === "cash" ? "Наличные" : "Карта";
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;

  const userId = body.userId;
  const name = (body.name ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const address = (body.address ?? "").trim();
  const comment = (body.comment ?? "").trim();
  const paymentMethod = body.paymentMethod === "card" ? "card" : "cash";

  if (!isPosInt(userId)) {
    return Response.json({ error: "Invalid userId" }, { status: 400 });
  }
  if (!name) return Response.json({ error: "Name is required" }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 11) {
    return Response.json({ error: "Phone is invalid" }, { status: 400 });
  }
  if (!address) return Response.json({ error: "Address is required" }, { status: 400 });

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) return { kind: "user_not_found" as const };

    await tx.user.update({
      where: { id: userId },
      data: { name, phone, address },
    });

    const cart = await tx.order.findFirst({
      where: { userId, status: "cart" },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    if (!cart) return { kind: "no_cart" as const };
    if (cart.items.length === 0) return { kind: "empty_cart" as const };

    const fullComment = `${comment} ${paymentLabel(paymentMethod)}`.trim();

    const updatedOrder = await tx.order.update({
      where: { id: cart.id },
      data: {
        name,
        phone,
        address,
        comment: fullComment || null,
        status: "pending",
        orderDate: new Date(),
      },
      select: { id: true, totalPrice: true },
    });

    // Create a fresh cart for next order
    await tx.order.create({
      data: { userId, totalPrice: 0, status: "cart" },
    });

    return { kind: "ok" as const, orderId: updatedOrder.id, totalPrice: updatedOrder.totalPrice };
  });

  if (result.kind === "user_not_found") {
    return Response.json({ error: "User not found" }, { status: 404 });
  }
  if (result.kind === "no_cart") {
    return Response.json({ error: "Cart not found" }, { status: 404 });
  }
  if (result.kind === "empty_cart") {
    return Response.json({ error: "Cart is empty" }, { status: 400 });
  }

  return Response.json({ orderId: result.orderId, totalPrice: result.totalPrice });
}

