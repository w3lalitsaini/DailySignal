import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

vi.mock("react-router-dom", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) =>
    React.createElement("a", { href: to }, children)
}));

vi.mock("@/context/BookmarkContext", () => ({
  useBookmarks: () => ({
    isBookmarked: () => false,
    toggleBookmark: vi.fn(),
    bookmarks: [],
    bookmarkCount: 0
  })
}));

describe("DailySignal Vite Frontend Components", () => {
  it("renders ArticleCard with title, excerpt, and reading time", () => {
    render(
      <ArticleCard
        article={{
          slug: "ai-agents-capabilities-and-limitations",
          title: "AI Agents: Capabilities and Limitations",
          excerpt: "Engineering realities of autonomous tool loops.",
          categorySlug: "ai-tech",
          tagNames: ["AI"],
          heroImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe",
          readingTime: "9 min read",
          wordCount: 1820,
          publishedAt: "2026-03-18",
          primaryAuthorId: { name: "Aarav Sharma", slug: "aarav-sharma", role: "Architect" }
        }}
      />
    );

    expect(screen.getByText("AI Agents: Capabilities and Limitations")).toBeInTheDocument();
    expect(screen.getByText("9 min read")).toBeInTheDocument();
    expect(screen.getByText("Aarav Sharma")).toBeInTheDocument();
  });

  it("renders NewsletterForm without fabricated subscriber counts", () => {
    render(<NewsletterForm />);
    expect(screen.getByText("The Weekly Editorial Dispatch")).toBeInTheDocument();
    expect(screen.queryByText(/28,000/i)).not.toBeInTheDocument();
  });
});
