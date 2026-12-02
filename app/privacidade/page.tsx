import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";
import { copy } from "@/lib/copy";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: copy.privacy.title,
  description: copy.privacy.description,
  alternates: { canonical: "/privacidade" },
};

export default function PrivacyPage() {
  return (
    <TextPage title={copy.privacy.title} note={copy.privacy.updated} sections={copy.privacy.sections}>
      {SITE_CONFIG.contactEmail && (
        <p className="py-5 text-lg">
          <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="underline underline-offset-4">
            {SITE_CONFIG.contactEmail}
          </a>
        </p>
      )}
    </TextPage>
  );
}
