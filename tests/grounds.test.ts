import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import { groundForPath, grounds, projectGrounds } from "@/lib/grounds";

const channel = (value: number) => { const c = value / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const luminance = (hex: string) => .2126 * channel(parseInt(hex.slice(1, 3), 16)) + .7152 * channel(parseInt(hex.slice(3, 5), 16)) + .0722 * channel(parseInt(hex.slice(5, 7), 16));
const contrast = (a: string, b: string) => { const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]; return (light + .05) / (dark + .05); };

describe("page colours", () => {
  it("keeps every ink readable on its ground", () => {
    for (const ground of [...Object.values(grounds), ...Object.values(projectGrounds)]) expect(contrast(ground.ink, ground.bg)).toBeGreaterThan(7);
    for (const project of Object.values(projectGrounds)) expect(contrast(project.ink, project.deep)).toBeGreaterThan(4.5);
  });
  it("floods each destination with the colour it opens on", () => {
    expect(groundForPath("/")).toBe(grounds.silver);
    expect(groundForPath("/about")).toBe(grounds.board);
    expect(groundForPath("/ventures/cloudapex")).toBe(grounds.lacquer);
    expect(groundForPath("/work/research-hub").bg).toBe(projectGrounds["research-hub"]!.bg);
    expect(groundForPath("/work/duo-chat")).toBe(projectGrounds["duo-chat"]);
    expect(groundForPath("/work")).toBe(grounds.steel);
  });
  it("has a colour of its own for every project", () => {
    for (const project of content.projects) expect(projectGrounds[project.slug], project.slug).toBeDefined();
    expect(new Set(Object.values(projectGrounds).map((ground) => ground.bg)).size).toBe(content.projects.length);
  });
});
