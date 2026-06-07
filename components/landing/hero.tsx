import { Lock, Zap } from "lucide-react";
import { ImageConverter } from "@/components/converter/image-converter";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Decorative gradient backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-gradient-to-b from-primary/10 to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-primary" />
            Powered by Sharp · WebP &amp; AVIF
          </span>

          <h1 className="mt-6 text-balance text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Convert Images to{" "}
            <span className="bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent">
              WebP &amp; AVIF
            </span>{" "}
            in Seconds
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-muted-foreground">
            Reduce image size by up to 90% while maintaining excellent quality.
            Fast, free, and processed securely — no sign-up required.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            Files are auto-deleted after 24 hours.
          </div>
        </div>

        {/* The tool */}
        <div id="converter" className="mx-auto mt-12 max-w-5xl scroll-mt-24">
          <ImageConverter />
        </div>
      </div>
    </section>
  );
}
