import type { ReactNode } from "react";
import { Dot } from "@/components/type/words";

/** Every inner page opens the same way: one very large title, and the ball lands as its full stop. */
export function PageTop({ title, before, children }: { title: string; before?: ReactNode; children?: ReactNode }) {
  return <header className="page-top"><div>{before}<Dot as="h1" className="title" stop="title">{title}</Dot></div>{children && <div className="side">{children}</div>}</header>;
}
