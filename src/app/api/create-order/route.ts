import { prisma } from "@/lib/prisma";

type Body = {
  userId?: number;
};

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const userId = body.userId;

  if (!Number.isInteger(userId) || (userId as number) <= 0) {
    return Response.json({ error: "Invalid userId" }, { status: 400 });
  }

  const order = await prisma.order.create({
    data: {
      user: { connect: { id: userId as number } },
      totalPrice: 0,
      // other fields will be set by the client
      // name: null,
      // phone: null,
      // address: null,
      // comment: null,
      // status: cart,
      // createdAt: now(),
      // orderDate: null,
    },
  });

  return Response.json({ orderId: order.id });
}

