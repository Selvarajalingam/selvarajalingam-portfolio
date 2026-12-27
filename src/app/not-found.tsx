import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { groundProps, grounds } from "@/lib/grounds";

export default function NotFound() {
  return <><SiteHeader /><main id="main-content" tabIndex={-1}><div className="lost" data-stop="light" {...groundProps(grounds.night)}><h1 className="lit">This page isn’t here.</h1><div className="actions"><Link className="btn solid" href="/">Back to home</Link><Link className="go" href="/work">Explore my work</Link></div></div></main><SiteFooter /></>;
}
