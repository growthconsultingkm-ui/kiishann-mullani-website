import { getAllInsights } from "@/lib/insights";
import { pageMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/CtaBand";
import { DevNote } from "@/components/DevNote";
import { InsightsLibrary } from "@/components/InsightsLibrary";
import { PageIntro } from "@/components/PageIntro";

export const metadata = pageMetadata({
  title: "Marketing and Business Growth Insights",
  description:
    "Practical articles by Kiishann Mullani on marketing, AI for small businesses, business growth, consumer psychology and getting the right work done.",
  path: "/insights",
  // An empty library has nothing for search engines to index yet.
  noindex: !getAllInsights().some((i) => i.status === "published"),
});

export default function InsightsPage() {
  const insights = getAllInsights();
  const drafts = insights.filter((i) => i.status === "draft").length;

  return (
    <>
      <PageIntro
        index="01"
        label="Insights"
        title="Practical thinking on marketing, AI, growth and execution."
        intro={
          <p>
            Articles, frameworks and videos for owners, marketers and anyone who wants to make better decisions. Filter
            by topic or search for something specific.
          </p>
        }
      />
      <section className="wrap pb-24 md:pb-32" aria-label="Insights library">
        {drafts > 0 && (
          <DevNote className="mb-6">
            {drafts} of {insights.length} pieces are drafts. Drafts appear only here in development, never on the live
            site. To publish one, set its status to published and its date to the publish date.
          </DevNote>
        )}
        <InsightsLibrary insights={insights} />
      </section>
      <CtaBand
        title="Reading about a problem you're living with?"
        text="Articles can only go so far. If you'd like to think through your own situation, start a conversation."
      />
    </>
  );
}
