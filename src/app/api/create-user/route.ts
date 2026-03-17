import { prisma } from "@/lib/prisma";

async function createUser() {
  return prisma.user.create({ data: {} });
}

export async function GET() {
  const user = await createUser();
  return Response.json({ userId: user.id });
}

export async function POST() {
  const user = await createUser();
  return Response.json({ userId: user.id });
}

