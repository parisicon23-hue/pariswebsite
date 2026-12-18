"use client";

import { getAdminJson } from "./api";

export type AdminUser = { id: number; email: string; full_name: string; role: string; phone?: string; is_active: boolean };

export type Session = { authenticated: boolean; csrfToken: string; user?: AdminUser };

export const adminAuthTimeout = 20_000;

export async function getSession(signal: AbortSignal): Promise<Session> {
  const session = await getAdminJson<Session>("/v1/accounts/session/", { signal, cache: "no-store" });
  if (typeof session?.authenticated !== "boolean") throw new Error("The admin service returned an invalid session response.");
  return session;
}

export async function login(email: string, password: string) {
  const signal = AbortSignal.timeout(adminAuthTimeout);
  await getAdminJson<{ csrfToken: string }>("/v1/accounts/csrf/", { signal, cache: "no-store" });
  return getAdminJson<{ user: AdminUser; csrfToken: string; message: string }>("/v1/accounts/login/", {
    signal,
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout() {
  await getAdminJson("/v1/accounts/logout/", { method: "POST", body: "{}" });
}

export const canManageProducts = (user?: AdminUser) => Boolean(user && (user.role === "super_admin" || user.role === "product_manager"));
export const canManageOrders = (user?: AdminUser) => Boolean(user && (user.role === "super_admin" || user.role === "sales"));
export const canManageContent = (user?: AdminUser) => Boolean(user && (user.role === "super_admin" || user.role === "content"));
export const isSuperAdmin = (user?: AdminUser) => user?.role === "super_admin";

export const roleLabels: Record<string, string> = {
  super_admin: "Super Administrator",
  product_manager: "Product Manager",
  sales: "Sales Representative",
  content: "Content Manager",
};
