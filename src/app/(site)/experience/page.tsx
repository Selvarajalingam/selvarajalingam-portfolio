import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/content";
import { about } from "@/lib/content/about";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { PageTop } from "@/components/layout/page-top";
import { Closing } from "@/components/layout/closing";
import { Dot } from "@/components/type/words";

export const metadata: Metadata = routeMetadata("/experience");
const day = (date: string) => <time dateTime={date}>{new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`))}</time>;

export default function Experience() {
  return <><div {...groundProps(grounds.steel)}><PageStructuredData path="/experience" />
    <PageTop title="Learning, teaching and building."><p className="lead-copy">An ongoing practice of developing software, sharing technical knowledge and contributing to products.</p></PageTop>
    <section className="sec" id="product-role"><Dot>Bringing a product perspective.</Dot>{content.experience.map((record) => <div className="role" key={record.slug}><div><h3>{record.title}</h3><p>{record.organisation}</p></div><div><p>{record.summary}</p>{record.startDate && <p>{day(record.startDate)}{record.endDate && <> to {day(record.endDate)}</>}</p>}<p><Link className="go" href="/ventures">Explore the ventures</Link></p></div></div>)}</section>
    <section className="sec tight" id="practice-journey"><Dot>A connected practice.</Dot><ol className="rows" data-stop="rail">{about.journey.map((entry) => <li key={entry.slug}><h3>{entry.title}</h3><p>{entry.body}</p></li>)}</ol></section>
    <section className="sec tight" id="contributions"><Dot>Teaching and software, side by side.</Dot><div className="role">{about.contributions.map((entry) => <div key={entry.title}><h3><strong>{entry.title}</strong></h3><p>{entry.body}</p></div>)}</div><p className="after"><Link className="go" href="/work">Explore my work</Link></p></section>
  </div><Closing /></>;
}
