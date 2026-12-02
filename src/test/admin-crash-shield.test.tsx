import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminPanel } from "@/components/admin-panel";
import { STORE_CONFIG, getNicheCatalogDefaults, resolveSafeNiche } from "@/config/store.config";

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    authState: {
      authenticated: true,
      email: "contato@nsaparfum.com.br",
      userId: "user-123",
      mode: "supabase",
    },
    loading: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
    enterDemo: vi.fn(),
  }),
}));

vi.mock("@/services/storeService", () => ({
  useStore: () => ({
    data: {
      products: [
        {
          id: "p1",
          name: "Perfume Árabe",
          sku: undefined,
          category: undefined,
          material: undefined,
          price: 0,
          sale_price: 0,
          is_on_sale: true,
          sale_label: undefined,
          image_url: undefined,
          images: undefined,
          description: undefined,
          active: true,
          featured: true,
          in_stock: true,
          characteristics: undefined,
          sizes: undefined,
        },
      ],
      banners: [
        {
          id: "b1",
          image_url: "https://example.com/banner.webp",
          alt: undefined,
          active: true,
          filter: undefined,
        },
      ],
      coupons: [
        {
          id: "c1",
          code: undefined,
          type: "percent",
          value: 10,
          min_order_value: undefined,
          expires_at: undefined,
          active: true,
          allow_on_sale: false,
        },
      ],
      announcement: undefined,
      promotion: undefined,
      enable_rental: false,
      view_count: 12,
      first_viewed_at: "2026-12-02T10:00:00Z",
      profile: undefined,
    },
    loading: true,
    error: null,
    isRemote: true,
    refresh: vi.fn(),
    update: vi.fn(),
    saveProduct: vi.fn(),
    toggleProductField: vi.fn(),
    duplicateProduct: vi.fn(),
    deleteProduct: vi.fn(),
    bulkUpdateProducts: vi.fn(),
    bulkDeleteProducts: vi.fn(),
    saveBanner: vi.fn(),
    reorderBanners: vi.fn(),
    deleteBanner: vi.fn(),
    saveAnnouncement: vi.fn(),
    savePromotion: vi.fn(),
    saveRentalSetting: vi.fn(),
    saveCoupon: vi.fn(),
    deleteCoupon: vi.fn(),
    saveProfile: vi.fn(),
  }),
  loadStore: vi.fn(),
  saveStore: vi.fn(),
}));

vi.mock("@/services/catalogOptionsService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/catalogOptionsService")>();
  return {
    ...actual,
    useCatalogOptions: () => ({
      options: [],
      catalogOptions: [],
      categories: [],
      materials: [],
      categoryNames: [],
      materialNames: [],
      loading: true,
      error: null,
      refresh: vi.fn(),
      addOption: vi.fn(),
      removeOption: vi.fn(),
      applyNicheDefaults: vi.fn(),
    }),
  };
});

describe("AdminPanel post-login crash shield", () => {
  it("resolves 'perfumes' and unknown niche strings safely without undefined catalog defaults", () => {
    expect(resolveSafeNiche("perfumes")).toBe("perfumes");
    expect(getNicheCatalogDefaults("perfumes").categories.length).toBeGreaterThan(0);
    expect(getNicheCatalogDefaults("qualquer-outro-nicho").categories.length).toBeGreaterThan(0);
  });

  it("renders all 5 tabs of AdminPanel cleanly even with niche='perfumes' and undefined fields", () => {
    const originalNiche = STORE_CONFIG.niche;
    (STORE_CONFIG as { niche: string }).niche = "perfumes";

    try {
      render(<AdminPanel />);

      expect(screen.getByText(/Olá, Administradora\./i)).toBeInTheDocument();
      expect(screen.getByText("Perfume Árabe")).toBeInTheDocument();

      for (const tabLabel of ["Banners", "Cupons", "Configurações", "Visualizações", "Produtos"]) {
        fireEvent.click(screen.getByRole("button", { name: tabLabel }));
      }

      fireEvent.click(screen.getByRole("button", { name: /Novo produto/i }));
      expect(screen.getByText(/Detalhes da peça/i)).toBeInTheDocument();
    } finally {
      (STORE_CONFIG as { niche: string }).niche = originalNiche;
    }
  });
});
