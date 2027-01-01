import { site } from "@/site.config";
import { DevNote } from "./DevNote";
import { Portrait } from "./Portrait";
import { SectionLabel } from "./SectionLabel";

/** Real photo and client testimonials. Renders nothing publicly until site.config.ts → trust is filled. */
export function TrustSection() {
  const { photo, testimonials } = site.trust;
  const hasPhoto = photo.src.trim() !== "";
  if (!hasPhoto && testimonials.length === 0) {
    return (
      <div className="wrap">
        <DevNote className="my-8">
          Photo and testimonials section is hidden. Add real content in site.config.ts → trust to show it.
        </DevNote>
      </div>
    );
  }
  return (
    <section aria-labelledby="trust-title">
      <div className="wrap grid gap-12 py-24 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel>{testimonials.length ? "In their words" : "Who you'll work with"}</SectionLabel>
          <h2 id="trust-title" className="display-lg mt-6">
            {testimonials.length ? "What clients say." : site.name}
          </h2>
          {hasPhoto && <Portrait photo={photo} slot="trust section portrait" className="mt-10 max-w-sm" />}
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          {testimonials.length ? (
            testimonials.map((t) => (
              <figure key={t.quote} className="border-t border-ink/15 py-8">
                <blockquote className="text-xl leading-snug text-ink/85">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-muted">
                  {[t.name, t.role, t.business].filter(Boolean).join(", ")}
                </figcaption>
              </figure>
            ))
          ) : (
            <p className="text-xl leading-snug text-ink/85">{site.positioning}</p>
          )}
        </div>
      </div>
    </section>
  );
}
