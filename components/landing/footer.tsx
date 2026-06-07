import Link from "next/link";
import { ImageDown } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground">
            <ImageDown className="h-4 w-4" />
          </span>
          <span>
            {siteConfig.name} · Free WebP &amp; AVIF converter
          </span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#converter" className="hover:text-foreground">
            Converter
          </a>
          <a href="#faq" className="hover:text-foreground">
            FAQ
          </a>
          <Link href="/sitemap.xml" className="hover:text-foreground">
            Sitemap
          </Link>
        </nav>
      </div>
    </footer>
  );
}
