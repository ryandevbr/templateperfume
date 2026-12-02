import {
  STORE_CONFIG,
  getStoreCoupons,
  getWhatsappUrl,
} from "@/config/store.config";
import { catalog, type CatalogPerfume, type ProductSize } from "@/data/catalog";
import { normalizeCode } from "@/services/couponService";
import type { AdminProduct, Coupon, ProductListingType } from "@/types";
import { cleanProductDescription, isProductSoldOut } from "@/utils/productStatus";

export interface StorefrontProduct {
  id: string;
  name: string;
  sku: string;
  brand: string;
  category: string;
  material: string;
  price: number;
  sale_price: number | null;
  is_on_sale: boolean;
  sale_label: string;
  listing_type: ProductListingType;
  rental_price: number | null;
  rental_period: string | null;
  image_url: string;
  images: string[];
  description: string;
  characteristics: string[];
  sizes: ProductSize[];
  active: boolean;
  featured: boolean;
  in_stock: boolean;
  sold_out: boolean;
  origin: string;
  notes: string;
}

export interface BagItem {
  productId: string;
  sizeMl: string;
  quantity: number;
}

export const money = (value: number) =>
  (Number.isFinite(value) ? value : 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

export const normalize = (s: string) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const sizePrice = (size: ProductSize) =>
  size.sale_price != null && size.sale_price > 0 ? size.sale_price : size.price;

export function catalogPerfumeToStorefront(p: CatalogPerfume): StorefrontProduct {
  const safeSizes = Array.isArray(p.sizes) ? p.sizes : [];
  const safeChars = Array.isArray(p.characteristics) ? p.characteristics : [];
  const imgUrl = (p.image_url ?? "").trim();
  return {
    id: p.id,
    name: p.name ?? "",
    sku: p.sku ?? "",
    brand: p.brand || p.category || STORE_CONFIG.name,
    category: p.category || "Geral",
    material: p.material ?? "",
    price: Number(p.price ?? 0),
    sale_price: p.sale_price != null && Number(p.sale_price) > 0 ? Number(p.sale_price) : null,
    is_on_sale: Boolean(p.is_on_sale),
    sale_label: p.sale_label || "Promoção",
    listing_type: "sale",
    rental_price: null,
    rental_period: null,
    image_url: imgUrl,
    images: imgUrl ? [imgUrl] : [],
    description: p.description ?? "",
    characteristics: safeChars,
    sizes: safeSizes,
    active: p.active !== false,
    featured: Boolean(p.featured),
    in_stock: Boolean(p.in_stock),
    sold_out: false,
    origin: p.origin ?? "",
    notes: p.notes ?? "",
  };
}

export function adminProductToStorefront(p: AdminProduct): StorefrontProduct {
  const rawChars = Array.isArray(p?.characteristics) ? p.characteristics : [];
  const rawSizes = Array.isArray(p?.sizes) ? p.sizes : [];
  const imgUrl = typeof p?.image_url === "string" ? p.image_url.trim() : "";
  const safeImages =
    Array.isArray(p?.images) && p.images.length > 0
      ? p.images.filter((u): u is string => typeof u === "string" && u.trim() !== "")
      : imgUrl
        ? [imgUrl]
        : [];

  let brand = "";
  let notes = "";
  const formattedChars: string[] = [];

  for (const item of rawChars) {
    if (!item || typeof item !== "object") continue;
    const attr = String(item.attribute ?? "").trim();
    const val = String(item.value ?? "").trim();
    if (!attr && !val) continue;
    const attrKey = normalize(attr);
    if (!brand && (attrKey === "marca" || attrKey === "casa" || attrKey === "grife")) {
      brand = val;
      continue;
    }
    if (!notes && (attrKey === "acordes" || attrKey === "notas")) {
      notes = val;
    }
    formattedChars.push(attr && val ? `${attr}: ${val}` : val || attr);
  }

  const basePrice = Number.isFinite(Number(p?.price)) ? Number(p.price) : 0;
  const rawSale = Number(p?.sale_price ?? 0);
  const isOnSale = Boolean(p?.is_on_sale && rawSale > 0 && rawSale < basePrice);
  const salePrice = isOnSale ? rawSale : null;

  const mappedSizes: ProductSize[] = rawSizes
    .filter((s): s is string => typeof s === "string" && s.trim() !== "")
    .map((s) => {
      const clean = s.trim();
      const shortMatch = /^(\d+\s*ml)\b/i.exec(clean);
      const shortMl = shortMatch?.[1]?.replace(/\s+/g, "") ?? clean;
      return {
        label: clean,
        ml: shortMl,
        price: basePrice,
        sale_price: salePrice,
      };
    });

  const soldOut = isProductSoldOut(p);
  const cleanedDesc = cleanProductDescription(p?.description);

  if (!notes) {
    const firstValues = rawChars
      .map((c) => String(c?.value ?? "").trim())
      .filter(Boolean)
      .slice(0, 2);
    notes = firstValues.join(" • ") || p?.material || cleanedDesc.slice(0, 80);
  }

  return {
    id: String(p?.id ?? ""),
    name: String(p?.name ?? ""),
    sku: String(p?.sku ?? ""),
    brand: brand || p?.category || STORE_CONFIG.name,
    category: (p?.category ?? "").trim() || "Geral",
    material: (p?.material ?? "").trim(),
    price: basePrice,
    sale_price: salePrice,
    is_on_sale: isOnSale,
    sale_label: (p?.sale_label ?? "").trim() || "Promoção",
    listing_type: p?.listing_type ?? "sale",
    rental_price:
      p?.rental_price != null && Number(p.rental_price) > 0 ? Number(p.rental_price) : null,
    rental_period: (p?.rental_period ?? "").trim() || null,
    image_url: imgUrl || safeImages[0] || "",
    images: safeImages,
    description: cleanedDesc,
    characteristics: formattedChars,
    sizes: mappedSizes,
    active: p?.active !== false,
    featured: Boolean(p?.featured),
    in_stock: Boolean(p?.in_stock) && !soldOut,
    sold_out: soldOut,
    origin: p?.category ?? "",
    notes,
  };
}

export const FALLBACK_STOREFRONT_PRODUCTS: StorefrontProduct[] = (
  Array.isArray(catalog) ? catalog : []
).map(catalogPerfumeToStorefront);

export function getEffectiveSize(
  product: StorefrontProduct,
  selectedMl = "",
  preferDecant = false,
): ProductSize {
  const safeSizes = Array.isArray(product.sizes) ? product.sizes : [];
  if (safeSizes.length === 0) {
    return {
      label: "",
      ml: "",
      price: product.price,
      sale_price: product.is_on_sale ? product.sale_price : null,
    };
  }
  const exact = safeSizes.find((s) => s.ml === selectedMl || s.label === selectedMl);
  if (exact) return exact;
  if (preferDecant) {
    const decant = safeSizes.find((s) => normalize(s.label).includes("decant"));
    if (decant) return decant;
  }
  return safeSizes.at(-1) ?? safeSizes[0]!;
}

export function buildStorefrontFilters(
  products: StorefrontProduct[],
  extraCategories: string[] = [],
  extraMaterials: string[] = [],
  enableRental = false,
): string[] {
  const safeProducts = Array.isArray(products) ? products.filter((p) => p?.active) : [];
  const seen = new Set<string>();
  const out: string[] = [];

  const push = (label: string) => {
    const clean = String(label ?? "").trim();
    if (!clean) return;
    const key = normalize(clean);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };

  push("Todos");
  if (safeProducts.some((p) => p.is_on_sale)) {
    push("Promoções");
  }
  if (
    enableRental &&
    safeProducts.some((p) => p.listing_type === "rental" || p.listing_type === "both")
  ) {
    push("Para Alugar");
  }
  if (
    safeProducts.some(
      (p) =>
        normalize(p.category).includes("decant") ||
        (Array.isArray(p.sizes) && p.sizes.some((s) => normalize(s.label).includes("decant"))),
    )
  ) {
    push("Decants");
  }

  for (const p of safeProducts) {
    push(p.category);
    if (p.origin && normalize(p.origin) !== normalize(p.category)) {
      push(p.origin);
    }
  }
  for (const c of Array.isArray(extraCategories) ? extraCategories : []) {
    if (safeProducts.some((p) => normalize(p.category) === normalize(c))) {
      push(c);
    }
  }
  for (const p of safeProducts) {
    if (p.material) push(p.material);
  }
  for (const m of Array.isArray(extraMaterials) ? extraMaterials : []) {
    if (safeProducts.some((p) => normalize(p.material).includes(normalize(m)))) {
      push(m);
    }
  }

  return out;
}

export function matchesProduct(
  p: CatalogPerfume | StorefrontProduct,
  filter: string,
  query: string,
): boolean {
  if (!p || !p.active) return false;
  const safeChars = Array.isArray(p.characteristics) ? p.characteristics : [];
  const safeSizes = Array.isArray(p.sizes) ? p.sizes : [];
  const text = normalize(
    [
      p.name,
      p.sku,
      p.brand,
      p.category,
      p.material,
      p.notes,
      p.origin,
      p.description,
      ...safeChars,
      ...safeSizes.map((s) => s.label),
    ].join(" "),
  );

  const normalizedQuery = normalize(query.trim());
  if (normalizedQuery && !text.includes(normalizedQuery)) return false;

  const cleanFilter = String(filter ?? "Todos").trim();
  const filterKey = normalize(cleanFilter);
  if (!cleanFilter || filterKey === "todos") return true;
  if (filterKey === "promocoes") return Boolean(p.is_on_sale);
  if (filterKey === "para alugar") {
    const lt = "listing_type" in p ? p.listing_type : "sale";
    return lt === "rental" || lt === "both";
  }
  if (filterKey === "decants") {
    return (
      normalize(p.category).includes("decant") ||
      safeSizes.some((s) => normalize(s.label).includes("decant"))
    );
  }
  if (filterKey === "oriental / arabe") {
    return text.includes("oriental") || normalize(p.origin) === "perfumes arabes";
  }
  if (filterKey === "doce / gourmand") {
    return text.includes("doce") || text.includes("gourmand");
  }
  if (
    normalize(p.category) === filterKey ||
    normalize(p.material) === filterKey ||
    normalize(p.origin) === filterKey
  ) {
    return true;
  }
  return text.includes(filterKey);
}

export function getBagLine(
  item: BagItem,
  products: StorefrontProduct[] = FALLBACK_STOREFRONT_PRODUCTS,
) {
  const safeProducts = Array.isArray(products) ? products : FALLBACK_STOREFRONT_PRODUCTS;
  const product = safeProducts.find((p) => p.id === item.productId);
  if (!product) return null;
  const safeSizes = Array.isArray(product.sizes) ? product.sizes : [];
  const size: ProductSize | undefined =
    safeSizes.length === 0
      ? {
          label: "Padrão",
          ml: "",
          price: product.price,
          sale_price: product.is_on_sale ? product.sale_price : null,
        }
      : safeSizes.find((s) => s.ml === item.sizeMl || s.label === item.sizeMl);
  if (!size) return null;
  return {
    product,
    size,
    quantity: item.quantity,
    total: Math.round(sizePrice(size) * item.quantity * 100) / 100,
  };
}

export interface BagTotalsResult {
  subtotal: number;
  discount: number;
  total: number;
  error?: string;
  appliedCode?: string;
}

export function bagTotals(
  items: BagItem[],
  couponCode: string,
  options?: {
    products?: StorefrontProduct[];
    remoteCoupons?: Coupon[];
    hasRemoteCouponsLoaded?: boolean;
  },
) {
  const safeItems = Array.isArray(items) ? items : [];
  const products = options?.products ?? FALLBACK_STOREFRONT_PRODUCTS;
  const lines = safeItems
    .map((item) => getBagLine(item, products))
    .filter((line): line is NonNullable<ReturnType<typeof getBagLine>> => line !== null);

  const subtotal =
    Math.round(lines.reduce((sum, line) => sum + line.total, 0) * 100) / 100;

  const cleanCode = normalizeCode(couponCode ?? "");
  if (!cleanCode) {
    return { subtotal, discount: 0, total: subtotal };
  }

  const remoteCoupons = Array.isArray(options?.remoteCoupons) ? options.remoteCoupons : [];
  if (remoteCoupons.length > 0 || options?.hasRemoteCouponsLoaded) {
    const matched = remoteCoupons.find((c) => normalizeCode(c.code) === cleanCode);
    if (!matched) {
      // Fallback para cupons de STORE_CONFIG quando a tabela remota estiver vazia
      if (remoteCoupons.length === 0) {
        const configCoupons = getStoreCoupons();
        const pct = configCoupons[cleanCode];
        if (typeof pct === "number" && pct > 0) {
          const discount = Math.round(subtotal * pct) / 100;
          return {
            subtotal,
            discount,
            total: Math.round((subtotal - discount) * 100) / 100,
          };
        }
      }
      return { subtotal, discount: 0, total: subtotal };
    }

    const today = new Date().toISOString().slice(0, 10);
    if (!matched.active || (matched.expires_at && matched.expires_at < today)) {
      return { subtotal, discount: 0, total: subtotal };
    }

    const eligible = lines
      .filter((line) => matched.allow_on_sale || !(line.size.sale_price != null && line.size.sale_price > 0))
      .reduce((sum, line) => sum + line.total, 0);

    if (eligible <= 0 || eligible < matched.min_order_value) {
      return { subtotal, discount: 0, total: subtotal };
    }

    const rawDiscount =
      matched.type === "percent" ? (eligible * matched.value) / 100 : matched.value;
    const discount = Math.round(Math.min(eligible, rawDiscount) * 100) / 100;
    return {
      subtotal,
      discount,
      total: Math.round((subtotal - discount) * 100) / 100,
    };
  }

  const configCoupons = getStoreCoupons();
  const pct = configCoupons[cleanCode];
  const discount = typeof pct === "number" && pct > 0 ? Math.round(subtotal * pct) / 100 : 0;
  return {
    subtotal,
    discount,
    total: Math.round((subtotal - discount) * 100) / 100,
  };
}

export function validateBagCoupon(
  items: BagItem[],
  rawCode: string,
  products: StorefrontProduct[],
  remoteCoupons: Coupon[],
): { valid: boolean; code: string; message: string } {
  const cleanCode = normalizeCode(rawCode ?? "");
  if (!cleanCode) {
    return { valid: false, code: "", message: "Informe um código de cupom." };
  }

  const safeCoupons = Array.isArray(remoteCoupons) ? remoteCoupons : [];
  if (safeCoupons.length > 0) {
    const matched = safeCoupons.find((c) => normalizeCode(c.code) === cleanCode);
    if (!matched) {
      return { valid: false, code: "", message: "Cupom inválido. Confira o código." };
    }
    const today = new Date().toISOString().slice(0, 10);
    if (!matched.active) {
      return { valid: false, code: "", message: "Este cupom não está ativo." };
    }
    if (matched.expires_at && matched.expires_at < today) {
      return { valid: false, code: "", message: "Este cupom expirou." };
    }
    const lines = (Array.isArray(items) ? items : [])
      .map((item) => getBagLine(item, products))
      .filter((line): line is NonNullable<ReturnType<typeof getBagLine>> => line !== null);
    const eligible = lines
      .filter(
        (line) =>
          matched.allow_on_sale || !(line.size.sale_price != null && line.size.sale_price > 0),
      )
      .reduce((sum, line) => sum + line.total, 0);

    if (eligible <= 0) {
      return {
        valid: false,
        code: "",
        message: "Este cupom não se aplica a itens já em promoção.",
      };
    }
    if (eligible < matched.min_order_value) {
      return {
        valid: false,
        code: "",
        message: `Pedido mínimo de ${money(matched.min_order_value)} em itens elegíveis.`,
      };
    }

    const label =
      matched.type === "percent" ? `${matched.value}% de desconto` : `${money(matched.value)} OFF`;
    return { valid: true, code: matched.code, message: `Cupom aplicado: ${label}.` };
  }

  const configCoupons = getStoreCoupons();
  const pct = configCoupons[cleanCode];
  if (typeof pct === "number" && pct > 0) {
    return {
      valid: true,
      code: cleanCode,
      message: `Cupom aplicado: ${pct}% de desconto.`,
    };
  }

  return { valid: false, code: "", message: "Cupom inválido. Confira o código." };
}

export function orderMessage(
  items: BagItem[],
  coupon: string,
  name: string,
  city: string,
  options?: {
    products?: StorefrontProduct[];
    remoteCoupons?: Coupon[];
  },
) {
  const products = options?.products ?? FALLBACK_STOREFRONT_PRODUCTS;
  const totals = bagTotals(items, coupon, {
    products,
    ...(options?.remoteCoupons ? { remoteCoupons: options.remoteCoupons } : {}),
  });
  const lines = (Array.isArray(items) ? items : []).flatMap((item) => {
    const line = getBagLine(item, products);
    if (!line) return [];
    const sizePart = line.size.ml ? ` — ${line.size.label}` : "";
    return [`• ${line.product.name}${sizePart} | Qtd: ${line.quantity} | ${money(line.total)}`];
  });

  const cleanCoupon = normalizeCode(coupon ?? "");
  const discountLabel = totals.discount > 0 && cleanCoupon ? ` (${cleanCoupon})` : "";

  return [
    `Olá, ${STORE_CONFIG.name}! Gostaria de fazer um pedido.`,
    ``,
    `Nome: ${name.trim()}`,
    `Cidade/CEP: ${city.trim()}`,
    ``,
    ...lines,
    ``,
    `Subtotal: ${money(totals.subtotal)}`,
    `Desconto${discountLabel}: ${money(totals.discount)}`,
    `Total estimado: ${money(totals.total)}`,
    ``,
    `Frete e disponibilidade a confirmar.`,
  ].join("\n");
}

export function whatsappUrl(message: string) {
  return getWhatsappUrl(message);
}

export function themeContrast(hex: string) {
  const rgb = String(hex ?? "")
    .replace("#", "")
    .match(/.{2}/g)
    ?.map((v) => parseInt(v, 16) / 255);
  if (!rgb || rgb.length !== 3) return "#FFFFFF";
  const linear = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lum = (linear[0] ?? 0) * 0.2126 + (linear[1] ?? 0) * 0.7152 + (linear[2] ?? 0) * 0.0722;
  return (lum + 0.05) / 0.05 > 1.05 / (lum + 0.05) ? "#18181B" : "#FFFFFF";
}
