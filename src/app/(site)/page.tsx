import { Fragment } from "react";
import Link from "next/link";
import { content } from "@/lib/content";
import { about } from "@/lib/content/about";
import { homepage as home } from "@/lib/content/homepage";
import { ventureAssociation } from "@/lib/content/ventures";
import { githubCuration } from "@/lib/content/github";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { Chapter } from "@/components/layout/chapter";
import { Closing } from "@/components/layout/closing";
import { Dot, External } from "@/components/type/words";
import { Hero } from "@/components/home/hero";
import { ChalkDrawing, Highlighted } from "@/components/home/chalk-drawing";
import { ChalkInk } from "@/components/home/chalk-ink";
import { ChalkJourney } from "@/components/home/chalk-journey";
import { Kit } from "@/components/home/kit";
import { ProjectPanel } from "@/components/projects/project-panel";

export const metadata = routeMetadata("/");

export default function Home() {
  const featured = home.featured.map(({ slug }) => content.projects.find((project) => project.slug === slug)!);
  const more = content.projects.filter((project) => !project.featured);
  return <div className="has-chapters"><PageStructuredData path="/" />
    <Hero />

    <ChalkInk />
    <Chapter id="teach" ground="board" />
    <div {...groundProps(grounds.board)}>
      <section className="sec grid12" id="introduction"><Dot>{home.introduction.heading}</Dot><p className="lead-copy side">{home.introduction.body}</p></section>
      <section id="journey" aria-label="My journey"><ChalkJourney steps={home.journey} /></section>
      <section className="sec" id="learning"><Dot>{about.headline}</Dot>
        <dl className="facts">{about.education.map((entry) => <div key={entry.field}><dt><ChalkDrawing name={entry.period.endsWith("present") ? "doing" : "done"} />{entry.field}</dt><dd>{entry.institution}</dd><dd>{entry.period}</dd></div>)}<div><dt><ChalkDrawing name="doing" />{about.cloudLearning.title}</dt><dd>{about.cloudLearning.status}</dd></div><div><dt><ChalkDrawing name="done" />{about.coursework.subject}</dt><dd>{about.coursework.platform}, {about.coursework.status.toLowerCase()}</dd></div></dl>
        <p className="say">{home.introduction.philosophy.split(/(learning continuously|sharing knowledge)/).map((part, i) => i % 2 ? <Highlighted key={part}>{part}</Highlighted> : part)}</p><p className="after"><Link className="go" href="/experience">See my journey, step by step</Link></p><p className="after"><Link className="go" href="/about">More about me</Link></p></section>
    </div>

    <Chapter id="build" ground="steel" />
    <div {...groundProps(grounds.steel)}>
      <section id="selected-work" aria-labelledby="work-heading"><div className="sec grid12"><Dot id="work-heading">Ideas, put into practice.</Dot><p className="lead-copy side">A selection of independently developed software projects.</p></div>
        <div className="panels">{featured.map((project) => <ProjectPanel key={project.slug} project={project} />)}</div></section>
      <section className="sec" id="archive"><h2 className="big">More projects</h2>
        <ul className="rows" data-stop="rail">{more.map((project) => <li key={project.slug}><h3><Link href={`/work/${project.slug}`}>{project.title}</Link></h3><p>{project.summary}</p></li>)}</ul>
        <p className="after"><Link className="go" href="/work">All ten projects</Link>, or see selected code on <External href={githubCuration.profileUrl}>GitHub</External>.</p></section>
      <section className="sec tight" id="toolkit"><Dot>A toolkit that keeps growing.</Dot><Kit categories={content.skills} /></section>
    </div>

    <Chapter id="create" ground="lacquer" />
    <div {...groundProps(grounds.lacquer)}>
      <section className="sec" id="ventures"><Dot>Building with a product perspective.</Dot>
        <div className="role"><p>{ventureAssociation.title.split(" | ").map((title) => <Fragment key={title}>{title}<br /></Fragment>)}{ventureAssociation.organisation}</p><p>{ventureAssociation.summary}</p></div>
        <ul className="rows" data-stop="rail">{content.ventures.map((venture) => <li key={venture.slug}><h3><Link href={`/ventures/${venture.slug}`}>{venture.title}</Link></h3><p>{venture.website.status === "available" ? venture.status : `${venture.status}, website coming soon`}</p></li>)}</ul></section>
      <section className="sec tight" id="what-i-do"><Dot>From a question to something useful.</Dot>
        <div className="svc">{content.services.map((service) => <div key={service.slug}><h3>{service.title}</h3><ul>{service.items.map((item) => <li key={item}>{item}</li>)}</ul></div>)}</div>
        <p className="after"><Link className="go" href="/services">Ways to work together</Link></p></section>
    </div>

    <Chapter id="innovate" ground="night" />
    <div {...groundProps(grounds.night)}>
      <section className="dark" id="lab" data-stop="light"><div><h2 className="lit">{home.lab.heading}</h2><div className="dark-copy"><p>{content.lab.length ? home.lab.publishedIntro : home.lab.emptyState}</p><Link className="go" href="/lab">Visit The Lab</Link></div></div></section>
      <section className="sec" id="beyond-code"><Dot>Beyond the code</Dot><div className="int">{about.interests.map((interest) => <div key={interest.title}><h3>{interest.title}</h3><p>{interest.body}</p></div>)}</div></section>
    </div>
    <Closing />
  </div>;
}
