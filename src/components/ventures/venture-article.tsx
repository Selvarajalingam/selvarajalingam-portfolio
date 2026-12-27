import Image from "next/image";
import Link from "next/link";
import { content } from "@/lib/content";
import type { Venture } from "@/lib/content/schema";
import { groundProps, grounds } from "@/lib/grounds";
import { PageTop } from "@/components/layout/page-top";
import { Dot } from "@/components/type/words";
import { CompanyRole } from "./company-role";

export function VentureArticle({ venture }: { venture: Venture }) {
  const { logo, website } = venture;
  return <div {...groundProps(grounds.lacquer)}>
    <PageTop title={venture.title} before={<><nav className="crumbs" aria-label="Breadcrumb"><Link href="/ventures">Ventures</Link></nav>{logo && <Image className="venture-logo" src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} sizes="260px" />}</>}>
      <p className="venture-status">{venture.status}</p><p className="lead-copy">{venture.summary}</p>
      <div className="actions">{website.status === "available" ? <a className="btn solid" href={website.url} target="_blank" rel="noopener noreferrer">Visit {venture.title} website{" "}<span className="sr-only">(opens in a new tab)</span></a> : <p>Website coming soon</p>}<Link className="go" href="/connect">Enquire about {venture.title}</Link></div>
    </PageTop>
    <section className="sec"><Dot>My role.</Dot><CompanyRole /></section>
    <section className="sec tight"><h2 className="big">More ventures</h2><ul className="rows" data-stop="rail">{content.ventures.filter((record) => record.slug !== venture.slug).map((record) => <li key={record.slug}><h3><Link href={`/ventures/${record.slug}`}>{record.title}</Link></h3><p>{record.website.status === "available" ? new URL(record.website.url).hostname : "Website on its way"}</p></li>)}</ul><p className="after"><Link className="go" href="/ventures">Back to Ventures</Link></p></section>
  </div>;
}
