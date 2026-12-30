import type { Metadata } from "next";
import Link from "next/link";
import { about } from "@/lib/content/about";
import { content } from "@/lib/content";
import { homepage } from "@/lib/content/homepage";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { Closing } from "@/components/layout/closing";
import { PageTop } from "@/components/layout/page-top";
import { Dot } from "@/components/type/words";
import { SkillContexts } from "@/components/about/skill-contexts";
import { ResumeLinks } from "@/components/about/resume-links";
import { CloudResources } from "@/components/resources/cloud-resources";

export const metadata: Metadata = routeMetadata("/about");

export default function About() {
  return <><div {...groundProps(grounds.board)}><PageStructuredData path="/about" />
    <PageTop title={about.headline}><p className="lead-copy">{about.introduction}</p><p>{content.profile.identity.replaceAll(" · ", ", ")}</p></PageTop>
    <section className="sec grid12" id="story"><Dot>Learning by doing. Sharing by teaching.</Dot><div className="side prose">{about.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></section>
    <section className="sec tight" id="learning"><Dot>Always a student of technology.</Dot>
      <dl className="facts">{about.education.map((entry) => <div key={entry.field}><dt>{entry.field}</dt><dd>{entry.institution}</dd><dd>{entry.period}</dd></div>)}<div><dt>{about.cloudLearning.title}</dt><dd>{about.cloudLearning.status}</dd><dd>{about.cloudLearning.body}</dd></div><div><dt>{about.coursework.subject}</dt><dd>{about.coursework.platform}, {about.coursework.status.toLowerCase()}</dd></div></dl>
      {content.resources.length > 0 && <CloudResources resources={content.resources} emptyState={homepage.cloud.emptyState} />}
      <p className="say">{homepage.introduction.philosophy}</p></section>
    <section className="sec tight" id="skills"><Dot>A toolkit with room to grow.</Dot><SkillContexts categories={content.skills} /></section>
    <section className="sec tight" id="beyond-code"><Dot>Other things that keep me curious.</Dot><div className="int">{about.interests.map((interest) => <div key={interest.title}><h3>{interest.title}</h3><p>{interest.body}</p></div>)}</div></section>
    <section className="sec tight resume" id="resume"><Dot>The professional overview.</Dot><div><ResumeLinks resume={content.resume} /><p><Link className="go" href="/experience">Read my experience</Link></p></div></section>
  </div><Closing /></>;
}
