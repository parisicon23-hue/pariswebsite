"use client";

import { getAdminJson, postJson } from "./api";

export type AdminUser = { id: number; email: string; full_name: string; role: string; phone?: string; is_active: boolean };

export type Session = { authenticated: boolean; csrfToken: string; user?: AdminUser };

export async function getSession(): Promise<Session> {
  return getAdminJson<Session>("/v1/accounts/session/");
}

export async function ensureCsrf() {
  await getAdminJson<{ csrfToken: string }>("/v1/accounts/csrf/");
}

export async function login(email: string, password: string) {
  await ensureCsrf();
  return postJson<{ user: AdminUser; csrfToken: string; message: string }>("/v1/accounts/login/", { email, password });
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
