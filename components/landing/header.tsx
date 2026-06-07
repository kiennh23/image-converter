import Link from "next/link";
import { ImageDown } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ImageDown className="h-5 w-5" />
          </span>
          <span className="text-lg">{siteConfig.name}</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-4">
          <a
            href="#how-it-works"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            How it works
          </a>
          <a
            href="#faq"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            FAQ
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
