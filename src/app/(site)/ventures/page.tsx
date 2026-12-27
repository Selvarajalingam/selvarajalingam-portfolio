import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/content";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { PageTop } from "@/components/layout/page-top";
import { Closing } from "@/components/layout/closing";
import { Dot } from "@/components/type/words";
import { CompanyRole } from "@/components/ventures/company-role";

export const metadata: Metadata = routeMetadata("/ventures");

export default function Ventures() {
  return <><div {...groundProps(grounds.lacquer)}><PageStructuredData path="/ventures" />
    <PageTop title="A product perspective."><p className="lead-copy">Strategy, design, software and the work that brings them together.</p></PageTop>
    <section className="sec"><Dot>The ventures.</Dot><ul className="rows" data-stop="rail">{content.ventures.map((venture) => <li className="venture-card" key={venture.slug}><h3><Link href={`/ventures/${venture.slug}`}>{venture.title}</Link></h3><p>{venture.status}<br />{venture.website.status === "available" ? new URL(venture.website.url).hostname : "Website coming soon"}</p></li>)}</ul></section>
    <section className="sec tight"><Dot>My role.</Dot><CompanyRole /></section>
  </div><Closing /></>;
}
