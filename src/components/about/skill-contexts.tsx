import type { SkillCategory } from "@/lib/content/schema";

export function SkillContexts({ categories }: { categories: SkillCategory[] }) {
  return <div className="skills">{categories.map((category) => <section key={category.slug} aria-labelledby={`skill-${category.slug}`}><h3 id={`skill-${category.slug}`}>{category.title}</h3>
    <ul>{category.items.map((item) => <li key={item.name}><p className="name" data-status={item.status}>{item.name}</p><p>{item.status}. {item.context}</p></li>)}</ul></section>)}</div>;
}
