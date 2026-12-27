import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/content";
import { homepage } from "@/lib/content/homepage";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { PageTop } from "@/components/layout/page-top";
import { Closing } from "@/components/layout/closing";

export const metadata: Metadata = routeMetadata("/services");
export default function Services() {
  return <><div {...groundProps(grounds.lacquer)}><PageStructuredData path="/services" />
    <PageTop title="From an idea to something useful."><p className="lead-copy">Software development, product design and technical education.</p><p>{homepage.connect.availability}</p></PageTop>
    <section className="sec" aria-label="Services"><div className="offers">{content.services.map((service, index) => <details key={service.slug} open={index === 0}><summary>{service.title}</summary><div className="offer"><Link className="btn" href="/connect">Enquire about {service.title}</Link><ul>{service.items.map((item) => <li key={item}>{item}</li>)}</ul></div></details>)}</div></section>
  </div><Closing /></>;
}
