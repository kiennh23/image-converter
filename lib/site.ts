/** Central site configuration used for SEO, metadata and links. */
export const siteConfig = {
  name: "ImageConvert",
  title: "Free Image to WebP Converter",
  description:
    "Convert JPG, PNG, GIF and HEIC images to WebP and AVIF online for free. Reduce file size while maintaining quality.",
  tagline: "Convert Images to WebP & AVIF in Seconds",
  // Set NEXT_PUBLIC_SITE_URL in production (e.g. https://yourdomain.com).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ogImage: "/opengraph-image",
  twitter: "@imageconvert",
} as const;
