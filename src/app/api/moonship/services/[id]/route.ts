import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getMsAuth, serviceSpend } from "@/lib/moonship";
import type { MsService } from "@/generated/prisma/client";

const updateServiceSchema = z.object({
  action: z.enum(["start", "stop"]),
});

async function findOwnedService(id: string, userId: string) {
  const service = await prisma.msService.findUnique({
    where: { id },
    include: { project: true },
  });
  if (!service || service.project.ownerId !== userId) return null;
  return service;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const { id } = await params;
  const service = await findOwnedService(id, auth.userId);
  if (!service) return NextResponse.json({ error: "找不到服務" }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "無效的請求" }, { status: 400 });
  }

  const result = updateServiceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "無效的操作" }, { status: 400 });
  }

  const now = new Date();
  const data: Partial<MsService> =
    result.data.action === "start"
      ? { status: "running", startedAt: now }
      : { status: "stopped", accruedCost: serviceSpend(service, now), startedAt: null };

  const updated = await prisma.msService.update({ where: { id }, data });
  return NextResponse.json({ service: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const { id } = await params;
  const service = await findOwnedService(id, auth.userId);
  if (!service) return NextResponse.json({ error: "找不到服務" }, { status: 404 });

  await prisma.msService.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
