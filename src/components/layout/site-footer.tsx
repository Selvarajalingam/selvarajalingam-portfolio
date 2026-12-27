import Link from "next/link";
import { content } from "@/lib/content";
import { navigation } from "@/lib/navigation";
import { groundProps, grounds } from "@/lib/grounds";
import { External, Word } from "@/components/type/words";

export function SiteFooter() {
  return <footer className="site-footer" {...groundProps(grounds.silver)}>
    <div className="footer-row"><div><p>Teach. Build. Create. Innovate. Repeat.</p><p><a href={`mailto:${content.profile.email}`}>{content.profile.email}</a></p></div>
      <nav aria-label="Footer navigation">{navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}<Link href="/privacy">Privacy</Link>{content.social.map((link) => <External key={link.label} href={link.url}>{link.label}</External>)}<a href="#top">Back to top</a></nav></div>
    <Link className="footer-word" href="/" aria-label={`${content.profile.name} home`}><Word text={content.profile.wordmark.replace(".", "")} max={.6} as="span" stop="foot" /></Link>
  </footer>;
}
