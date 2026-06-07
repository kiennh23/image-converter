import { faqs } from "@/lib/faq";
import { siteConfig } from "@/lib/site";

/**
 * JSON-LD structured data for rich results: a WebApplication entity plus an
 * FAQPage built from the on-page FAQ content.
 */
export function StructuredData() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: siteConfig.title,
      description: siteConfig.description,
      url: siteConfig.url,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
