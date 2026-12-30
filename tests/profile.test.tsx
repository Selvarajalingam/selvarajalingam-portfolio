import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import About from "@/app/(site)/about/page";
import Experience from "@/app/(site)/experience/page";
import { ResumeLinks } from "@/components/about/resume-links";
import { SkillContexts } from "@/components/about/skill-contexts";
import { content } from "@/lib/content";

describe("About and Experience", () => {
  it("presents the supplied learning and interests without invented qualifications", () => {
    const { container } = render(<About />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Curiosity, put into practice.");
    expect(screen.getByText("B.Tech Artificial Intelligence and Data Science").parentElement).toHaveTextContent("Rathinam Technical Campus2020 to 2024");
    expect(screen.getByText("M.E Computer Science and Engineering (AIML)").parentElement).toHaveTextContent("RVS College of Engineering and Technology2026 to present");
    expect(screen.getByText(/Arsenal, Barcelona, Bayern Munich and AC Milan/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/B\.E\.|200\+|50\+|100\+|7 October|October 2024|September/);
    expect(screen.getByText("Currently pursuing")).toBeInTheDocument();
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
    render(<SkillContexts categories={content.skills} />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(7);
    expect(screen.getByText(/Learning\. Developer Associate certification currently being pursued/)).toBeInTheDocument();
    expect(screen.getByText(/Strengthening\. Alumni Connect/)).toBeInTheDocument();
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
