import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { projectSchema, labSchema, ventureSchema } from "../src/lib/content/schema";

function estimateRoute(route: string, filename: string) {
  const html = readFileSync(join(".next/server/app", filename), "utf8");
  const paths = [...new Set([...html.matchAll(/<script[^>]*src="([^"?]+)(?:[^\"]*)"/g)].map((match) => match[1]!).filter((path) => path.startsWith("/_next/") && path.endsWith(".js")))];
  const bytes = paths.reduce((total, path) => total + gzipSync(readFileSync(join(".next", decodeURIComponent(path.replace("/_next/", ""))))).length, 0);
  return { route, paths, bytes };
}
const projects = projectSchema.array().parse(JSON.parse(readFileSync("src/content/projects/index.json", "utf8")));
const experiments = labSchema.array().parse(JSON.parse(readFileSync("src/content/lab/index.json", "utf8")));
const ventures = ventureSchema.array().parse(JSON.parse(readFileSync("src/content/ventures/index.json", "utf8")));
const routes = [estimateRoute("/", "index.html"), estimateRoute("/about", "about.html"), estimateRoute("/experience", "experience.html"), estimateRoute("/work", "work.html"), estimateRoute("/lab", "lab.html"), ...projects.map((project) => estimateRoute(`/work/${project.slug}`, `work/${project.slug}.html`)), ...experiments.map((entry) => estimateRoute(`/lab/${entry.slug}`, `lab/${entry.slug}.html`))];
routes.push(estimateRoute("/ventures", "ventures.html"), ...ventures.map((venture) => estimateRoute(`/ventures/${venture.slug}`, `ventures/${venture.slug}.html`)));
routes.push(estimateRoute("/services", "services.html"), estimateRoute("/connect", "connect.html"), estimateRoute("/privacy", "privacy.html"));
const home = routes[0]!;
const report = {
  initialScriptFiles: home.paths.length,
  initialJavaScriptGzipKiB: +(home.bytes / 1024).toFixed(1),
  routes: routes.map(({ route, paths, bytes }) => ({ route, initialScriptFiles: paths.length, javaScriptGzipKiB: +(bytes / 1024).toFixed(1) })),
  fontKiB: +(readFileSync("src/fonts/mona-sans.woff2").length / 1024).toFixed(1),
  initialBudgetKiB: 200,
  note: "Local gzip estimates of emitted assets, not measured transfer sizes or field performance.",
};
console.log(JSON.stringify(report, null, 2));
if (routes.some(({ bytes }) => bytes > 200 * 1024)) process.exitCode = 1;
