import Link from "next/link";
import { copy } from "@/lib/copy";
import { PixelField } from "@/components/brand-graphics";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 px-4 py-16 md:px-6">
      <p className="font-mono text-xs uppercase tracking-wider text-muted">404</p>
      <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">{copy.notFound.title}</h1>
      <p className="text-muted">{copy.notFound.text}</p>
      <Link href="/" className="mt-2 self-start underline underline-offset-4">
        {copy.notFound.back}
      </Link>
      <PixelField cols={40} rows={10} density={0.3} fade="right" seed={404} motion="flow" className="mt-8 h-auto w-full max-w-2xl" />
    </main>
  );
}
