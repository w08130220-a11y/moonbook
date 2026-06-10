import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMsAuth, serviceSpend, SERVICE_TEMPLATES } from "@/lib/moonship";

const BUILD_SECONDS = 8;

function buildLog(serviceName: string, type: string) {
  const t = (s: number) => new Date(Date.now() + s * 1000).toISOString().slice(11, 19);
  const framework = SERVICE_TEMPLATES.find((tpl) => tpl.type === type)?.name ?? type;
  return [
    `${t(0)} [info] Pulling source for ${serviceName}`,
    `${t(1)} [info] Detected stack: ${framework} — zero-config build`,
    `${t(BUILD_SECONDS - 2)} [info] Build completed (cache hit: 81%)`,
    `${t(BUILD_SECONDS - 1)} [info] Rolling deploy: 0 downtime, previous version kept for rollback`,
    `${t(BUILD_SECONDS)} [success] ✓ Deployed to https://${serviceName}.moonship.app`,
  ].join("\n");
}

async function findOwnedService(id: string, userId: string) {
  const service = await prisma.msService.findUnique({
    where: { id },
    include: { project: true },
  });
  if (!service || service.project.ownerId !== userId) return null;
  return service;
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const { id } = await params;
  const service = await findOwnedService(id, auth.userId);
  if (!service) return NextResponse.json({ error: "找不到服務" }, { status: 404 });

  const now = new Date();
  const [deployment] = await prisma.$transaction([
    prisma.msDeployment.create({
      data: { serviceId: id, log: buildLog(service.name, service.type) },
    }),
    prisma.msService.update({
      where: { id },
      data: {
        status: "building",
        accruedCost: serviceSpend(service, now),
        startedAt: null,
      },
    }),
  ]);
  return NextResponse.json({ deployment }, { status: 201 });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getMsAuth();
  if (!auth) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const { id } = await params;
  const service = await findOwnedService(id, auth.userId);
  if (!service) return NextResponse.json({ error: "找不到服務" }, { status: 404 });

  // 原型用輪詢結算建置狀態;真實產品由建置管線回報事件
  const pending = await prisma.msDeployment.findMany({
    where: { serviceId: id, status: "building" },
  });
  const now = new Date();
  for (const dep of pending) {
    if (now.getTime() - dep.createdAt.getTime() >= BUILD_SECONDS * 1000) {
      await prisma.$transaction([
        prisma.msDeployment.update({ where: { id: dep.id }, data: { status: "success" } }),
        prisma.msService.update({
          where: { id },
          data: { status: "running", startedAt: now },
        }),
      ]);
    }
  }

  const deployments = await prisma.msDeployment.findMany({
    where: { serviceId: id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  return NextResponse.json({ deployments });
}
