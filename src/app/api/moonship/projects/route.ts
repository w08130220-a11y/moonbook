import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getMsAuth,
  enforceBudgetCap,
  projectSpend,
  serviceSpend,
} from "@/lib/moonship";

const createProjectSchema = z.object({
  name: z.string().min(1).max(50),
  region: z.enum(["tpe", "nrt", "sin", "sjc"]).default("tpe"),
});

export async function GET() {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const projects = await prisma.msProject.findMany({
    where: { ownerId: auth.userId },
    include: { services: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

  const now = new Date();
  const payload = [];
  for (const project of projects) {
    const { services, capped } = await enforceBudgetCap(project);
    payload.push({
      id: project.id,
      name: project.name,
      region: project.region,
      budgetCap: project.budgetCap,
      capped,
      spend: projectSpend(services, now),
      services: services.map((svc) => ({
        id: svc.id,
        name: svc.name,
        type: svc.type,
        status: svc.status,
        costPerHour: svc.costPerHour,
        spend: serviceSpend(svc, now),
      })),
    });
  }
  return NextResponse.json({ projects: payload });
}

export async function POST(request: NextRequest) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "無效的請求" }, { status: 400 });
  }

  const result = createProjectSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "請輸入專案名稱" }, { status: 400 });
  }

  const project = await prisma.msProject.create({
    data: { ...result.data, ownerId: auth.userId },
  });
  return NextResponse.json({ project }, { status: 201 });
}
