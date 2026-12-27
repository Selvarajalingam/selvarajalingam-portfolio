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
    expect(screen.getByText("Rathinam Technical Campus")).toBeInTheDocument();
    expect(screen.getByText(/Arsenal, Barcelona, Bayern Munich and AC Milan/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/B\.Tech|B\.E\.|200\+|50\+|100\+|7 October|October 2024/);
    expect(screen.getByText("Currently pursuing")).toBeInTheDocument();
  });
  it("uses the exact confirmed Gencanyon role without guessed dates", () => {
    const { container } = render(<Experience />);
    expect(screen.getByText("Product & Technology Lead | Business & Product Development Lead")).toBeInTheDocument();
    expect(container.querySelector("time")).toBeNull();
    expect(container.textContent).not.toMatch(/founder|director|200\+|50\+|100\+/i);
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
