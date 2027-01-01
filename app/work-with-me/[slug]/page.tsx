import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { site } from "@/site.config";
import { getAllInsights } from "@/lib/insights";
import { absoluteUrl, servicePath } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink } from "@/components/ButtonLink";
import { CtaBand } from "@/components/CtaBand";
import { FaqList } from "@/components/FaqList";
import { InsightCard } from "@/components/InsightCard";
import { JsonLd } from "@/components/JsonLd";
import { SectionLabel } from "@/components/SectionLabel";
import { Block, List } from "@/components/ServiceBlocks";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return site.services.map((s) => ({ slug: s.slug }));
}

const findService = async (params: Params["params"]) => {
  const { slug } = await params;
  return site.services.find((s) => s.slug === slug);
};

export async function generateMetadata({ params }: Params) {
  const service = await findService(params);
  if (!service) return {};
  return pageMetadata({
    title: service.metaTitle,
    description: service.metaDescription,
    path: servicePath(service.slug),
  });
}

export default async function ServicePage({ params }: Params) {
  const service = await findService(params);
  if (!service) notFound();

  const url = absoluteUrl(servicePath(service.slug));
  const related = getAllInsights()
    .filter((i) => i.service === service.slug)
    .slice(0, 3);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: service.name,
      description: service.summary,
      url,
      provider: { "@id": `${absoluteUrl("/").replace(/\/$/, "")}/#business` },
      areaServed: { "@type": "City", name: site.business.areaServed },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Work With Me", item: absoluteUrl("/work-with-me") },
        { "@type": "ListItem", position: 3, name: service.name, item: url },
      ],
    },
  ];

  return (
    <>
      <section className="wrap pb-16 pt-10 md:pb-20 md:pt-14">
        <nav aria-label="Breadcrumb">
          <ol className="kicker flex flex-wrap items-center gap-2 text-muted">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <ChevronRight aria-hidden className="size-3" />
            <li>
              <Link href="/work-with-me" className="hover:text-ink">
                Work With Me
              </Link>
            </li>
          </ol>
        </nav>
        <h1 className="display-xl mt-8">{service.name}</h1>
        <p className="display-md mt-6 max-w-[28ch] text-ink/80">{service.headline}</p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80 md:text-xl">{service.summary}</p>
        <div className="mt-9">
          <ButtonLink href="/contact?type=growth">{service.cta}</ButtonLink>
        </div>
      </section>

      <div className="border-t border-ink/10">
        <div className="wrap grid gap-14 py-20 md:grid-cols-2 md:gap-x-16 md:py-28">
          <Block title="Who it's for">
            <List items={service.forWho} />
          </Block>
          <Block title="Problems it solves">
            <List items={service.problems} />
          </Block>
          <Block title="How it works">
            <p className="text-lg leading-relaxed text-ink/80">{service.approach}</p>
            <p className="mt-4 text-lg leading-relaxed text-ink/80">{service.timing}</p>
          </Block>
          <Block title="What you get">
            <List items={service.gets} />
          </Block>
          <Block title="What it doesn't include">
            <List items={service.notIncluded} negative />
          </Block>
        </div>
      </div>

      <section className="border-t border-ink/10" aria-labelledby="faq-title">
        <div className="wrap grid gap-12 py-20 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel>Questions</SectionLabel>
            <h2 id="faq-title" className="display-lg mt-6">
              Before you enquire
            </h2>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <FaqList faqs={service.faqs} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-ink/10 bg-white/60" aria-labelledby="related-title">
          <div className="wrap py-20 md:py-24">
            <h2 id="related-title" className="display-md">
              Related reading
            </h2>
            <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-8">
              {related.map((i) => (
                <InsightCard key={i.slug} insight={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <nav className="border-t border-ink/10" aria-label="Other services">
        <div className="wrap py-16">
          <p className="kicker text-muted">Other ways to work together</p>
          <ul className="mt-6 border-t border-ink/15">
            {site.services
              .filter((s) => s.slug !== service.slug)
              .map((s) => (
                <li key={s.slug}>
                  <Link
                    href={servicePath(s.slug)}
                    className="group flex items-center justify-between gap-4 border-b border-ink/15 py-5 text-xl font-medium hover:text-accent-deep"
                  >
                    {s.name}
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>

      <CtaBand
        primary={{ label: service.cta, href: "/contact?type=growth" }}
        secondary={{ label: "Compare services", href: "/work-with-me" }}
      />
      <JsonLd data={schema} />
    </>
  );
}
