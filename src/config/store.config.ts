import defaultHeroEditorial from "@/assets/perfume-editorial.jpg";

export type StoreNiche =
  | "perfumaria"
  | "perfumes"
  | "fragrancias"
  | "cosmeticos"
  | "beleza"
  | "moda"
  | "calcados"
  | "acessorios"
  | "semijoias"
  | "outros";

export interface PhysicalStoreConfig {
  active: boolean;
  title: string;
  address: string;
  cityState: string;
  hours?: string | undefined;
  mapsQuery?: string | undefined;
  mapsUrl?: string | undefined;
  hasPhysicalStore?: boolean | undefined;
}

export interface StoreThemeConfig {
  primary: string;
  primaryHover: string;
  secondary: string;
  background: string;
  surface: string;
  foreground: string;
  mutedForeground: string;
}

export interface StoreHeroConfig {
  image?: string | undefined;
  images?: string[] | undefined;
  badge: string;
  title: string;
  subtitle: string;
}

export interface StoreConfig {
  slug: string;
  siteUrl?: string | undefined;
  name: string;
  niche: StoreNiche;
  enableAiDemoPricing: boolean;
  enable_rental?: boolean | undefined;
  whatsapp: string;
  whatsappDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  physicalStore?: PhysicalStoreConfig | undefined;
  theme: StoreThemeConfig;
  hero: StoreHeroConfig;
  defaultAnnouncement: string;
  coupons?: Record<string, number> | undefined;
}

export const STORE_CONFIG = {
  slug: import.meta.env.VITE_STORE_SLUG || "maison-ambar",
  siteUrl: "https://templateperfume.vercel.app",
  name: "Maison Âmbar",
  niche: "perfumaria" as StoreNiche,
  enableAiDemoPricing: true,
  whatsapp: "5531997515006",
  whatsappDisplay: "(31) 99751-5006",
  instagramHandle: "@Perfumedoperfil",
  instagramUrl: "https://www.instagram.com/perfumedoperfil/",
  physicalStore: {
    active: true,
    title: "Boutique Física Maison Âmbar",
    address: "Rua Minas Gerais, 100, Cachoeira do Vale, Timóteo - MG",
    cityState: "Timóteo - MG",
    hours: "Seg a Sex 9h–18h • Sáb 9h–13h",
    mapsQuery: "Rua Minas Gerais, 100, Cachoeira do Vale, Timóteo - MG",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Rua%20Minas%20Gerais%2C%20100%2C%20Cachoeira%20do%20Vale%2C%20Tim%C3%B3teo%20-%20MG",
  },
  theme: {
    primary: "#A67C37",
    primaryHover: "#8C662B",
    secondary: "#F5EFE6",
    background: "#FAF7F2",
    surface: "#FFFFFF",
    foreground: "#18181B",
    mutedForeground: "#6B635B",
  },
  hero: {
    badge: "Perfumaria Selecionada",
    title: "Sua assinatura olfativa em cada detalhe.",
    subtitle:
      "Fragrâncias que despertam memórias, revelam sua essência e tornam cada momento inesquecível. Descubra a sua.",
  },
  defaultAnnouncement:
    "Fragrâncias 100% originais • Pronta entrega e envio para todo o Brasil • Use PRIMEIRACOMPRA para 10% OFF",
};

export const storeConfig = STORE_CONFIG;

const safeConfig = (): Partial<StoreConfig> =>
  (STORE_CONFIG && typeof STORE_CONFIG === "object" ? STORE_CONFIG : {}) as Partial<StoreConfig>;

export const ACTIVE_STORE_SLUG =
  String((import.meta.env.VITE_STORE_SLUG ?? "").trim() || safeConfig().slug || "maison-ambar")
    .trim()
    .toLowerCase() || "maison-ambar";

export const DEFAULT_HERO_IMAGE: string = defaultHeroEditorial;

