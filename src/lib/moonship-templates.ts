// 公開的計費係數(與定價頁一致),用戶可自行驗算。
// 前後端共用,不可引入 server-only 模組。
export const SERVICE_TEMPLATES = [
  { type: "next", name: "Next.js", icon: "▲", costPerHour: 0.021 },
  { type: "go", name: "Go", icon: "🐹", costPerHour: 0.014 },
  { type: "node", name: "Node.js", icon: "🟢", costPerHour: 0.018 },
  { type: "python", name: "Python", icon: "🐍", costPerHour: 0.018 },
  { type: "postgres", name: "PostgreSQL 17", icon: "🐘", costPerHour: 0.018 },
  { type: "redis", name: "Redis", icon: "🟥", costPerHour: 0.006 },
] as const;

export type ServiceTemplateType = (typeof SERVICE_TEMPLATES)[number]["type"];

export const REGIONS = [
  { code: "tpe", label: "台北" },
  { code: "nrt", label: "東京" },
  { code: "sin", label: "新加坡" },
  { code: "sjc", label: "美西" },
] as const;
