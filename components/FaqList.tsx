import { JsonLd } from "./JsonLd";

type Faq = { q: string; a: string };

/** Questions with matching FAQ structured data, so the two can't drift apart. */
export function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      {faqs.map((f) => (
        <details key={f.q} className="group border-t border-ink/15 py-6 last:border-b">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="relative size-4 shrink-0">
              <span className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-ink" />
              <span className="absolute left-1/2 top-0 h-4 w-[1.5px] -translate-x-1/2 bg-ink transition-transform group-open:rotate-90 group-open:opacity-0" />
            </span>
          </summary>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/75">{f.a}</p>
        </details>
      ))}
      <JsonLd data={schema} />
    </>
  );
}
