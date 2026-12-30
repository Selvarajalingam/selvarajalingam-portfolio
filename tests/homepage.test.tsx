import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/(site)/page";

describe("homepage", () => {
  it("tells the story in the four chapters of the tagline, then closes", () => {
    const { container } = render(<Home />);
    expect(Array.from(container.querySelectorAll('[data-stop="open"]')).map((el) => el.id)).toEqual(["teach", "build", "create", "innovate"]);
    expect(Array.from(container.querySelectorAll("section[id]")).map((el) => el.id)).toEqual([
      "hero", "teach", "introduction", "journey", "learning", "build", "selected-work", "archive", "toolkit", "create", "ventures", "what-i-do", "innovate", "lab", "beyond-code", "connect",
    ]);
  });
  it("uses the confirmed flagship order and shows only the approved screens", () => {
    const { container } = render(<Home />);
    expect(screen.getAllByRole("article").map((el) => el.querySelector("h3")?.textContent)).toEqual(["Research Hub", "Alumni Connect", "Hearth", "WaterBuddy"]);
    // One on the board in the teach chapter, sketched in chalk first, then one for each project.
    expect([...container.querySelectorAll("img")].map((image) => image.getAttribute("alt")?.split(" on ")[0])).toEqual(["Research Hub", "Research Hub shown", "Alumni Connect shown"]);
    expect(container.querySelectorAll(".path li")).toHaveLength(3);
    for (const drawing of container.querySelectorAll(".drawing")) expect(drawing).toHaveAttribute("aria-hidden", "true");
  });
  it("qualifies the AWS pursuit and keeps the Lab honest", () => {
    const { container } = render(<Home />);
    expect(screen.getByText("AWS Certified Developer – Associate").parentElement).toHaveTextContent(/currently pursuing/i);
    expect(screen.getByText(/No experiments to share/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/200\+|50\+|100\+|founder|director|certified AWS developer/i);
  });
  it("gives every heading a readable full stop for assistive technology and a seat for the ball", () => {
    const { container } = render(<Home />);
    expect(screen.getByRole("heading", { name: "Curiosity, put into practice." })).toBeInTheDocument();
    for (const heading of container.querySelectorAll('[data-stop="dot"]')) expect(heading.querySelectorAll(".seat")).toHaveLength(1);
  });
});
