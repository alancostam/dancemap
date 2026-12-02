import Link from "next/link";
import { copy } from "@/lib/copy";
import { PixelField } from "./brand-graphics";

/** Chamada compacta para a página de cadastro. */
export function SignupCta() {
  return (
    <aside className="flex flex-col gap-4 bg-green p-5 text-white md:flex-row md:items-center md:justify-between md:p-6">
      <div className="flex items-center gap-4">
        <PixelField cols={4} rows={4} density={0.55} tones={["sage", "white"]} seed={9} className="h-10 w-10 shrink-0" />
        <p className="text-xl font-bold uppercase leading-[0.95] tracking-tight md:text-2xl">{copy.signup.cta}</p>
      </div>
      <Link href="/participe" className="self-start bg-white px-5 py-2.5 text-base text-black hover:bg-sage md:self-auto">
        {copy.signup.ctaButton} →
      </Link>
    </aside>
  );
}
