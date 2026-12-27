import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/(site)/page";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteStructuredData } from "@/lib/seo/structured-data";
import { getPublication } from "@/lib/seo/publication";

describe("site shell", () => {
  it("provides a skip link and a menu", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });
  it("renders the supplied hero and usable destinations", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("I teach technology, build software, and turn ideas into digital products.");
    expect(screen.getByRole("link", { name: "Explore my work" })).toHaveAttribute("href", "#selected-work");
    for (const link of screen.getAllByRole("link", { name: /^Let’s connect$/ })) expect(link).toHaveAttribute("href", "/connect");
  });
  it("links the real GitHub profile and keeps stand-in social links out of search data", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: /^GitHub/ })).toHaveAttribute("href", "https://github.com/Selvarajalingam");
    const graph = JSON.stringify(siteStructuredData(getPublication({}, { origin: "https://portfolio.test", allowIndexing: false, webAnalytics: false })));
    expect(graph).toContain("github.com/Selvarajalingam");
    expect(graph).not.toMatch(/linkedin|instagram/);
  });
});
