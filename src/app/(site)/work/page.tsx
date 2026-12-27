import type { Metadata } from "next";
import { content } from "@/lib/content";
import { githubCuration } from "@/lib/content/github";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { PageTop } from "@/components/layout/page-top";
import { Closing } from "@/components/layout/closing";
import { ProjectExplorer } from "@/components/projects/project-explorer";
import { GitHubRepositories } from "@/components/resources/github-repositories";

export const metadata: Metadata = routeMetadata("/work");

export default function Work() {
  const projects = content.projects.map(({ slug, title, summary, categories, technologies, featured, updatedAt }) => ({ slug, title, summary, categories, technologies, featured, ...(updatedAt ? { updatedAt } : {}) }));
  return <><div {...groundProps(grounds.steel)}><PageStructuredData path="/work" />
    <PageTop title="Software, with a purpose."><p className="lead-copy">Full-stack applications, Java projects, desktop software and work in AI and data. Independently developed by Selvarajalingam.</p></PageTop>
    <section className="sec" aria-labelledby="project-collection-heading"><h2 id="project-collection-heading" className="sr-only">Project collection</h2><ProjectExplorer projects={projects} /></section>
    <section className="sec tight"><GitHubRepositories repositories={githubCuration.repositories.map(({ name, url }) => ({ name, url }))} profileUrl={githubCuration.profileUrl} /></section>
  </div><Closing /></>;
}
