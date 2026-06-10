import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getMsAuth } from "@/lib/moonship";

const updateProjectSchema = z.object({
  budgetCap: z.number().min(1).max(100000).optional(),
  name: z.string().min(1).max(50).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.msProject.findUnique({ where: { id } });
  if (!project || project.ownerId !== auth.userId) {
    return NextResponse.json({ error: "找不到專案" }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "無效的請求" }, { status: 400 });
  }

  const result = updateProjectSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "無效的欄位" }, { status: 400 });
  }

  const updated = await prisma.msProject.update({ where: { id }, data: result.data });
  return NextResponse.json({ project: updated });
}
