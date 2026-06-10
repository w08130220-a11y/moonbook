import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, comparePassword } from "@/lib/auth";
import { setMsAuthCookie, clearMsAuthCookie, getMsAuth } from "@/lib/moonship";

const authSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("register"),
    email: z.email(),
    password: z.string().min(8),
    name: z.string().min(1).max(50),
  }),
  z.object({
    action: z.literal("login"),
    email: z.email(),
    password: z.string().min(1),
  }),
]);

export async function GET() {
  const auth = await getMsAuth();
  if (!auth) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }
  const user = await prisma.msUser.findUnique({
    where: { id: auth.userId },
    select: { id: true, email: true, name: true, plan: true },
  });
  if (!user) {
    return NextResponse.json({ error: "未登入" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function POST(request: NextRequest) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "無效的請求" }, { status: 400 });
  }

  const result = authSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: "請輸入有效的 Email 與密碼(至少 8 碼)" },
      { status: 400 }
    );
  }

  if (result.data.action === "register") {
    const { email, password, name } = result.data;
    const existing = await prisma.msUser.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "此 Email 已註冊" }, { status: 409 });
    }
    const user = await prisma.msUser.create({
      data: { email, name, passwordHash: await hashPassword(password) },
    });
    await setMsAuthCookie({ userId: user.id, username: user.email });
    return NextResponse.json({ success: true });
  }

  const { email, password } = result.data;
  const user = await prisma.msUser.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "Email 或密碼錯誤" }, { status: 401 });
  }
  await setMsAuthCookie({ userId: user.id, username: user.email });
  return NextResponse.json({ success: true });
}

export async function DELETE() {
  await clearMsAuthCookie();
  return NextResponse.json({ success: true });
}
