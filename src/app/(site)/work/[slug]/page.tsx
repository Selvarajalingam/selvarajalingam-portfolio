import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { loadProjectNarrative } from "@/lib/content/project-narratives";
import { getProjectNavigation } from "@/lib/projects";
import { groundProps, projectGround } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { PageTop } from "@/components/layout/page-top";
import { Closing } from "@/components/layout/closing";
import { External } from "@/components/type/words";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import { ProjectArt, hasProjectArt } from "@/components/projects/project-art";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return content.projects.map(({ slug }) => ({ slug })); }
function projectFor(slug: string) { const project = content.projects.find((record) => record.slug === slug); if (!project) notFound(); return project; }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const project = projectFor((await params).slug); return routeMetadata(`/work/${project.slug}`); }

export default async function ProjectPage({ params }: Props) {
  const project = projectFor((await params).slug);
  const sections = loadProjectNarrative(project);
  const { previous, next } = getProjectNavigation(content.projects, project.slug);
  return <><div className="case" data-template={project.featured ? "flagship" : "compact"} {...groundProps(projectGround(project.slug))}><PageStructuredData path={`/work/${project.slug}`} />
    <PageTop title={project.title} before={<nav className="crumbs" aria-label="Breadcrumb"><Link href="/work">Work</Link></nav>}><p className="lead-copy">{project.summary}</p>
      {(project.demoUrl || project.repositoryUrl) && <div className="actions">{project.demoUrl && <External className="btn solid" href={project.demoUrl}>Visit project</External>}{project.repositoryUrl && <External className="btn" href={project.repositoryUrl}>Source code</External>}</div>}</PageTop>
    {project.gallery ? <div className="case-art">{project.gallery.map((image, index) => <figure className="case-devices" key={image.src}><Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 1240px) 94vw, 1180px" quality={90} priority={index === 0} /><figcaption>{image.caption}</figcaption></figure>)}</div>
      : hasProjectArt(project.slug) && <div className="case-art" data-stop="art"><ProjectArt slug={project.slug} /></div>}
    <dl className="case-facts"><div><dt>My role</dt><dd>{project.role}</dd></div><div><dt>Project status</dt><dd>{project.status}</dd></div><div><dt>{project.categories.length > 1 ? "Categories" : "Category"}</dt><dd>{project.categories.join(", ")}</dd></div></dl>
    {sections.length ? sections.map((section) => <section className={section.blocks.some((block) => block.type === "list") ? "case-section wide" : "case-section"} id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}><h2 id={`${section.id}-heading`}>{section.title}</h2><div>{section.blocks.map((block, index) => block.type === "paragraph" ? <p className="lead-copy" key={index}>{block.text}</p> : <ul className="rows" data-stop="rail" key={index}>{block.items.map((item) => <li key={item}><b>{item}</b></li>)}</ul>)}</div></section>)
      : <section className="case-section" id="overview" aria-labelledby="overview-heading"><h2 id="overview-heading">Overview</h2><div><p className="lead-copy">{project.overview ?? project.summary}</p></div></section>}
    {project.technologies.length > 0 && <section className="case-section wide" aria-labelledby="technologies-heading"><h2 id="technologies-heading">Built with</h2><div><ul className="stack">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul></div></section>}
    {project.architecture && <section className="case-section wide" id="architecture" aria-labelledby="architecture-heading"><h2 id="architecture-heading">Architecture</h2><div><ArchitectureDiagram graph={project.architecture} /></div></section>}
    <nav aria-label="Project navigation"><p className="prev-row"><Link className="go" href="/work">Back to Work</Link>{previous && <Link className="go" href={`/work/${previous.slug}`} rel="prev">Previous: {previous.title}</Link>}</p>
      {next && <Link className="next" href={`/work/${next.slug}`} rel="next" {...groundProps(projectGround(next.slug))}><span>Next project</span><span className="next-name">{next.title}</span></Link>}</nav>
  </div><Closing /></>;
}
