import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Brand, StorefrontProvider } from "@/components/store/storefront";
import { STORE_CONFIG } from "@/config/store.config";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    className,
    "aria-label": ariaLabel,
  }: {
    children: React.ReactNode;
    className?: string;
    "aria-label"?: string;
  }) => (
    <a href="/" className={className} aria-label={ariaLabel}>
      {children}
    </a>
  ),
  useLocation: () => ({ pathname: "/", searchStr: "" }),
  useNavigate: () => vi.fn(),
}));

const FORBIDDEN_LOGO_TOKENS = [
  "rounded-full",
  "aspect-square",
  "overflow-hidden",
  "w-10",
  "w-12",
  "size-10",
  "size-12",
];

describe("Storefront logo display (/logo.png) and bar colors", () => {
  it("renders free-ratio /logo.png in Brand and falls back to STORE_CONFIG.name text only on error", () => {
    render(<Brand />);

    const logo = screen.getByRole("img", { name: STORE_CONFIG.name });
    expect(logo).toHaveAttribute("src", "/logo.png");
    expect(logo).toHaveClass(
      "h-11",
      "sm:h-12",
      "md:h-14",
      "w-auto",
      "max-w-[200px]",
      "sm:max-w-[240px]",
      "object-contain",
    );
    for (const token of FORBIDDEN_LOGO_TOKENS) {
      expect(logo).not.toHaveClass(token);
    }
    expect(screen.queryByText(STORE_CONFIG.name)).not.toBeInTheDocument();

    fireEvent.error(logo);
    expect(screen.queryByRole("img", { name: STORE_CONFIG.name })).not.toBeInTheDocument();
    expect(screen.getByText(STORE_CONFIG.name)).toBeInTheDocument();
  });

  it("preserves announcement, header, and footer bar classes while keeping header and footer logos unconstrained", () => {
    const { container } = render(
      <StorefrontProvider>
        <main>Conteúdo</main>
      </StorefrontProvider>,
    );

    const announcement = container.querySelector(".announcement");
    expect(announcement).toHaveClass("bg-background", "border-b", "border-border", "text-foreground");

    const header = container.querySelector("header.store-header");
    expect(header).toHaveClass("bg-primary", "text-primary-foreground");

    const footer = container.querySelector("footer.site-footer");
    expect(footer).toBeInTheDocument();

    const logos = screen.getAllByRole("img", { name: STORE_CONFIG.name });
    expect(logos).toHaveLength(2);

    for (const logo of logos) {
      expect(logo).toHaveAttribute("src", "/logo.png");
      expect(logo).toHaveClass(
        "h-11",
        "sm:h-12",
        "md:h-14",
        "w-auto",
        "max-w-[200px]",
        "sm:max-w-[240px]",
        "object-contain",
      );
      for (const token of FORBIDDEN_LOGO_TOKENS) {
        expect(logo).not.toHaveClass(token);
        if (logo.parentElement) {
          expect(logo.parentElement).not.toHaveClass(token);
        }
      }
    }
  });
});