export function getHeroImages(): string[] {
  const hero = safeConfig().hero;
  if (Array.isArray(hero?.images) && hero.images.length > 0) {
    return hero.images.filter(
      (item): item is string => typeof item === "string" && item.trim() !== "",
    );
  }
  if (typeof hero?.image === "string" && hero.image.trim() !== "") {
    return [hero.image.trim()];
  }
  return [DEFAULT_HERO_IMAGE];
}

export function getStoreCoupons(): Record<string, number> {
  const raw = safeConfig().coupons;
  return raw && typeof raw === "object" ? raw : { PRIMEIRACOMPRA: 10 };
}

export function getDefaultAnnouncement(): string {
  return String(safeConfig().defaultAnnouncement ?? "").trim();
}

export function getStoreEnableRental(): boolean {
  return Boolean(safeConfig().enable_rental ?? false);
}

export function getPhysicalStore(): PhysicalStoreConfig | undefined {
  return safeConfig().physicalStore;
}

export const PERFUMERY_SIZES = [
  "5ml (Decant)",
  "10ml (Decant)",
  "30ml",
  "50ml",
  "60ml",
  "75ml",
  "80ml",
  "100ml",
  "105ml",
  "200ml",
] as const;

export const QUICK_SIZES = [
  "PP",
  "P",
  "M",
  "G",
  "GG",
  "G1",
  "Tamanho Único",
  "36",
  "38",
  "40",
  "42",
  "44",
] as const;

export const SHOE_SIZES = [
  "33",
  "34",
  "35",
  "36",
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
] as const;

export interface NicheCatalogDefaults {
  categories: readonly string[];
  materials: readonly string[];
}

const PERFUMERY_CATALOG_DEFAULTS: NicheCatalogDefaults = {
  categories: [
    "Masculino",
    "Feminino",
    "Compartilhável",
    "Perfumes Árabes",
    "Importados",
    "Contratipos",
    "Decants",
    "Kits & Presentes",
  ],
  materials: [
    "Oriental • Amadeirado",
    "Aromático • Amadeirado",
    "Cítrico • Amadeirado",
    "Floral • Oriental",
    "Floral • Frutado",
    "Doce • Gourmand",
    "Doce • Amadeirado",
    "Fresco • Cítrico",
  ],
};

const COSMETICS_CATALOG_DEFAULTS: NicheCatalogDefaults = {
  categories: [
    "Perfumaria",
    "Hidratantes & Body Splash",
    "Cuidados Faciais",
    "Cuidados Corporais",
    "Maquiagem",
    "Kits & Presentes",
  ],
  materials: ["Floral", "Adocicado", "Cítrico", "Amadeirado", "Suave", "Vegano"],
};

export const NICHE_CATALOG_DEFAULTS: Record<StoreNiche, NicheCatalogDefaults> = {
  perfumaria: PERFUMERY_CATALOG_DEFAULTS,
  perfumes: PERFUMERY_CATALOG_DEFAULTS,
  fragrancias: PERFUMERY_CATALOG_DEFAULTS,
  cosmeticos: COSMETICS_CATALOG_DEFAULTS,
  beleza: COSMETICS_CATALOG_DEFAULTS,
  acessorios: {
    categories: ["Anéis", "Colares", "Brincos", "Pulseiras", "Tornozeleiras", "Conjuntos"],
    materials: ["Prata 925", "Semijoia", "Folheado", "Aço Inox", "Bijuteria Fina"],
  },
  semijoias: {
    categories: ["Anéis", "Colares", "Brincos", "Pulseiras", "Tornozeleiras", "Conjuntos"],
    materials: ["Prata 925", "Semijoia", "Banho de Ouro 18k", "Ródio Branco", "Aço Inox"],
  },
  moda: {
    categories: [
      "Vestidos",
      "Conjuntos",
      "Blusas & Croppeds",
      "Calças",
      "Shorts & Saias",
      "Macaquinhos & Macacões",
      "Tricot & Inverno",
      "Moda Praia",
    ],
    materials: [
      "Alfaiataria",
      "Linho",
      "Viscolinho",
      "Algodão",
      "Crepe",
      "Canelado",
      "Tricot",
      "Jeans",
      "Poliamida",
    ],
  },
  calcados: {
    categories: [
      "Sandálias",
      "Rasteiras",
      "Tênis",
      "Botas",
      "Scarpins",
      "Sapatilhas",
      "Mules & Tamancos",
      "Chinelos & Slides",
    ],
    materials: [
      "Couro",
      "Couro Sintético",
      "Camurça",
      "Nobuck",
      "Verniz",
      "Napa",
      "Têxtil / Malha",
      "Borracha / EVA",
    ],
  },
  outros: {
    categories: ["Destaques", "Lançamentos", "Mais Vendidos", "Kits", "Promoções"],
    materials: ["Tradicional", "Importado", "Exclusivo", "Edição Limitada"],
  },
};

