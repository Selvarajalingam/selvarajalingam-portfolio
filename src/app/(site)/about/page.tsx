import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { about } from "@/lib/content/about";
import { content } from "@/lib/content";
import { homepage } from "@/lib/content/homepage";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { Closing } from "@/components/layout/closing";
import { Dot } from "@/components/type/words";
import { AboutScenes } from "@/components/about/about-scenes";
import { SkillContexts } from "@/components/about/skill-contexts";
import { ResumeLinks } from "@/components/about/resume-links";
import { CloudResources } from "@/components/resources/cloud-resources";

export const metadata: Metadata = routeMetadata("/about");

const board = { "data-cover": "", "data-bg": grounds.board.bg, "data-ink": grounds.board.ink };
const [masters, degree] = about.education;
/** In the order they happened; the ball stops at each. `full` drops the short name, which already stands beside it. */
const study = [degree!, { short: "Web", field: about.coursework.subject, institution: about.coursework.platform, period: "Completed" }, masters!, { short: "AWS", field: about.cloudLearning.title, institution: "Certification", period: about.cloudLearning.status }];
/** Modelled and lit for this page; each is round, so the chalk ball can become it. */
const objects = [["ball", "A white football"], ["bowl", "A black lacquer bowl, red and gold inside"], ["lens", "A camera lens"]] as const;

export default function About() {
  const featured = homepage.featured.map(({ slug }) => content.projects.find((project) => project.slug === slug)!);
  return <><div className="about" {...groundProps(grounds.board)}><PageStructuredData path="/about" /><AboutScenes />
    <header className="ab-hero"><canvas aria-hidden="true" /><Dot as="h1" className="title" stop="title">{about.headline}</Dot><p>{about.introduction}</p></header>

    <section className="ab-you" id="story" aria-labelledby="story-heading"><h2 className="sr-only" id="story-heading">Learning by doing. Sharing by teaching.</h2>
      <div className="ab-pin" {...board}>
        <div className="ab-portrait">{about.portrait && <span data-fade=""><Image src={about.portrait.src} alt={about.portrait.alt} width={about.portrait.width} height={about.portrait.height} sizes="(max-width: 820px) 80vw, 42vw" quality={90} /></span>}</div>
        <div className="ab-says" data-fade="">{about.statements.map((line) => { const words = line.slice(0, -1).split(" "); const last = words.pop(); return <p key={line}>{words.join(" ")} <span className="end">{last}<i className="seat" aria-hidden="true" /></span><span className="sr-only">.</span></p>; })}</div>
      </div></section>
    <details className="ab-full"><summary>Read the full story</summary><div>{about.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></details>

    <section className="ab-study" id="learning"><h2>Always a student of technology.</h2>
      <ol>{study.map(({ short, field, institution, period }) => <li key={short}><b aria-hidden="true">{short}</b><p>{field.startsWith(`${short} `) ? <><span className="sr-only">{short} </span>{field.slice(short.length + 1)}</> : field}<small>{institution}</small></p><p>{period}</p></li>)}</ol>
      {content.resources.length > 0 && <CloudResources resources={content.resources} emptyState={homepage.cloud.emptyState} />}</section>

    <section className="ab-kit" id="skills" aria-labelledby="skills-heading"><h2 className="sr-only" id="skills-heading">A toolkit with room to grow.</h2><SkillContexts categories={content.skills} projects={featured} /></section>

    <section className="ab-beyond" id="beyond-code" aria-labelledby="beyond-heading"><h2 className="sr-only" id="beyond-heading">Other things that keep me curious.</h2>
      <div className="ab-pin" data-cover="" data-bg="#0c1f1a" data-ink={grounds.board.ink}>{objects.map(([name, alt], i) => { const interest = about.interests[i]!; return <article key={name} data-object={name} data-fade=""><Image src={`/assets/about/${name}.webp`} alt={alt} width={619} height={912} sizes="(max-width: 820px) 100vw, 34vw" /><canvas aria-hidden="true" width={619} height={912} /><h3>{interest.title}</h3><p>{interest.body}</p></article>; })}</div></section>

    <section className="ab-resume" id="resume"><Dot className="title">Resume.</Dot><div><ResumeLinks resume={content.resume} /><Link className="go" href="/experience">Read my experience</Link></div></section>
  </div><Closing /></>;
}
