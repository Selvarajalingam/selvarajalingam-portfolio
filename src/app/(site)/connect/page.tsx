import type { Metadata } from "next";
import { content } from "@/lib/content";
import { homepage } from "@/lib/content/homepage";
import { groundProps, grounds } from "@/lib/grounds";
import { routeMetadata } from "@/lib/seo/routes";
import { PageStructuredData } from "@/components/seo/structured-data";
import { Dot } from "@/components/type/words";
import { PageTop } from "@/components/layout/page-top";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = routeMetadata("/connect");
export default function Connect() {
  return <div {...groundProps(grounds.silver)}><PageStructuredData path="/connect" />
    <PageTop title="Let’s connect."><p className="lead-copy">{homepage.connect.body}</p></PageTop>
    <section className="contact" aria-label="Get in touch"><aside><Dot className="">Start a conversation.</Dot><p>{homepage.connect.availability}</p><a className="mail" href={`mailto:${content.profile.email}`}>{content.profile.email}</a></aside><ContactForm /></section></div>;
}