export const NICHE_DEFAULT_CATEGORIES: Record<StoreNiche, readonly string[]> = {
  perfumaria: NICHE_CATALOG_DEFAULTS.perfumaria.categories,
  perfumes: NICHE_CATALOG_DEFAULTS.perfumes.categories,
  fragrancias: NICHE_CATALOG_DEFAULTS.fragrancias.categories,
  cosmeticos: NICHE_CATALOG_DEFAULTS.cosmeticos.categories,
  beleza: NICHE_CATALOG_DEFAULTS.beleza.categories,
  acessorios: NICHE_CATALOG_DEFAULTS.acessorios.categories,
  semijoias: NICHE_CATALOG_DEFAULTS.semijoias.categories,
  moda: NICHE_CATALOG_DEFAULTS.moda.categories,
  calcados: NICHE_CATALOG_DEFAULTS.calcados.categories,
  outros: NICHE_CATALOG_DEFAULTS.outros.categories,
};

export const NICHE_DEFAULT_MATERIALS: Record<StoreNiche, readonly string[]> = {
  perfumaria: NICHE_CATALOG_DEFAULTS.perfumaria.materials,
  perfumes: NICHE_CATALOG_DEFAULTS.perfumes.materials,
  fragrancias: NICHE_CATALOG_DEFAULTS.fragrancias.materials,
  cosmeticos: NICHE_CATALOG_DEFAULTS.cosmeticos.materials,
  beleza: NICHE_CATALOG_DEFAULTS.beleza.materials,
  acessorios: NICHE_CATALOG_DEFAULTS.acessorios.materials,
  semijoias: NICHE_CATALOG_DEFAULTS.semijoias.materials,
  moda: NICHE_CATALOG_DEFAULTS.moda.materials,
  calcados: NICHE_CATALOG_DEFAULTS.calcados.materials,
  outros: NICHE_CATALOG_DEFAULTS.outros.materials,
};

