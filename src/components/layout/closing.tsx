import Link from "next/link";
import { content } from "@/lib/content";
import { homepage } from "@/lib/content/homepage";
import { groundProps, grounds } from "@/lib/grounds";
import { Dot } from "@/components/type/words";

export function Closing() {
  return <section className="open closing" id="connect" data-stop="connect" {...groundProps(grounds.silver)}><div>
    <Dot className="title" stop="">{homepage.connect.heading}</Dot>
    <p>{homepage.connect.body}</p>
    <div className="closing-actions"><Link className="btn solid" href="/connect">Let’s connect</Link><a className="mail" href={`mailto:${content.profile.email}`}>{content.profile.email}</a></div>
  </div></section>;
}
