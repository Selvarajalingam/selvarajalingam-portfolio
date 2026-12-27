"use client";

import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { projectCategories } from "@/lib/project-model";
import { filterProjects, type ProjectSummary } from "@/lib/projects";
import { defaultProjectFilters, readProjectFilters, writeProjectFilters } from "@/lib/project-filter-url";
import type { ProjectFilters } from "@/lib/projects";

const filterEvent = "portfolio-project-filters";
function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(filterEvent, listener);
  return () => { window.removeEventListener("popstate", listener); window.removeEventListener(filterEvent, listener); };
}
function getSearch() { return window.location.search; }
function getServerSearch() { return ""; }

export function ProjectExplorer({ projects }: { projects: ProjectSummary[] }) {
  const locationSearch = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const { query, category } = readProjectFilters(locationSearch, projects);
  const search = useRef<HTMLInputElement>(null);
  const visible = filterProjects(projects, { ...defaultProjectFilters, query, category });
  function update(patch: Partial<ProjectFilters>, replace = false) {
    const url = `${window.location.pathname}${writeProjectFilters(window.location.search, { ...defaultProjectFilters, query, category, ...patch })}${window.location.hash}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(filterEvent));
  }
  function reset() { update(defaultProjectFilters); search.current?.focus({ preventScroll: true }); }

  return <div className="finder">
    <label className="finder-search">Find a project<input ref={search} type="search" maxLength={100} value={query} onChange={(event) => update({ query: event.target.value }, true)} placeholder="Name, technology or subject" /></label>
    <div className="chips" role="group" aria-label="Category">{["All", ...projectCategories].map((value) => <button key={value} type="button" aria-pressed={category === value} onClick={() => update({ category: value })}>{value}</button>)}</div>
    <div className="finder-status"><p role="status" aria-live="polite" aria-atomic="true">Showing {visible.length} {visible.length === 1 ? "project" : "projects"}.</p>{(query !== "" || category !== "All") && <button type="button" onClick={reset}>Reset filters</button>}</div>
    {visible.length ? <ul className="rows project-rows" data-stop="rail">{visible.map((project) => <li key={project.slug}><h3><Link href={`/work/${project.slug}`}>{project.title}</Link></h3><p>{project.summary}<small>{project.technologies.length ? project.technologies.slice(0, 5).join(", ") : project.categories.join(", ")}</small></p></li>)}</ul> : <div className="none"><h3>No projects match these filters.</h3><p>Try another category or search term, or reset the filters to see all projects.</p></div>}
  </div>;
}
