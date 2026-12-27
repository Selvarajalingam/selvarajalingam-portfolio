import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/content";
import { labPage } from "@/lib/content/lab";
import { labStatuses } from "@/lib/lab-model";
import { toLabSummary } from "@/lib/lab";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { Closing } from "@/components/layout/closing";
import { LabExplorer } from "@/components/lab/lab-explorer";
import { Dot } from "@/components/type/words";

export const metadata: Metadata = routeMetadata("/lab");

export default function Lab() {
  const empty = content.lab.length === 0;
  return <><div {...groundProps(grounds.night)}><PageStructuredData path="/lab" />
    <header className="lab-top" data-stop="light"><h1 className="lit">{labPage.heading}</h1><div className="side"><p className="lead-copy">{labPage.introduction}</p>{empty && <><h2 className="lead-copy">{labPage.emptyHeading}</h2><p>{labPage.emptyBody}</p><Link className="btn" href="/work">Explore my work</Link></>}</div></header>
    {!empty && <section className="sec" aria-label="Experiment collection"><LabExplorer entries={content.lab.map(toLabSummary)} copy={labPage} /></section>}
    <section className="sec" aria-labelledby="progress-labels-heading"><Dot id="progress-labels-heading">{labPage.legendHeading}</Dot><dl className="legend">{labStatuses.map((status) => <div key={status}><dt>{status}</dt><dd>{labPage.statusDescriptions[status]}</dd></div>)}</dl></section>
  </div><Closing /></>;
}
