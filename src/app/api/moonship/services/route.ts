import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getMsAuth, SERVICE_TEMPLATES } from "@/lib/moonship";

const createServiceSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(1).max(50),
  type: z.enum(SERVICE_TEMPLATES.map((t) => t.type)),
});

export async function POST(request: NextRequest) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "無效的請求" }, { status: 400 });
  }

  const result = createServiceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "請選擇模板並輸入服務名稱" }, { status: 400 });
  }

  const { projectId, name, type } = result.data;
  const project = await prisma.msProject.findUnique({ where: { id: projectId } });
  if (!project || project.ownerId !== auth.userId) {
    return NextResponse.json({ error: "找不到專案" }, { status: 404 });
  }

  const template = SERVICE_TEMPLATES.find((t) => t.type === type)!;
  const service = await prisma.msService.create({
    data: { projectId, name, type, costPerHour: template.costPerHour },
  });
  return NextResponse.json({ service }, { status: 201 });
}
