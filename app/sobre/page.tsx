import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";
import { copy } from "@/lib/copy";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: copy.about.title,
  description: copy.about.description,
  alternates: { canonical: "/sobre" },
};

export default function AboutPage() {
  return (
    <TextPage title={copy.about.title} lead={copy.about.lead} sections={copy.about.sections}>
      <section className="grid gap-2 border-b border-dotted border-black py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
        <h2 className="text-base font-bold uppercase leading-tight tracking-tight">{copy.about.where}</h2>
        <div className="flex flex-col gap-1 text-lg leading-snug">
          <p>{copy.footer.location}</p>
          {SITE_CONFIG.contactEmail && (
            <p>
              <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="underline underline-offset-4">
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          )}
        </div>
      </section>
    </TextPage>
  );
}
