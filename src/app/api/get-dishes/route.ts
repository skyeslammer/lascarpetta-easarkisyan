import { prisma } from "@/lib/prisma";

export async function GET() {
  const dishes = await prisma.dish.findMany({
    orderBy: { id: "asc" },
  });

  return Response.json(dishes);
}

