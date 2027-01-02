import Image from "next/image";
import type { Project, SkillCategory } from "@/lib/content/schema";
import { grounds, projectGround } from "@/lib/grounds";
import { ProjectArt } from "@/components/projects/project-art";

type Skill = SkillCategory["items"][number];
/** A skill belongs to a project when its own context names that project, or the project lists it. */
export const uses = (skill: Skill, project: Pick<Project, "title" | "technologies">) => skill.context.includes(project.title) || project.technologies.includes(skill.name);

/**
 * Every skill as one wall of type; its weight says how it is used. Choosing a project floods the section with that
 * project's colour and leaves only its tools lit (see scenes.ts). The words after each name carry the same facts for
 * screen readers, and without JavaScript the whole wall is simply lit.
 */
export function SkillContexts({ categories, projects }: { categories: SkillCategory[]; projects: Project[] }) {
  const board = { "data-bg": grounds.board.bg, "data-ink": grounds.board.ink, "data-mat": grounds.board.mat };
  return <div className="kit-pin ab-pin" data-cover="" {...board}>
    <div className="kit-under" /><div className="kit-over" />
    <ul className="kit-wall" data-fade="">{categories.flatMap((category) => category.items).map((skill) => <li key={skill.name} data-status={skill.status} data-in={projects.filter((project) => uses(skill, project)).map(({ slug }) => slug).join(" ")}>
      <button type="button" data-note={`${skill.name}. ${skill.status}. ${skill.context}`}>{skill.name}</button><span className="sr-only">. {skill.status}. {skill.context}.</span></li>)}</ul>
    <div className="kit-low" data-fade=""><div className="kit-list" role="group" aria-label="Light up the tools used in">
      <button type="button" data-slug="" aria-pressed="true" {...board}>Everything I use</button>
      {projects.map(({ slug, title }) => { const ground = projectGround(slug); return <button type="button" key={slug} data-slug={slug} aria-pressed="false" data-bg={ground.bg} data-ink={ground.ink} data-mat={ground.mat}>{title}</button>; })}</div>
      <p className="kit-note" aria-hidden="true">Bold: applied. Regular: strengthening. Light: learning.</p></div>
    <div className="kit-arts" aria-hidden="true">{projects.map(({ slug, gallery }) => { const shot = gallery?.[0]; return <div key={slug} data-art={slug} data-fade="">{shot ? <Image src={shot.src} alt="" width={shot.width} height={shot.height} sizes="(max-width: 820px) 84vw, 42vw" /> : <ProjectArt slug={slug} />}</div>; })}</div>
  </div>;
}
