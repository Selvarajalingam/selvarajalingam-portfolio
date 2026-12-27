import Link from "next/link";
import { content } from "@/lib/content";
import { groundProps, grounds } from "@/lib/grounds";
import { Word } from "@/components/type/words";

const verbs = [["teach", grounds.board], ["build", grounds.steel], ["create", grounds.lacquer], ["innovate", grounds.night]] as const;

export function Hero() {
  const { profile } = content;
  return <section className="hero" id="hero" data-hero="" {...groundProps(grounds.silver)} aria-labelledby="hero-heading">
    <div className="hero-top"><div><h1 id="hero-heading">{profile.hero}</h1><div className="hero-actions"><Link className="btn solid" href="/connect">Let’s connect</Link><a className="btn" href="#selected-work">Explore my work</a></div></div>
      <ul className="verbs">{verbs.map(([verb, ground]) => <li key={verb}><a href={`#${verb}`} data-verb="" data-bg={ground.bg} data-ink={ground.ink} data-mat={ground.mat}>{verb}.</a></li>)}</ul></div>
    <Word text={profile.wordmark.replace(".", "")} stop="title" />
  </section>;
}
