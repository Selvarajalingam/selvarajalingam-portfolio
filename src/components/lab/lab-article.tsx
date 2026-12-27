import Image from "next/image";
import Link from "next/link";
import type { LabExperiment } from "@/lib/content/schema";
import { groundProps, grounds } from "@/lib/grounds";
import { PageTop } from "@/components/layout/page-top";
import { External } from "@/components/type/words";
import { StatusBadge } from "./status-badge";

const label = (date: string) => new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export function LabArticle({ entry }: { entry: LabExperiment }) {
  return <div {...groundProps(grounds.night)}><PageTop title={entry.title} before={<nav className="crumbs" aria-label="Breadcrumb"><Link href="/lab">The Lab</Link></nav>}><p>{entry.category}. <StatusBadge status={entry.status} /></p><p className="lead-copy">{entry.summary}</p></PageTop>
    <div className="sec lab-article">{entry.image && <figure><Image src={entry.image.src} alt={entry.image.alt} width={entry.image.width} height={entry.image.height} sizes="(max-width: 820px) 100vw, 80vw" /><figcaption>{entry.image.caption}</figcaption></figure>}
      <section><h2>Idea and intent</h2><p className="lead-copy">{entry.idea}</p></section>
      <section><h2>Progress snapshot</h2><p className="lead-copy">{entry.progress.summary}</p>{entry.progress.updatedAt && <p>Updated <time dateTime={entry.progress.updatedAt}>{label(entry.progress.updatedAt)}</time></p>}{entry.progress.nextSteps && <><h3>Next steps</h3><ul>{entry.progress.nextSteps.map((step) => <li key={step}>{step}</li>)}</ul></>}</section>
      {entry.timeline && <section><h2>Progress notes</h2><ol>{entry.timeline.map((note, index) => <li key={`${note.date}-${index}`}><time dateTime={note.date}>{label(note.date)}</time><h3>{note.title}</h3><p>{note.body}</p></li>)}</ol></section>}
      {entry.learnings && <section><h2>What I learned</h2><ul>{entry.learnings.map((note) => <li key={note}>{note}</li>)}</ul></section>}
      <p className="actions" style={{ marginTop: 56 }}>{entry.demoUrl && <External className="btn solid" href={entry.demoUrl}>View experiment</External>}{entry.repositoryUrl && <External className="go" href={entry.repositoryUrl}>Source code</External>}<Link className="go" href="/lab">Back to The Lab</Link></p></div>
  </div>;
}
