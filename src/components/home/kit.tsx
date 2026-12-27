import type { SkillCategory } from "@/lib/content/schema";

/** The weight of each name shows how it is used today; the key says the same in words. */
export function Kit({ categories }: { categories: SkillCategory[] }) {
  return <><p className="key"><span data-status="Applied">Applied in projects</span><span data-status="Strengthening">Strengthening now</span><span data-status="Learning">Learning</span></p>
    <dl className="kit">{categories.map((category) => <div key={category.slug}><dt>{category.title}</dt><dd>{category.items.map((item) => <span key={item.name} data-status={item.status}>{item.name}{item.status !== "Applied" && <span className="sr-only"> ({item.status.toLowerCase()})</span>}</span>)}</dd></div>)}</dl></>;
}
