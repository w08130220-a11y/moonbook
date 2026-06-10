import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signJWT, verifyJWT } from "@/lib/auth";
import type { MsProject, MsService } from "@/generated/prisma/client";

const COOKIE_NAME = "ms_token";

export async function setMsAuthCookie(payload: { userId: string; username: string }) {
  const token = await signJWT(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearMsAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getMsAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyJWT(token);
}

export { SERVICE_TEMPLATES, type ServiceTemplateType } from "@/lib/moonship-templates";

const MS_PER_HOUR = 3600_000;

/** 單一服務目前花費:已結算的 accruedCost + 本次運行中的時段 */
export function serviceSpend(svc: MsService, now = new Date()): number {
  let spend = svc.accruedCost;
  if (svc.status === "running" && svc.startedAt) {
    spend += ((now.getTime() - svc.startedAt.getTime()) / MS_PER_HOUR) * svc.costPerHour;
  }
  return spend;
}

export function projectSpend(services: MsService[], now = new Date()): number {
  return services.reduce((sum, svc) => sum + serviceSpend(svc, now), 0);
}

/**
 * 預算上限的核心承諾:花費觸頂時自動停止所有服務,絕不超收。
 * 真實產品會用排程器持續監控;原型在每次讀取專案時執行。
 */
export async function enforceBudgetCap(
  project: MsProject & { services: MsService[] }
): Promise<{ services: MsService[]; capped: boolean }> {
  const now = new Date();
  if (projectSpend(project.services, now) < project.budgetCap) {
    return { services: project.services, capped: false };
  }
  const stopped = await Promise.all(
    project.services.map((svc) =>
      svc.status === "running"
        ? prisma.msService.update({
            where: { id: svc.id },
            data: {
              status: "stopped",
              accruedCost: serviceSpend(svc, now),
              startedAt: null,
            },
          })
        : svc
    )
  );
  return { services: stopped, capped: true };
}
