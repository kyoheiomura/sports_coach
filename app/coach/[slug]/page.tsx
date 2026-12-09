import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { CoachGrid } from "@/components/CoachCard";
import { SITE } from "@/data/site";
import { findSport } from "@/data/vocab";
import { venuesOf, getAllCoaches, getCoach } from "@/lib/content";
import { chaptersOf, renderInterview } from "@/lib/mdx";
import { pageMeta } from "@/lib/meta";
import { areaOf, sportsLabel, toSummary } from "@/lib/view";

/*
 * コーチの取材記事。上から、
 *   題（headline。無ければ catchphrase）・場所と名前 → 写真（あれば）→ 目次 → 本文
 * の順。記事だけを載せる（比較項目のまとめと、場所・料金の案内は置かない）。
 * 導入文（lead）はページには出さず、検索結果の説明文に使う（本文の「はじめに」と重なるため）。
 */
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCoaches().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const s = getCoach((await params).slug);
  if (!s) return {};
  const area = areaOf(venuesOf(s)[0]);
  return pageMeta({
    title: `${s.name}さんの取材記事（${sportsLabel(s.sports)}／${area.label}）`,
    description: s.lead ?? `${area.fullLabel}の${sportsLabel(s.sports)}、${s.name}さんの取材記事。${s.compare.belief}`,
    path: `/coach/${s.slug}/`,
    ogType: "article",
  });
}

export default async function CoachPage({ params }: Props) {
  const s = getCoach((await params).slug);
  if (!s) notFound();

  const venues = venuesOf(s);
  const main = areaOf(venues[0]);
  const data = toSummary(s);
  const chapters = chaptersOf(s.body);
  const interview = await renderInterview(s.body);
  const sport = findSport(s.sports[0]);
  const station = venues[0].stations[0];

  // 「おすすめ」ではなく、同じ地域で話を聞いたコーチを新着順に
  const others = getAllCoaches().filter((o) => o.slug !== s.slug);
  const sameCity = others.filter((o) => toSummary(o).citySlugs.some((c) => data.citySlugs.includes(c)));
  const related = (sameCity.length ? sameCity : others.filter((o) => toSummary(o).prefSlug === main.pref.slug))
    .slice(0, 3)
    .map(toSummary);

  return (
    <>
      <Breadcrumbs
        items={[
          ...(sport ? [{ href: `/sport/${sport.slug}/`, label: sport.label }] : []),
          { href: `/coach/${s.slug}/`, label: `${s.name}さん` },
        ]}
      />

      <article className="container-page pt-12 md:pt-20">
        <div className="mx-auto max-w-[55rem]">
          <header>
            <p className="flex flex-wrap items-center gap-3" data-reveal="quick">
              <span className="eyebrow">Interview</span>
              <span className="iv-chip">{data.sportsLabel}</span>
              {/* 有料掲載は必ず明示する。表示順には影響しない */}
              {s.listing === "paid" && <span className="badge">掲載プラン利用</span>}
            </p>
            <h1 className="iv-headline mt-5 md:mt-6" data-reveal="quick">
              {s.headline ?? (
                <>
                  <span className="-ml-[0.45em]">「</span>
                  {s.catchphrase}」
                </>
              )}
            </h1>
            {s.subhead && (
              <p className="mt-5 text-[0.9375rem] leading-[1.9] text-sub" data-reveal="quick">
                ―{s.subhead}―
              </p>
            )}
            <p className="mt-6 text-[0.8125rem] text-sub" data-reveal="quick">
              {venues.map((c) => c.name).join("／")}（{main.fullLabel}
              {station && `／${station.name}駅`}） {s.name}さん
            </p>
          </header>

          {s.photo && (
            <div data-reveal="photo" className="relative mt-10 aspect-[3/2] overflow-hidden rounded-xl bg-mist md:mt-12">
              <Image src={s.photo.src} alt={s.photo.alt} fill priority sizes="(min-width: 960px) 880px, 100vw" className="object-cover" />
            </div>
          )}

          {chapters.length > 0 && (
            <nav aria-labelledby="toc" className="iv-toc mt-10 md:mt-12" data-reveal="quick">
              <p id="toc" className="eyebrow">
                Contents
              </p>
              <ol>
                {chapters.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`}>
                      <span className="iv-toc-no">{c.no}</span>
                      {c.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="interview mt-12 md:mt-16">{interview}</div>
          <div className="clear-both" />
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className="container-page pt-24 md:pt-36">
          <h2 id="related" className="heading-bar text-[1.5rem] md:text-[2rem]">
            同じエリアで話を聞いたコーチ
          </h2>
          <div className="mt-6">
            <CoachGrid people={related} />
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${s.name}さんの取材記事「${s.catchphrase}」`,
          datePublished: s.publishedAt.toISOString(),
          dateModified: (s.updatedAt ?? s.publishedAt).toISOString(),
          image: s.photo && `${SITE.url}${s.photo.src}`,
          inLanguage: "ja",
          author: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
          publisher: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
          mainEntityOfPage: `${SITE.url}/coach/${s.slug}/`,
          about: {
            "@type": "Person",
            name: s.name,
            jobTitle: sportsLabel(s.sports),
            hasCredential: s.qualifications.map((l) => ({ "@type": "EducationalOccupationalCredential", name: l })),
            worksFor: venues.map((c) => ({
              "@type": "SportsActivityLocation",
              name: c.name,
              url: `${SITE.url}/venue/${c.slug}/`,
            })),
          },
        }}
      />
    </>
  );
}
