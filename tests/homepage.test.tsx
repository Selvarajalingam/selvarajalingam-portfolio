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
    // On the board in the teach chapter first, then one for each project. The sleeping screens and the spheres are decoration.
    expect([...container.querySelectorAll("img")].map((image) => image.getAttribute("alt")).filter(Boolean).map((alt) => alt!.split(" on ")[0])).toEqual(["Three cloth-bound books: Python, Java and C", "Five chalk balls hanging side by side in a steel frame", "Research Hub", "Research Hub shown", "Alumni Connect shown"]);
    expect(container.querySelectorAll(".path li")).toHaveLength(3);
  });
  it("lights a sphere fully only for finished study", () => {
    const { container } = render(<Home />);
    expect([...container.querySelectorAll(".facts > div")].map((row) => [row.querySelector("dt")!.textContent!.split(" ")[0], row.querySelector<HTMLElement>("[data-reel]")!.dataset.to])).toEqual([["M.E", "7"], ["B.Tech", "14"], ["AWS", "7"], ["HTML,", "14"]]);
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
