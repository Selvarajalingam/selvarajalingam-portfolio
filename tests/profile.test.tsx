import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import About from "@/app/(site)/about/page";
import Experience from "@/app/(site)/experience/page";
import { ResumeLinks } from "@/components/about/resume-links";
import { SkillContexts } from "@/components/about/skill-contexts";
import { splitFrames } from "@/lib/frames";
import { content } from "@/lib/content";
import { about } from "@/lib/content/about";

describe("About and Experience", () => {
  it("presents the supplied learning and interests without invented qualifications", () => {
    const { container } = render(<About />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Curiosity, put into practice.");
    expect([...container.querySelectorAll(".ab-study li")].map((line) => [...line.querySelectorAll("p")].map((el) => el.textContent))).toEqual([
      ["B.Tech Artificial Intelligence and Data ScienceRathinam Technical Campus", "2020 to 2024"],
      ["HTML, CSS & JavaScriptUdemy", "Completed"],
      ["M.E Computer Science and Engineering (AIML)RVS College of Engineering and Technology", "2026 to present"],
      ["AWS Certified Developer – AssociateCertification", "Currently pursuing"],
    ]);
    expect(screen.getByText(/Arsenal, Barcelona, Bayern Munich and AC Milan/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/B\.E\.|200\+|50\+|100\+|7 October|October 2024|September/);
  });
  it("tells the story in three lines and keeps the whole of it one click away", () => {
    const { container } = render(<About />);
    expect([...container.querySelectorAll(".ab-says p")].map((el) => el.textContent)).toEqual(about.statements);
    for (const paragraph of about.story) expect(screen.getByText(paragraph).closest("details")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/portrait/i);
    const { portrait } = about; expect(portrait).not.toBeNull();
    expect(screen.getByRole("img", { name: portrait!.alt })).toBeInTheDocument(); expect(readFileSync(`public${portrait!.src}`).subarray(8, 12).toString()).toBe("WEBP");
  });
  it("ships each object as frames that can be split without an index", () => {
    for (const name of ["ball", "bowl", "lens"]) {
      const file = readFileSync(`public/assets/about/${name}.bin`); const frames = splitFrames(new Uint8Array(file).buffer);
      expect(frames).toHaveLength(22); expect(frames.reduce((sum, frame) => sum + frame.byteLength, 0)).toBe(file.length);
    }
  });
  it("uses the exact confirmed Gencanyon role without guessed dates", () => {
    const { container } = render(<Experience />);
    expect(screen.getByText("Product & Technology Lead | Business & Product Development Lead")).toBeInTheDocument();
    expect(container.querySelector("time")).toBeNull();
    expect(container.textContent).not.toMatch(/founder|director|200\+|50\+|100\+/i);
  });
  it("gives the four milestones as a list, with the picture hidden from assistive technology", () => {
    const { container } = render(<Experience />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("My journey");
    expect(screen.getByRole("heading", { level: 2, name: "Learning, teaching and building." })).toBeInTheDocument();
    expect([...container.querySelectorAll(".climb-list li")].map((el) => [el.querySelector("p")?.textContent, el.querySelector("h2")?.textContent, el.querySelector("h2 + p")?.textContent])).toEqual([
      ["2020 to 2024", "B.Tech Artificial Intelligence and Data Science", "Rathinam Technical Campus"],
      ["2024", "Finished college", "Rathinam Technical Campus"],
      ["2024 to 2026", "Technical Trainer", "Rathinam Global University"],
      ["2026 to present", "M.E Computer Science and Engineering (AIML)", "RVS College of Engineering and Technology"],
    ]);
    expect(container.querySelector(".climb-track")).toHaveAttribute("aria-hidden", "true");
    expect(container.textContent).not.toMatch(/September/);
  });
  it("states how each skill is used in words, not only by weight", () => {
    const featured = content.projects.filter((project) => project.featured); const { container } = render(<SkillContexts categories={content.skills} projects={featured} />);
    expect(container.querySelectorAll(".kit-wall li")).toHaveLength(content.skills.flatMap((category) => category.items).length);
    expect(screen.getByText(/Learning\. Developer Associate certification currently being pursued/)).toBeInTheDocument();
    expect(screen.getByText(/Strengthening\. Alumni Connect/)).toBeInTheDocument();
    const lit = (slug: string) => [...container.querySelectorAll<HTMLElement>(".kit-wall li")].filter((el) => el.dataset.in!.split(" ").includes(slug)).map((el) => el.querySelector("button")!.textContent);
    expect(lit("research-hub")).toEqual(["TypeScript", "Next.js", "Tailwind CSS", "PostgreSQL", "Prisma", "MinIO"]); expect(lit("waterbuddy")).toEqual(["Python"]);
  });
  it("does not link a missing resume and labels a sample one", () => {
    const { rerender } = render(<ResumeLinks resume={null} />);
    expect(screen.getByText(/Resume updating/)).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    rerender(<ResumeLinks resume={{ src: "/assets/resume/sample.pdf", label: "Sample Resume — Updating", status: "sample" }} />);
    expect(screen.getByText("Sample Resume — Updating")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download PDF" })).toHaveAttribute("download");
  });
});
