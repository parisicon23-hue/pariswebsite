"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Logo } from "@/components/site/logo";
import { login } from "@/lib/admin";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      const next = new URLSearchParams(window.location.search).get("next") || "/admin";
      router.replace(next === "/admin" || next.startsWith("/admin/") ? next : "/admin");
    } catch (err) {
      setError(err instanceof DOMException && err.name === "TimeoutError"
        ? "The admin service took too long to respond. Please try again."
        : (err as Error).message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.18),transparent_45%)]" />
        <div className="relative"><Logo light /></div>
        <div className="relative max-w-lg">
          <p className="eyebrow text-gold">Administrative access</p>
          <h1 className="mt-4 font-display text-5xl leading-tight">Manage your catalogue, enquiries and content in one place.</h1>
          <p className="mt-6 text-ivory/65">Secure, role-based access for your team. Every important action is recorded in the activity log.</p>
        </div>
        <p className="relative text-xs text-ivory/40">Developed by RichdadX Tech Services</p>
      </div>
      <div className="flex items-center justify-center bg-ivory/40 px-6 py-16">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <div className="mb-8 flex h-12 w-12 items-center justify-center border border-gold/50 text-gold-dark"><LockKeyhole className="h-5 w-5" /></div>
          <h2 className="font-display text-3xl text-navy">Sign in to your dashboard</h2>
          <p className="mt-2 text-sm text-navy/55">Use your administrator account to continue.</p>
          {error && <p className="mt-5 flex gap-2 rounded-sm bg-red-50 p-3 text-xs text-red-800" role="alert"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@company.com" /></div>
            <div><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" /></div>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in…" : "Sign In"}</Button>
          </form>
          <Link href="/" className="mt-8 inline-flex items-center gap-2 text-sm text-navy/60 hover:text-gold-dark"><ArrowLeft className="h-4 w-4" />Back to website</Link>
        </div>
      </div>
    </div>
  );
}
