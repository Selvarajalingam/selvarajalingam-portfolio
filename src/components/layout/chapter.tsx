import { groundProps, grounds, type GroundName } from "@/lib/grounds";
import { Word } from "@/components/type/words";

/** A chapter opener: the ball floods the page with this chapter's colour, then becomes the word's full stop. */
export function Chapter({ id, ground }: { id: string; ground: GroundName }) {
  return <section className="open" id={id} data-stop="open" {...groundProps(grounds[ground])}><div><Word text={id} as="h2" /></div></section>;
}
