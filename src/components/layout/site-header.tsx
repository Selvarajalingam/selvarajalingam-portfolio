import Link from "next/link";
import { content } from "@/lib/content";
import { navigation } from "@/lib/navigation";
import { HeaderNav } from "./header-nav";
import { SiteMenu } from "./site-menu";

export function SiteHeader() {
  const { profile, social, resume } = content;
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header at-top">
      <span data-tint=""><Link href="/" aria-label={`${profile.name}, home`}>{profile.name}</Link></span>
      <HeaderNav />
      <div className="header-end" data-tint=""><Link className="header-connect" href="/connect">Let’s connect</Link><SiteMenu name={profile.name} email={profile.email} social={social} resume={resume} /></div>
    </header>
    <noscript><nav className="no-script-nav" aria-label="Site navigation">{navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></noscript>
  </>;
}
