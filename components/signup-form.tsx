"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { copy } from "@/lib/copy";
import { UF_NAMES } from "@/lib/ufs";

const STATES = Object.entries(UF_NAMES).sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
const field = "w-full border border-black bg-white px-3 py-3 text-base text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-green";

export function SignupForm({ enabled, defaultUf }: { enabled: boolean; defaultUf?: string | null }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: f.get("email"),
          uf: f.get("uf"),
          consent: f.get("consent") === "on",
          website: f.get("website"),
        }),
      });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return <p className="border border-black bg-sage p-4 text-lg" role="status">{copy.signup.success}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" aria-describedby={enabled ? undefined : "inscricoes-fechadas"}>
      <fieldset disabled={!enabled || status === "sending"} className="flex min-w-0 flex-col gap-4 disabled:opacity-60">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] uppercase tracking-wider text-black/60">{copy.signup.email}</span>
          <input type="email" name="email" required autoComplete="email" placeholder={copy.signup.emailPlaceholder} className={field} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] uppercase tracking-wider text-black/60">{copy.signup.state}</span>
          <select name="uf" required defaultValue={defaultUf ?? ""} className={field}>
            <option value="" disabled>{copy.signup.statePlaceholder}</option>
            {STATES.map(([uf, name]) => (
              <option key={uf} value={uf}>{name}</option>
            ))}
          </select>
        </label>
        {/* Armadilha para robôs: invisível para pessoas. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <label className="flex items-start gap-3 text-base leading-snug">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-[var(--green)]" />
          <span>{copy.signup.consent}</span>
        </label>
        <button type="submit" className="self-start bg-black px-6 py-3 text-lg text-white hover:bg-green">
          {status === "sending" ? copy.signup.sending : copy.signup.submit}
        </button>
      </fieldset>
      {!enabled && (
        <p id="inscricoes-fechadas" className="text-sm text-black/60">{copy.signup.closed}</p>
      )}
      {status === "error" && <p role="alert" className="text-sm">{copy.signup.error}</p>}
      <p className="text-sm text-black/60">
        {copy.signup.privacyNote}{" "}
        <Link href="/privacidade" className="underline underline-offset-4">{copy.signup.privacyLink}</Link>.
      </p>
    </form>
  );
}
