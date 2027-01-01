import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { site } from "@/site.config";
import { servicePath } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink } from "@/components/ButtonLink";
import { CtaBand } from "@/components/CtaBand";
import { DevNote } from "@/components/DevNote";
import { FaqList } from "@/components/FaqList";
import { PageIntro } from "@/components/PageIntro";
import { SectionLabel } from "@/components/SectionLabel";
import desk from "@/public/images/stock/desk-golden-hour.jpg";

export const metadata = pageMetadata({
  title: "Business Growth Consulting Services",
  description:
    "Compare three ways to work with Kiishann Mullani: a Growth Strategy Sprint, ongoing Growth Advisory, or Marketing & Brand Strategy for your business.",
  path: "/work-with-me",
});

const goodFit = [
  "You own or run the business, or can make decisions about its direction",
  "You're willing to look honestly at what isn't working",
  "You want a plan you can act on, not a report that sits in a folder",
  "You value clear thinking as much as new ideas",
];

const notFit = [
  "You're looking for guaranteed results or a quick hack",
  "You only need someone to run ads or post content without a strategy",
  "You need regulated advice — legal, tax, accounting or investment",
  "The decision-maker won't be part of the conversation",
];

const faqs = [
  {
    q: "Do you guarantee results?",
    a: "No — and you should be wary of anyone who does. Growth depends on many things outside any adviser's control. What I commit to is rigorous thinking, honest recommendations and a plan that's realistic for your business.",
  },
  {
    q: "What does an engagement cost?",
    a: "It depends on scope. After an initial conversation you receive a written proposal with timing and fee before any work begins, so there are no surprises.",
  },
  {
    q: "Do you implement as well as advise?",
    a: "Strategy and advisory are the core. Where implementation support makes sense, its scope is agreed separately for each project.",
  },
  {
    q: "How do you use AI in your work?",
    a: "As a practical tool — for research, analysis, drafting and workflow design — and always with human judgement on top. If AI can genuinely save your team time, we'll look at where and how.",
  },
  {
    q: "Where do engagements run?",
    a: "Strategy and advisory engagements are delivered through KM Growth Consulting. Start with an enquiry here and we'll take it from there.",
  },
];

export default function WorkWithMePage() {
  return (
    <>
      <PageIntro
        label="Work with me"
        title="Clear thinking for businesses that are ready to grow on purpose."
        intro={
          <p>
            I work with founders and business owners who need an outside strategic view: someone to diagnose what&apos;s
            really holding growth back, help choose what to do next and keep the plan honest. Every engagement starts
            with a conversation, not a package.
          </p>
        }
        aside={
          <nav aria-label="Ways to work together" className="border-t border-ink/15 lg:mt-3">
            {site.services.map((s) => (
              <Link
                key={s.slug}
                href={servicePath(s.slug)}
                className="group flex items-center justify-between gap-4 border-b border-ink/15 py-4"
              >
                <span className="flex items-baseline gap-4">
                  <span className="kicker text-accent-deep">{s.number}</span>
                  <span className="text-lg font-medium group-hover:text-accent-deep">{s.name}</span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 text-ink/40 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-deep"
                />
              </Link>
            ))}
          </nav>
        }
      />

      <div className="wrap">
        <Image
          src={desk}
          alt="Coffee cup, notebook and pencil on a table, crossed by a band of late-afternoon light"
          sizes="(min-width: 1440px) 1344px, 100vw"
          placeholder="blur"
          priority
          className="aspect-[16/9] w-full object-cover md:aspect-[21/8]"
        />
      </div>

      {/* Services */}
      <section aria-labelledby="services-title">
        <div className="wrap py-24 md:py-28">
          <h2 id="services-title" className="display-lg max-w-[18ch]">
            Three ways to work together.
          </h2>
          <div className="mt-14 grid gap-px bg-ink/15 md:grid-cols-3">
            {site.services.map((s) => (
              <article
                key={s.slug}
                id={s.slug}
                className="group relative flex scroll-mt-28 flex-col bg-paper pb-10 pt-8 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <span className="kicker text-accent-deep">{s.number}</span>
                <h3 className="mt-6 text-[1.75rem] font-semibold leading-tight">{s.name}</h3>
                <p className="mt-4 flex-1 text-ink/75">{s.summary}</p>
                <Link
                  href={servicePath(s.slug)}
                  className="mt-6 inline-flex items-center gap-2 font-medium after:absolute after:inset-0 group-hover:text-accent-deep"
                >
                  See how it works<span className="sr-only">: {s.name}</span>
                  <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Secondary pathway for individuals (only when approved) */}
      {site.claritySession.enabled ? (
        <section className="border-t border-ink/10" aria-labelledby="clarity-title">
          <div className="wrap grid gap-10 py-20 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionLabel>For individuals</SectionLabel>
              <h2 id="clarity-title" className="display-md mt-6">
                {site.claritySession.name}
              </h2>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className="text-lg leading-relaxed text-ink/80">{site.claritySession.summary}</p>
              <p className="mt-4 border-l-2 border-accent pl-4 text-ink/80">{site.claritySession.disclaimer}</p>
              <div className="mt-8">
                <ButtonLink href="/contact?type=general" variant="secondary">
                  Ask about a session
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="wrap">
          <DevNote>
            The optional “Clarity &amp; Direction Session” for individuals is switched off. Enable it in site.config.ts
            → claritySession once scope and wording are approved.
          </DevNote>
        </div>
      )}

      {/* Fit */}
      <section className="on-dark bg-ink text-paper" aria-labelledby="fit-title">
        <div className="wrap py-24 md:py-32">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <SectionLabel tone="dark" index="02">
                Fit
              </SectionLabel>
            </div>
            <h2 id="fit-title" className="display-lg max-w-[18ch] lg:col-span-9" data-reveal>
              Honest about who this is for.
            </h2>
          </div>
          <div className="mt-14 grid gap-px bg-paper/15 md:grid-cols-2">
            <div className="bg-ink py-8 md:pr-10">
              <h3 className="kicker text-accent">A good fit if</h3>
              <ul className="mt-6 space-y-4">
                {goodFit.map((g) => (
                  <li key={g} className="flex gap-3 text-lg leading-snug text-paper/85">
                    <Check aria-hidden className="mt-1 size-5 shrink-0 text-accent" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-ink py-8 md:pl-10">
              <h3 className="kicker text-mist">Probably not a fit if</h3>
              <ul className="mt-6 space-y-4">
                {notFit.map((g) => (
                  <li key={g} className="flex gap-3 text-lg leading-snug text-paper/70">
                    <Minus aria-hidden className="mt-1 size-5 shrink-0 text-mist" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How it starts */}
      <section aria-labelledby="process-title">
        <div className="wrap py-24 md:py-32">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <SectionLabel index="03">How it starts</SectionLabel>
            </div>
            <h2 id="process-title" className="display-lg max-w-[18ch] lg:col-span-9" data-reveal>
              Three steps before any work begins.
            </h2>
          </div>
          <ol className="mt-14 grid gap-10 md:mt-20 md:grid-cols-3 md:gap-8">
            {site.engagementSteps.map((step, i) => (
              <li
                key={step.title}
                className="border-t-2 border-ink pt-6"
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}
              >
                <span className="display-lg text-accent">{i + 1}</span>
                <h3 className="mt-4 text-2xl font-semibold">{step.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-ink/75">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-ink/10" aria-labelledby="faq-title">
        <div className="wrap grid gap-12 py-24 md:py-32 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel index="04">Questions</SectionLabel>
            <h2 id="faq-title" className="display-lg mt-6">
              Common questions
            </h2>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <FaqList faqs={faqs} />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
