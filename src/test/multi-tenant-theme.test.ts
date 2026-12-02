import { afterEach, describe, expect, it } from "vitest";
import {
  STORE_CONFIG,
  getPhysicalStoreMapsUrl,
  getWhatsappUrl,
  hasActivePhysicalStore,
} from "@/config/store.config";
import { emptyStoreData } from "@/data/admin-defaults";
import { adminProductToStorefront } from "@/lib/shop";
import { applyStoreTheme, buildRootThemeCss, getStoreThemeVariables } from "@/lib/store-theme";
import { mapProductRow } from "@/lib/supabase";

describe("Multi-Tenant normalization & HSL theme", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("style");
  });

  it("normalizes null/undefined arrays on Supabase product rows without throwing", () => {
    const mapped = mapProductRow({
      id: "perf-1",
      name: "Oud Royal",
      price: "299.90",
      sale_price: null,
      is_on_sale: false,
      image_url: "https://example.com/oud.webp",
      sizes: undefined,
      characteristics: null,
      images: undefined,
    });

    expect(Array.isArray(mapped.sizes)).toBe(true);
    expect(mapped.sizes).toEqual([]);
    expect(Array.isArray(mapped.characteristics)).toBe(true);
    expect(mapped.characteristics).toEqual([]);
    expect(mapped.images).toEqual(["https://example.com/oud.webp"]);

    const sf = adminProductToStorefront(mapped);
    expect(sf.sizes).toEqual([]);
    expect(sf.characteristics).toEqual([]);
    expect(sf.images).toEqual(["https://example.com/oud.webp"]);
  });

  it("starts emptyStoreData with empty arrays for products, banners, and coupons", () => {
    expect(emptyStoreData.products).toEqual([]);
    expect(emptyStoreData.banners).toEqual([]);
    expect(emptyStoreData.coupons).toEqual([]);
  });

  it("converts HEX theme colors into HSL CSS variables on documentElement", () => {
    applyStoreTheme(STORE_CONFIG.theme, STORE_CONFIG.name);
    const style = document.documentElement.style;
    expect(style.getPropertyValue("--primary")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--primary-foreground")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--secondary")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--background")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--card")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--muted")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--foreground")).toMatch(/^hsl\(/);
    expect(style.getPropertyValue("--muted-foreground")).toMatch(/^hsl\(/);

    const vars = getStoreThemeVariables({
      primary: "#F5EFE6",
      primaryHover: "#E5DDD0",
      secondary: "#FAF7F2",
      background: "#FFFFFF",
      surface: "#FFFFFF",
      foreground: "#18181B",
      mutedForeground: "#6B635B",
    });
    expect(vars["--primary-foreground"]).toBe("hsl(240 5.9% 10%)");
    expect(buildRootThemeCss(STORE_CONFIG.theme)).toContain("--primary:hsl(");
  });

  it("exposes standard STORE_CONFIG helpers", () => {
    expect(STORE_CONFIG.slug).toBeTruthy();
    expect(getWhatsappUrl("Teste")).toContain("https://wa.me/");
    expect(hasActivePhysicalStore()).toBe(true);
    expect(getPhysicalStoreMapsUrl()).toContain("google.com/maps");
  });
});
