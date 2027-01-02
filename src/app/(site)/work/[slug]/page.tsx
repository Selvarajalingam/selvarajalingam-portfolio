import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { getProjectNavigation } from "@/lib/projects";
import { groundProps, projectGround } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { Closing } from "@/components/layout/closing";
import { Dot, External } from "@/components/type/words";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import { ProjectObject, ProjectPreview } from "@/components/projects/project-object";
import { ProjectScenes } from "@/components/projects/project-scenes";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return content.projects.map(({ slug }) => ({ slug })); }
function projectFor(slug: string) { const project = content.projects.find((record) => record.slug === slug); if (!project) notFound(); return project; }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const project = projectFor((await params).slug); return routeMetadata(`/work/${project.slug}`); }

/** Titles fit the page whatever their length: on one line, or on a phone with the longest word on one line. */
const fit = (title: string) => ({ "--len": Math.max(9, title.length), "--word": Math.max(...title.split(" ").map((word) => word.length)) }) as React.CSSProperties;

/** "end-to-end" stays on one line. */
const whole = (text: string) => text.split(/(\S+-\S+)/).map((part, index) => index % 2 ? <span className="end" key={index}>{part}</span> : part);

export default async function ProjectPage({ params }: Props) {
  const project = projectFor((await params).slug);
  const { previous, next } = getProjectNavigation(content.projects, project.slug);
  const links = (project.demoUrl || project.repositoryUrl) && <div className="actions">{project.demoUrl && <External className="btn solid" href={project.demoUrl}>Visit project</External>}{project.repositoryUrl && <External className="btn" href={project.repositoryUrl}>Source code</External>}</div>;
  const facts = <dl className="case-facts"><div><dt>My role</dt><dd>{whole(project.role)}</dd></div><div><dt>Status</dt><dd>{project.status}</dd></div>{!project.featured && <div><dt>{project.categories.length > 1 ? "Categories" : "Category"}</dt><dd>{project.categories.join(", ")}</dd></div>}</dl>;
  const stack = project.technologies.length > 0 && <><h2 id="technologies-heading">Built with</h2><ul className="stack">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul></>;
  return <><div className="case" data-template={project.featured ? "flagship" : "compact"} key={project.slug} {...groundProps(projectGround(project.slug))}><PageStructuredData path={`/work/${project.slug}`} />
    <header className="page-top"><div style={fit(project.title)}><nav className="crumbs" aria-label="Breadcrumb"><Link href="/work">Work</Link></nav><Dot as="h1" className="title" stop="title">{project.title}</Dot></div></header>
    {project.gallery ? <div className="case-screens">{project.gallery.map((image, index) => <Image key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 1520px) 94vw, 1420px" quality={90} priority={index === 0} />)}</div>
      : <div className="case-scene"><div className="case-object"><ProjectObject slug={project.slug} play sizes="(max-width: 820px) 100vw, 56vw" /></div>
        <div className="case-story"><div><p className="case-say">{project.featured ? project.summary : project.statement}</p>{links}</div><div>{facts}</div>{!project.featured && stack && <section aria-labelledby="technologies-heading"><div>{stack}</div></section>}</div></div>}
    {project.featured && <>
      <section className={project.gallery ? "case-part split" : "case-part"} aria-label="Overview"><p className="big">{project.statement}</p>{project.gallery && <div>{facts}{links}</div>}</section>
      {project.features && <section className="case-part" aria-labelledby="features-heading"><h2 id="features-heading">What it does</h2><ul className="rows" data-stop="rail">{project.features.map((feature) => <li key={feature}><b>{feature}</b></li>)}</ul></section>}
      {stack && <section className="case-part" aria-labelledby="technologies-heading">{stack}</section>}
    </>}
    {project.architecture && <section className="case-part" id="architecture" aria-labelledby="architecture-heading"><h2 id="architecture-heading">Architecture</h2><ArchitectureDiagram graph={project.architecture} /></section>}
    <p className="prev-row" data-fade=""><Link className="go" href="/work">Back to Work</Link>{previous && <Link className="go" href={`/work/${previous.slug}`} rel="prev">Previous: {previous.title}</Link>}</p>
  </div>
  {next && <nav className="open next-up" aria-label="Next project" data-stop="next" {...groundProps(projectGround(next.slug))}><div><Link className="next-link" href={`/work/${next.slug}`} rel="next">
    <span className="next-label" data-fade="">Next project</span><span className="title case-next" style={fit(next.title)} data-fade="">{next.title}<i className="seat" aria-hidden="true" /></span><ProjectPreview project={next} /><span className="next-go">{next.featured ? next.summary : next.statement}</span></Link></div></nav>}
  <ProjectScenes slug={project.slug} /><Closing /></>;
}
