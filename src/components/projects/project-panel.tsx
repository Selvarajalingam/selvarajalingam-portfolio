import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/content/schema";
import { groundProps, projectGrounds } from "@/lib/grounds";
import { ProjectArt } from "./project-art";

const names: Record<string, React.ReactNode> = { waterbuddy: <>Water<wbr />Buddy</> };

export function ProjectPanel({ project }: { project: Project }) {
  const look = projectGrounds[project.slug]!; const { style, ...ground } = groundProps(look); const shot = project.gallery?.[0]; const href = `/work/${project.slug}`;
  return <>
    <article className="panel" data-stop="panel" {...ground} style={{ ...style, "--deep": look.deep } as React.CSSProperties}>
      <div className="panel-text"><h3><Link href={href}>{names[project.slug] ?? project.title}</Link></h3>
        <div><p className="panel-summary">{project.summary}</p><div className="panel-meta"><small>{project.role} with {project.technologies.slice(0, 5).join(", ")}.</small><Link className="go" href={href}>View project<span className="sr-only">: {project.title}</span></Link></div></div></div>
      <ProjectArt slug={project.slug} />
      {shot && <div className="reveal"><Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 820px) 94vw, 61vw" quality={90} /><i className="seat" aria-hidden="true" /></div>}
    </article>
    {shot && <div className="dwell" aria-hidden="true" />}
  </>;
}
