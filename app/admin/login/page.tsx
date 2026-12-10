"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function LoginPage() {
  const [err, action, pending] = useActionState(login, "");
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-16">
      <form action={action} className="card w-full max-w-sm space-y-4 p-6">
        <h1 className="text-2xl font-extrabold">Editor sign-in</h1>
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="username" className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
        <label className="block text-sm font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
        {err && <p role="alert" className="text-sm font-semibold text-rose-700">{err}</p>}
        <button className="btn-primary w-full justify-center" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
