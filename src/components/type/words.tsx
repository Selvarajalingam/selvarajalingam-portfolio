import type { ReactNode } from "react";

/** Width of each word plus its full stop, in ems of Mona Sans 600. Lets CSS fit a word to the page without script. */
const widths: Record<string, number> = { selva: 2.562, teach: 2.803, build: 2.435, create: 3.06, innovate: 4.071 };

/** A page-wide word. The empty `seat` is where the ball stands as its full stop. */
export function Word({ text, max = .62, as: Tag = "p", stop, id }: { text: string; max?: number; as?: "p" | "h2" | "span"; stop?: string; id?: string }) {
  return <Tag className="word" id={id} data-word={text} data-stop={stop} style={{ "--k": widths[text] ?? text.length * .56, "--max": max } as React.CSSProperties}>
    <span className="sr-only">{text}.</span>
    <span className="w" aria-hidden="true">{[...text].map((letter, index) => <b key={index} style={{ "--i": index } as React.CSSProperties}>{letter}</b>)}</span><i className="seat" aria-hidden="true" />
  </Tag>;
}

/** A heading whose full stop is a seat for the ball. The visible words stay plain text for search and screen readers. */
export function Dot({ children, as: Tag = "h2", className = "big", stop = "dot", id }: { children: string; as?: "h1" | "h2" | "h3"; className?: string; stop?: string; id?: string }) {
  const words = children.replace(/\.$/, "").split(" ");
  const last = words.pop();
  return <Tag className={className || undefined} data-stop={stop || undefined} id={id} aria-label={children}>{words.length ? `${words.join(" ")} ` : ""}<span className="end">{last}<i className="seat" aria-hidden="true" /></span>{children.endsWith(".") && <span className="sr-only">.</span>}</Tag>;
}

export function External({ href, children, className, label }: { href: string; children: ReactNode; className?: string; label?: string }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<span className="sr-only">{label ? ` ${label}` : ""} (opens in a new tab)</span></a>;
}
