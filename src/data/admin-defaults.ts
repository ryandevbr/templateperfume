import {
  getDefaultAnnouncement,
  getDefaultBannerAlt,
  getHeroImages,
  getStoreCoupons,
  getStoreEnableRental,
} from "@/config/store.config";
import { catalog, type CatalogPerfume } from "@/data/catalog";
import type {
  AdminProduct,
  Banner,
  Coupon,
  StoreData,
  StorePromotion,
} from "@/types";

export const defaultPromotion: StorePromotion = {
  promo_active: false,
  promo_badge: "CAMPANHA ESPECIAL",
  promo_title: "",
  promo_description: "",
  promo_highlight: "",
  promo_cta_label: "Aproveitar promoção",
  promo_cta_type: "vitrine",
};

export const emptyStoreData: StoreData = {
  products: [],
  coupons: [],
  banners: [],
  announcement: {
    active: Boolean(getDefaultAnnouncement()),
    text: getDefaultAnnouncement(),
    link: "#vitrine",
  },
  has_settings_row: false,
  promotion: { ...defaultPromotion },
  enable_rental: getStoreEnableRental(),
  first_viewed_at: null,
  view_count: 0,
  profile: { name: "Administradora", email: "", avatar: "" },
};

function parseCharacteristicLine(line: string, index: number): { attribute: string; value: string } {
  const clean = String(line ?? "").trim();
  const colonIdx = clean.indexOf(":");
  if (colonIdx > 0) {
    return {
      attribute: clean.slice(0, colonIdx).trim(),
      value: clean.slice(colonIdx + 1).trim(),
    };
  }
  return { attribute: `Nota ${index + 1}`, value: clean };
}

export function catalogToAdminProduct(item: CatalogPerfume): AdminProduct {
  const rawChars = Array.isArray(item.characteristics) ? item.characteristics : [];
  const rawSizes = Array.isArray(item.sizes) ? item.sizes : [];
  const imageUrl = item.image_url ?? "";
  return {
    id: item.id,
    name: item.name ?? "",
    sku: item.sku ?? "",
    category: item.category || "Compartilhável",
    material: item.material ?? "",
    price: Number(item.price ?? 0),
    sale_price: Number(item.sale_price ?? 0),
    is_on_sale: Boolean(item.is_on_sale),
    sale_label: item.sale_label ?? "",
    listing_type: "sale",
    rental_price: null,
    rental_period: null,
    image_url: imageUrl,
    images: imageUrl ? [imageUrl] : [],
    description: item.description ?? "",
    active: item.active !== false,
    featured: Boolean(item.featured),
    in_stock: item.in_stock !== false,
    characteristics: [
      ...(item.brand ? [{ attribute: "Marca", value: item.brand }] : []),
      ...(item.notes ? [{ attribute: "Acordes", value: item.notes }] : []),
      ...rawChars.map(parseCharacteristicLine).filter((c) => c.value !== ""),
    ],
    sizes: rawSizes.map((s) => s.label),
  };
}

const defaultBannerAlt = getDefaultBannerAlt();

const initialBanners: Banner[] = getHeroImages().map((imageUrl, idx) => ({
  id: `hero-${idx + 1}`,
  image_url: imageUrl,
  mobile_image_url: null,
  alt: defaultBannerAlt,
  active: true,
  filter: "",
  display_order: idx,
}));

const initialCoupons: Coupon[] = Object.entries(getStoreCoupons()).map(([code, value], idx) => ({
  id: `coupon-${idx + 1}`,
  code: code.toUpperCase().replace(/\s/g, ""),
  type: "percent",
  value: Number(value) || 0,
  min_order_value: 0,
  expires_at: "",
  active: true,
  allow_on_sale: true,
}));

export const initialAdminStoreData: StoreData = {
  products: (Array.isArray(catalog) ? catalog : []).map(catalogToAdminProduct),
  coupons: initialCoupons,
  banners: initialBanners,
  announcement: {
    active: Boolean(getDefaultAnnouncement()),
    text: getDefaultAnnouncement(),
    link: "#vitrine",
  },
  has_settings_row: false,
  promotion: { ...defaultPromotion },
  enable_rental: getStoreEnableRental(),
  first_viewed_at: null,
  view_count: 0,
  profile: { name: "Administradora", email: "", avatar: "" },
};

export const money = (n: number) =>
  (Number.isFinite(n) ? n : 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const priceOf = (p: AdminProduct | null | undefined) => {
  if (!p) return 0;
  return p.is_on_sale && Number(p.sale_price) > 0
    ? Number(p.sale_price)
    : Number(p.price ?? 0) || 0;
};
