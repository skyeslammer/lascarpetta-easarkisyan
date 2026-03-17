import { prisma } from "@/lib/prisma";

function parseUserIdFromUrl(req: Request) {
  const url = new URL(req.url);
  const userIdRaw = url.searchParams.get("userId");
  const userId = userIdRaw ? Number(userIdRaw) : NaN;
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}

export async function GET(req: Request) {
  const userId = parseUserIdFromUrl(req);
  if (!userId) return Response.json({ error: "Invalid userId" }, { status: 400 });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, phone: true, address: true },
  });

  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  return Response.json(user);
}

