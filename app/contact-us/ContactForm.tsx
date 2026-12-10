"use client";
import { useActionState, useState } from "react";
import { sendContact, type ContactState } from "./actions";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { ok: false, message: "" });
  const [started] = useState(() => Date.now());
  const field = "mt-1 block w-full rounded-lg border px-3 py-2.5 text-base focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30";
  const err = (k: keyof NonNullable<ContactState["errors"]>) => state.errors?.[k];
  if (state.ok) return <div role="status" className="card border-l-4 border-l-emerald-500 p-6 font-semibold">{state.message}</div>;
  return (
    <form action={action} className="card space-y-5 p-6" noValidate>
      <input type="hidden" name="started" value={started} />
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {(["name", "email", "subject"] as const).map((k) => (
        <div key={k}>
          <label htmlFor={k} className="text-sm font-semibold capitalize">{k}</label>
          <input id={k} name={k} type={k === "email" ? "email" : "text"} required autoComplete={k === "name" ? "name" : k === "email" ? "email" : "off"}
            aria-invalid={!!err(k)} aria-describedby={err(k) ? `${k}-err` : undefined} className={`${field} ${err(k) ? "border-rose-500" : "border-slate-300"}`} />
          {err(k) && <p id={`${k}-err`} className="mt-1 text-sm text-rose-700">{err(k)}</p>}
        </div>
      ))}
      <div>
        <label htmlFor="message" className="text-sm font-semibold">Message</label>
        <textarea id="message" name="message" rows={6} required aria-invalid={!!err("message")} aria-describedby={err("message") ? "message-err" : undefined} className={`${field} ${err("message") ? "border-rose-500" : "border-slate-300"}`} />
        {err("message") && <p id="message-err" className="mt-1 text-sm text-rose-700">{err("message")}</p>}
      </div>
      {state.message && !state.ok && <p role="alert" className="text-sm font-semibold text-rose-700">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full justify-center sm:w-auto">{pending ? "Sending…" : "Send message"}</button>
      <p className="text-[13px] text-slate-600">We use your details only to reply to you. See our <a className="link" href="/privacy-policy/">privacy policy</a>.</p>
    </form>
  );
}
