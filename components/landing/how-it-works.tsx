import { Download, Settings2, Upload } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Upload Images",
    description:
      "Drag and drop your JPG, PNG, GIF or HEIC files — one or hundreds at a time.",
  },
  {
    icon: Settings2,
    title: "Choose Settings",
    description:
      "Pick WebP or AVIF, set quality, resize, and choose lossy or lossless.",
  },
  {
    icon: Download,
    title: "Download Optimized Files",
    description:
      "Grab each image individually or download everything as a single ZIP.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-border bg-muted/30"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
          <p className="mt-3 text-muted-foreground">
            Three simple steps. No account, no software to install.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, description }, i) => (
            <div key={title} className="relative text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                <Icon className="h-7 w-7" />
              </div>
              <div className="mt-2 text-sm font-semibold text-primary">
                Step {i + 1}
              </div>
              <h3 className="mt-1 text-lg font-semibold">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