export function resolveSafeNiche(niche: unknown = safeConfig().niche): StoreNiche {
  const raw = String(niche ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (raw && raw in NICHE_CATALOG_DEFAULTS) {
    return raw as StoreNiche;
  }
  if (raw.includes("perfum") || raw.includes("fragranc") || raw.includes("aroma")) {
    return "perfumaria";
  }
  if (raw.includes("cosmetic") || raw.includes("beleza") || raw.includes("maqui")) {
    return "cosmeticos";
  }
  if (raw.includes("calcad") || raw.includes("sapat") || raw.includes("tenis")) {
    return "calcados";
  }
  if (raw.includes("joia")) {
    return "semijoias";
  }
  if (raw.includes("acessor")) {
    return "acessorios";
  }
  if (raw.includes("moda") || raw.includes("roupa") || raw.includes("vest")) {
    return "moda";
  }
  return "perfumaria";
}

export function getNicheCatalogDefaults(niche: unknown = safeConfig().niche): NicheCatalogDefaults {
  const resolved = resolveSafeNiche(niche);
  return NICHE_CATALOG_DEFAULTS[resolved] ?? PERFUMERY_CATALOG_DEFAULTS;
}

export function isPerfumeryNiche(niche: unknown = safeConfig().niche): boolean {
  const resolved = resolveSafeNiche(niche);
  return (
    resolved === "perfumaria" ||
    resolved === "perfumes" ||
    resolved === "fragrancias" ||
    resolved === "cosmeticos" ||
    resolved === "beleza"
  );
}

export function isFashionNiche(niche: unknown = safeConfig().niche): boolean {
  return resolveSafeNiche(niche) === "moda";
}

export function isFootwearNiche(niche: unknown = safeConfig().niche): boolean {
  return resolveSafeNiche(niche) === "calcados";
}

export function supportsSizes(niche: unknown = safeConfig().niche): boolean {
  const resolved = resolveSafeNiche(niche);
  return (
    resolved === "perfumaria" ||
    resolved === "perfumes" ||
    resolved === "fragrancias" ||
    resolved === "moda" ||
    resolved === "calcados"
  );
}

export function getQuickSizesForNiche(niche: unknown = safeConfig().niche): readonly string[] {
  const resolved = resolveSafeNiche(niche);
  if (resolved === "perfumaria" || resolved === "perfumes" || resolved === "fragrancias") {
    return PERFUMERY_SIZES;
  }
  if (resolved === "calcados") return SHOE_SIZES;
  return QUICK_SIZES;
}

export function getNicheDisplayName(niche: unknown = safeConfig().niche): string {
  const resolved = resolveSafeNiche(niche);
  if (resolved === "perfumaria" || resolved === "perfumes" || resolved === "fragrancias") {
    return "Perfumaria Selecionada";
  }
  if (resolved === "cosmeticos" || resolved === "beleza") return "Perfumaria & Cosméticos";
  if (resolved === "moda") return "Moda Feminina";
  if (resolved === "calcados") return "Calçados";
  if (resolved === "acessorios" || resolved === "semijoias") return "Acessórios";
  return "Catálogo Selecionado";
}

export function getMaterialLabel(niche: unknown = safeConfig().niche): string {
  if (isPerfumeryNiche(niche)) return "Família Olfativa";
  if (resolveSafeNiche(niche) === "moda") return "Tecido";
  return "Material";
}

export function getMaterialLabelPlural(niche: unknown = safeConfig().niche): string {
  if (isPerfumeryNiche(niche)) return "Famílias Olfativas";
  if (resolveSafeNiche(niche) === "moda") return "Tecidos";
  return "Materiais";
}

export function getDefaultBannerAlt(storeName: string = String(safeConfig().name ?? "Loja")): string {
  return `Banner ${storeName || "Loja"}`;
}

export function toggleQuickSize(
  currentSizes: string[] | null | undefined,
  size: string,
): string[] {
  const safeCurrent = Array.isArray(currentSizes) ? currentSizes : [];
  const exists = safeCurrent.includes(size);
  const next = exists ? safeCurrent.filter((item) => item !== size) : [...safeCurrent, size];
  const canonical = [
    ...PERFUMERY_SIZES,
    ...QUICK_SIZES,
    ...SHOE_SIZES.filter((s) => !(QUICK_SIZES as readonly string[]).includes(s)),
  ];
  const orderIndex = new Map<string, number>(canonical.map((label, index) => [label, index]));
  return [...next].sort((a, b) => {
    const idxA = orderIndex.get(a);
    const idxB = orderIndex.get(b);
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

export function getWhatsappUrl(
  message?: string,
  whatsappNumber: string = String(safeConfig().whatsapp ?? ""),
): string {
  const digits = String(whatsappNumber || safeConfig().whatsapp || "").replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function hasActivePhysicalStore(config?: Partial<StoreConfig>): boolean {
  const target = config ?? safeConfig();
  return Boolean(target?.physicalStore?.active);
}

export function getPhysicalStoreMapsUrl(store?: PhysicalStoreConfig): string {
  const ps = store ?? safeConfig().physicalStore;
  if (!ps) return "https://www.google.com/maps";
  const explicitUrl = String(ps.mapsUrl ?? "").trim();
  if (explicitUrl) return explicitUrl;
  const query =
    String(ps.mapsQuery ?? "").trim() ||
    [ps.address, ps.cityState].filter(Boolean).join(", ");
  if (!query) return "https://www.google.com/maps";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
