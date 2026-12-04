import type { Metadata } from "next";
import { Suspense } from "react";
import { PixelField, PixelLoader, Rule } from "@/components/brand-graphics";
import { SignupForm } from "@/components/signup-form";
import { copy } from "@/lib/copy";
import { getVisitorUf } from "@/lib/geo";
import { newsletterEnabled } from "@/lib/newsletter";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: copy.signup.title,
  description: copy.signup.description,
  alternates: { canonical: "/participe" },
};

export default function SignupPage() {
  return (
    <main className="flex w-full flex-col">
      <section className="bg-green px-4 pb-8 pt-6 text-white md:px-6 md:pb-12">
        <p className="mb-4 text-2xl font-bold uppercase leading-none tracking-tight text-sage md:text-3xl">{copy.signup.title}</p>
        <h1 className="max-w-4xl text-[clamp(2rem,7vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
          {copy.signup.heading}
        </h1>
        <PixelField cols={40} rows={3} density={0.4} fade="right" tones={["sage", "white"]} seed={17} motion="flow" className="mt-6 h-auto w-full max-w-xl" />
      </section>

      <div className="grid gap-10 px-4 pb-16 pt-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col gap-4">
          <p className="text-xl leading-snug">{copy.signup.lead}</p>
          <ul className="border-t border-dotted border-black">
            {copy.signup.benefits.map((b) => (
              <li key={b} className="flex gap-3 border-b border-dotted border-black py-3 text-lg leading-snug">
                <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 bg-green" />
                {b}
              </li>
            ))}
          </ul>
          {SITE_CONFIG.whatsappChannelUrl && (
            <div className="flex flex-col gap-3 pt-2">
              <p className="text-base leading-snug text-black/70">{copy.signup.whatsappLead}</p>
              <a
                href={SITE_CONFIG.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start bg-black/10 px-5 py-3 text-base hover:bg-black hover:text-white"
              >
                {copy.signup.whatsapp} ↗
              </a>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Rule className="lg:hidden" />
          <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
            <FormWithState />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

/** Pré-seleciona o estado detectado (IP ou escolha salva). */
async function FormWithState() {
  return <SignupForm enabled={newsletterEnabled()} defaultUf={await getVisitorUf()} />;
}
