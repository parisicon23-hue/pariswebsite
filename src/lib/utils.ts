import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "Contact for Price";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Contact for Price";
  return `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
}

export function normalisePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length === 13) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `234${digits.slice(1)}`;
  return digits;
}

export function whatsappLink(number: string, message: string) {
  const digits = normalisePhone(number);
  if (!digits) return "#";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function generateReference() {
  const bytes = new Uint8Array(3);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 3; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return `PBK-${Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export function truncate(text: string, length = 140) {
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}
