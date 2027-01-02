import Image from "next/image";
import type { Project } from "@/lib/content/schema";

/** The one object that stands for a project. The picture is its finished state; ProjectScenes plays the frames on the canvas over it. */
export const projectObjects: Record<string, string> = {
  hearth: "Two keys, one brass and one steel, on the same ring",
  waterbuddy: "A glass filled with water",
  "career-crafter": "A brass compass with a red needle",
  "full-stack-todo": "A steel abacus with ten beads moved across",
  "duo-chat": "Two speech bubbles, one typing and one with the reply",
  "sentiment-analysis": "Weighing scales with a white ball and a black ball",
  "phishing-detection": "A sealed envelope hanging from a fishing hook",
  "diwali-sales-analysis": "Five lit oil lamps standing on a bar chart",
};

export function ProjectObject({ slug, play = false, sizes }: { slug: string; play?: boolean; sizes: string }) {
  return <span className="prop" data-scene={play ? slug : undefined}><Image src={`/assets/work/${slug}.webp`} alt={play ? projectObjects[slug]! : ""} width={1080} height={756} sizes={sizes} />{play && <canvas aria-hidden="true" />}</span>;
}

/** What rises beside the name of the next project: its object, or its screens. */
export function ProjectPreview({ project }: { project: Project }) {
  const shot = project.gallery?.[0]; const sizes = "(max-width: 820px) 100vw, 56vw";
  return shot ? <span className="prop screens"><Image src={shot.src} alt="" width={shot.width} height={shot.height} sizes={sizes} quality={90} /></span> : <ProjectObject slug={project.slug} sizes={sizes} />;
}
