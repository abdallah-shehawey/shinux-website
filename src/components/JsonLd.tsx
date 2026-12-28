import { serializeJsonLd } from "@/lib/json-ld";

/** A page's schema.org description — see src/lib/structured-data.ts. */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
