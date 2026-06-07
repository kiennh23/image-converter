import { Gauge, Layers, Search, Shrink } from "lucide-react";

const benefits = [
  {
    icon: Gauge,
    title: "Faster Website",
    description:
      "Lighter images load instantly, improving Core Web Vitals and bounce rates.",
  },
  {
    icon: Shrink,
    title: "Smaller File Sizes",
    description:
      "WebP and AVIF cut file size by up to 90% versus JPEG and PNG.",
  },
  {
    icon: Search,
    title: "Better SEO",
    description:
      "Google rewards fast pages. Optimized images lift your search rankings.",
  },
  {
    icon: Layers,
    title: "Batch Processing",
    description:
      "Convert hundreds of images at once and download them all in one ZIP.",
  },
];

export function Benefits() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight">
          Why optimize your images?
        </h2>
        <p className="mt-3 text-muted-foreground">
          Modern formats deliver dramatically smaller files without visible
          quality loss.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
