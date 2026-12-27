import projects from "../../src/content/projects/index.json" with { type: "json" };
import ventures from "../../src/content/ventures/index.json" with { type: "json" };
export const paths = ["/", "/about", "/work", "/lab", "/ventures", "/services", "/experience", "/connect", "/privacy", ...projects.map((entry) => `/work/${entry.slug}`), ...ventures.map((entry) => `/ventures/${entry.slug}`)];
