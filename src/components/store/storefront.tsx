import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Instagram,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  STORE_CONFIG,
  getDefaultAnnouncement,
  getNicheDisplayName,
  getPhysicalStore,
  getPhysicalStoreMapsUrl,
  getStoreCoupons,
  getWhatsappUrl,
  hasActivePhysicalStore,
} from "@/config/store.config";
import {
  FALLBACK_STOREFRONT_PRODUCTS,
  adminProductToStorefront,
  bagTotals,
  buildStorefrontFilters,
  getBagLine,
  getEffectiveSize,
  money,
  orderMessage,
  sizePrice,
  validateBagCoupon,
  whatsappUrl,
  type BagItem,
  type StorefrontProduct,
} from "@/lib/shop";
import { applyStoreTheme, contrastRatio } from "@/lib/store-theme";
import { useCatalogOptions } from "@/services/catalogOptionsService";
import { useStore as useRemoteStore } from "@/services/storeService";
import type { Banner, Coupon, StorePromotion } from "@/types";

interface StoreContextValue {
  items: BagItem[];
  products: StorefrontProduct[];
  banners: Banner[];
  coupons: Coupon[];
  filters: string[];
  promotion: StorePromotion | null;
  enableRental: boolean;
  loading: boolean;
  isRemote: boolean;
  add: (p: StorefrontProduct, ml?: string) => void;
  openBag: () => void;
  openProduct: (id: string) => void;
  openRental: (p: StorefrontProduct) => void;
  recommend: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Store provider missing");
  return value;
}

export function Brand({ invertForDarkFooter = false }: { invertForDarkFooter?: boolean }) {
  const [logoFailed, setLogoFailed] = useState(false);

  if (!logoFailed) {
    return (
      <img
        src="/logo.png"
        alt={STORE_CONFIG.name}
        onError={() => setLogoFailed(true)}
        className={`h-11 sm:h-12 md:h-14 w-auto max-w-[200px] sm:max-w-[240px] object-contain ${
          invertForDarkFooter ? "" : ""
        }`}
      />
    );
  }

  const initial = STORE_CONFIG.name.trim().charAt(0).toUpperCase() || "M";
  return (
    <span className="wordmark">
      <span className="brand-emblem">
        {initial}
        <span className="sr-only">{STORE_CONFIG.name}</span>
      </span>
      <span>
        <span className="brand-name">{STORE_CONFIG.name}</span>
        <span className="brand-subtitle">{getNicheDisplayName()}</span>
      </span>
    </span>
  );
}

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminOrLoginRoute =
    location.pathname.startsWith("/admin") || location.pathname.startsWith("/login");

  const {
    data: remoteData,
    loading: remoteLoading,
    isRemote,
  } = useRemoteStore({ scope: "public", enabled: !isAdminOrLoginRoute });
  const { categoryNames, materialNames } = useCatalogOptions({
    enabled: !isAdminOrLoginRoute,
    autoSeed: false,
  });

  const [items, setItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [shareNotice, setShareNotice] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponNote, setCouponNote] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [summary, setSummary] = useState("");

  const [rentalProduct, setRentalProduct] = useState<StorefrontProduct | null>(null);
  const [rentalDate, setRentalDate] = useState("");

  useEffect(() => {
    applyStoreTheme(STORE_CONFIG.theme, STORE_CONFIG.name);
  }, []);

  const products = useMemo<StorefrontProduct[]>(() => {
    if (isRemote) {
      const remoteProducts = Array.isArray(remoteData?.products) ? remoteData.products : [];
      return remoteProducts.map(adminProductToStorefront);
    }
    const localProducts = Array.isArray(remoteData?.products) ? remoteData.products : [];
    if (localProducts.length > 0) {
      return localProducts.map(adminProductToStorefront);
    }
    return FALLBACK_STOREFRONT_PRODUCTS;
  }, [isRemote, remoteData?.products]);

  const banners = useMemo<Banner[]>(() => {
    const raw = Array.isArray(remoteData?.banners) ? remoteData.banners : [];
    return raw.filter((b) => b && b.active && Boolean(b.image_url));
  }, [remoteData?.banners]);

  const coupons = useMemo<Coupon[]>(() => {
    const raw = Array.isArray(remoteData?.coupons) ? remoteData.coupons : [];
    return raw.filter((c) => c && c.active);
  }, [remoteData?.coupons]);

  const enableRental = Boolean(remoteData?.enable_rental);

  const filters = useMemo(
    () => buildStorefrontFilters(products, categoryNames, materialNames, enableRental),
    [products, categoryNames, materialNames, enableRental],
  );

  const id = new URLSearchParams(location.searchStr).get("produto");
  const product = useMemo(
    () => (id ? products.find((p) => p.id === id && p.active) ?? null : null),
    [id, products],
  );

  const hasSizes = Boolean(product && Array.isArray(product.sizes) && product.sizes.length > 0);
  const variant = useMemo(() => {
    if (!product) return undefined;
    if (!hasSizes) {
      return getEffectiveSize(product);
    }
    return product.sizes.find((s) => s.ml === selectedSize || s.label === selectedSize);
  }, [product, hasSizes, selectedSize]);

  useEffect(() => {
    if (product && Array.isArray(product.sizes) && product.sizes.length === 1) {
      setSelectedSize(product.sizes[0]?.ml ?? "");
    } else {
      setSelectedSize("");
    }
    setShareNotice("");
  }, [id, product]);

  if (isAdminOrLoginRoute) {
    return <>{children}</>;
  }

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const totals = bagTotals(items, coupon, {
    products,
    remoteCoupons: coupons,
    hasRemoteCouponsLoaded: isRemote && !remoteLoading,
  });

  const add = (p: StorefrontProduct, ml = "") => {
    if (!p.in_stock) return;
    const safeSizes = Array.isArray(p.sizes) ? p.sizes : [];
    let resolvedMl = ml;
    if (safeSizes.length > 0) {
      const matched = safeSizes.find((s) => s.ml === ml || s.label === ml) ?? safeSizes.at(-1);
      if (!matched) return;
      resolvedMl = matched.ml;
    } else {
      resolvedMl = "";
    }

    setItems((previous) => {
      const exists = previous.find((i) => i.productId === p.id && i.sizeMl === resolvedMl);
      return exists
        ? previous.map((i) => (i === exists ? { ...i, quantity: i.quantity + 1 } : i))
        : [...previous, { productId: p.id, sizeMl: resolvedMl, quantity: 1 }];
    });
    setSummary("");
    setBagOpen(true);
  };

  const closeProduct = () => {
    void navigate({ to: location.pathname, search: {} });
  };

  const openProduct = (productId: string) => {
    void navigate({
      to: location.pathname === "/fragrancias" ? "/fragrancias" : "/",
      search: { produto: productId },
      resetScroll: false,
    });
  };

  const openRental = (p: StorefrontProduct) => {
    setRentalProduct(p);
    setRentalDate("");
  };

  const recommend = () => {
    window.open(
      whatsappUrl(`Olá, ${STORE_CONFIG.name}! Gostaria de uma recomendação personalizada.`),
      "_blank",
      "noopener,noreferrer",
    );
  };

  const searchQuick = () => {
    if (location.pathname !== "/" && location.pathname !== "/fragrancias") {
      void navigate({ to: "/fragrancias" });
    }
    setTimeout(() => {
      document.getElementById("vitrine")?.scrollIntoView({ behavior: "smooth" });
      document.getElementById("catalog-search")?.focus({ preventScroll: true });
    }, 100);
  };

  const changeQuantity = (item: BagItem, delta: number) => {
    setItems((previous) =>
      previous
        .map((i) => (i === item ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );
    setSummary("");
  };

  const checkout = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!items.length || !name.trim() || !city.trim()) return;
    const message = orderMessage(items, coupon, name, city, {
      products,
      remoteCoupons: coupons,
    });
    setSummary(message);
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  };

  const share = async () => {
    if (!product) return;
    const url = `${window.location.origin}/?produto=${encodeURIComponent(product.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareNotice("Link copiado!");
    } catch {
      setShareNotice(url);
    }
  };

  const defaultCouponCode =
    coupons[0]?.code || Object.keys(getStoreCoupons())[0] || "PRIMEIRACOMPRA";
  const defaultCouponHint = coupons[0]
    ? coupons[0].type === "percent"
      ? `Use ${coupons[0].code} para ${coupons[0].value}% de desconto.`
      : `Use ${coupons[0].code} para ${money(coupons[0].value)} de desconto.`
    : `Primeira compra? Use ${defaultCouponCode} para ${getStoreCoupons()[defaultCouponCode] ?? 10}% de desconto.`;

  const hasRemoteAnnouncement = Boolean(remoteData?.has_settings_row);
  const showAnnouncement = hasRemoteAnnouncement
    ? Boolean(remoteData?.announcement?.active && remoteData.announcement.text.trim())
    : Boolean(getDefaultAnnouncement());
  const announcementText = hasRemoteAnnouncement
    ? (remoteData?.announcement?.text ?? "").trim()
    : getDefaultAnnouncement();

  const couponReadableOnBg =
    contrastRatio(STORE_CONFIG.theme?.primary, STORE_CONFIG.theme?.background) >= 3;

  const physicalStore = getPhysicalStore();
  const showPhysicalStore = hasActivePhysicalStore() && Boolean(physicalStore);

  return (
    <StoreContext.Provider
      value={{
        items,
        products,
        banners,
        coupons,
        filters,
        promotion: remoteData?.promotion ?? null,
        enableRental,
        loading: remoteLoading,
        isRemote,
        add,
        openBag: () => setBagOpen(true),
        openProduct,
        openRental,
        recommend,
      }}
    >
      {showAnnouncement && announcementText && (
        <div className="announcement bg-background border-b border-border text-foreground">
          <span>{announcementText}</span>
          {defaultCouponCode && !announcementText.toUpperCase().includes(defaultCouponCode) && (
            <span className="coupon-note">
              Cupom disponível:{" "}
              <strong className={couponReadableOnBg ? "text-primary" : "text-foreground"}>
                {defaultCouponCode}
              </strong>
            </span>
          )}
        </div>
      )}

      <header className="store-header bg-primary text-primary-foreground">
        <div className="container-store header-inner">
          <Link
            to="/"
            search={{}}
            aria-label={`${STORE_CONFIG.name} — Início`}
            className="inline-flex items-center min-w-0"
          >
            <Brand />
          </Link>
          <nav className="header-nav" aria-label="Menu principal">
            <Link to="/" search={{}} data-active={location.pathname === "/"}>
              Início
            </Link>
            <Link to="/fragrancias" data-active={location.pathname === "/fragrancias"}>
              Fragrâncias
            </Link>
            <Link
              to="/familias-olfativas"
              data-active={location.pathname === "/familias-olfativas"}
            >
              Famílias Olfativas
            </Link>
            <Link to="/sobre" data-active={location.pathname === "/sobre"}>
              Sobre
            </Link>
          </nav>
          <div className="header-actions">
            <Button
              variant="header"
              size="icon"
              className="search-action"
              aria-label="Buscar fragrâncias"
              title="Buscar fragrâncias"
              onClick={searchQuick}
            >
              <Search />
            </Button>
            <Button variant="header" onClick={() => setBagOpen(true)}>
              <ShoppingBag />
              Sacola
              <span className="bag-count">{count}</span>
            </Button>
          </div>
        </div>
        <nav className="mobile-menu" aria-label="Menu no celular">
          <Link to="/" search={{}}>
            Início
          </Link>
          <Link to="/fragrancias">Fragrâncias</Link>
          <Link to="/familias-olfativas">Famílias Olfativas</Link>
          <Link to="/sobre">Sobre</Link>
        </nav>
      </header>

      {children}

      <footer className="site-footer">
        <div className="container-store">
          <div className="footer-grid">
            <div>
              <Link to="/" search={{}} aria-label={`${STORE_CONFIG.name} — Início`}>
                <Brand invertForDarkFooter />
              </Link>
              <p className="footer-description">
                {STORE_CONFIG.hero?.subtitle ||
                  "Mais do que perfumes, encontros com a sua essência. Uma curadoria feita para despertar os sentidos."}
              </p>
            </div>
            <div>
              <h3 className="footer-heading">Explore a Vitrine</h3>
              <Link className="footer-link" to="/fragrancias">
                Todas as fragrâncias
              </Link>
              <Link className="footer-link" to="/familias-olfativas">
                Famílias olfativas
              </Link>
              <Link className="footer-link" to="/sobre">
                Nossa essência
              </Link>
              <Button
                variant="link"
                className="footer-link p-0 h-auto"
                onClick={recommend}
              >
                Consultoria olfativa <ArrowRight size={12} />
              </Button>
            </div>
            <div>
              <h3 className="footer-heading">Vamos conversar</h3>
              <a
                className="footer-link"
                href={getWhatsappUrl(`Olá! Gostaria de conhecer a ${STORE_CONFIG.name}.`)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={15} />
                {STORE_CONFIG.whatsappDisplay}
              </a>
              {STORE_CONFIG.instagramUrl && (
                <a
                  className="footer-link"
                  href={STORE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram size={15} />
                  {STORE_CONFIG.instagramHandle}
                </a>
              )}
              {showPhysicalStore && physicalStore && (
                <>
                  <p className="footer-link">
                    <MapPin size={15} className="shrink-0" />
                    <span>
                      {physicalStore.cityState &&
                      !physicalStore.address.includes(physicalStore.cityState)
                        ? [physicalStore.address, physicalStore.cityState]
                            .filter(Boolean)
                            .join(", ")
                        : physicalStore.address}
                    </span>
                  </p>
                  {physicalStore.hours && (
                    <p className="footer-link">
                      <Clock size={15} className="shrink-0" />
                      <span>{physicalStore.hours}</span>
                    </p>
                  )}
                  <a
                    className="footer-link"
                    href={getPhysicalStoreMapsUrl(physicalStore)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Como chegar <ArrowRight size={12} />
                  </a>
                </>
              )}
              <p className="footer-link">
                <ShoppingBag size={15} />
                Envios para todo o Brasil
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 {STORE_CONFIG.name}. Todos os direitos reservados.</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-inherit no-underline hover:opacity-100"
            >
              <LockKeyhole size={11} /> Área administrativa
            </Link>
          </div>
        </div>
      </footer>

      <Button
        className="whatsapp-float"
        variant="editorial"
        aria-label="Conversar no WhatsApp"
        title="Conversar no WhatsApp"
        onClick={recommend}
      >
        <MessageCircle />
      </Button>

      <Dialog
        open={Boolean(product)}
        onOpenChange={(open) => {
          if (!open) closeProduct();
        }}
      >
        <DialogContent className="product-dialog">
          {product && (
            <div className="detail-grid">
              {product.image_url && (
                <img className="detail-photo" src={product.image_url} alt={product.name} />
              )}
              <div className="detail-copy">
                <span className="eyebrow">{product.brand}</span>
                <DialogTitle>{product.name}</DialogTitle>
                {product.material && (
                  <span className="product-label static inline-block">{product.material}</span>
                )}
                <div className="stock">
                  <Check size={12} />
                  {product.in_stock ? "Disponível • Pronta entrega" : "Esgotado no momento"}
                </div>
                <DialogDescription className="detail-description">
                  {product.description}
                </DialogDescription>

                {Array.isArray(product.characteristics) && product.characteristics.length > 0 && (
                  <>
                    <h3 className="text-xl mt-5 mb-2">Destaques & Notas Olfativas</h3>
                    <ul className="notes-list">
                      {product.characteristics.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </>
                )}

                {hasSizes && (
                  <div className="detail-sizes">
                    <label>
                      Volumetria / Versão <span className="text-primary">*</span>
                    </label>
                    <div className="size-list">
                      {product.sizes.map((s) => (
                        <Button
                          variant="outline"
                          className="size-chip"
                          data-selected={s.ml === selectedSize}
                          key={s.label}
                          onClick={() => setSelectedSize(s.ml)}
                        >
                          {s.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="price-row">
                  {product.listing_type === "rental" && product.rental_price ? (
                    <strong>
                      Aluguel: {money(product.rental_price)}
                      {product.rental_period ? ` / ${product.rental_period}` : ""}
                    </strong>
                  ) : variant ? (
                    <>
                      <strong>{money(sizePrice(variant))}</strong>
                      {variant.sale_price != null && variant.sale_price > 0 && (
                        <span className="old-price">{money(variant.price)}</span>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Selecione uma versão para ver o preço
                    </span>
                  )}
                </div>

                <div className="detail-buttons">
                  {product.listing_type !== "rental" && (
                    <Button
                      disabled={(hasSizes && !variant) || !product.in_stock}
                      onClick={() => {
                        if (!hasSizes) {
                          add(product, "");
                          closeProduct();
                        } else if (variant) {
                          add(product, variant.ml);
                          closeProduct();
                        }
                      }}
                    >
                      <ShoppingBag />
                      {product.in_stock ? "Adicionar à sacola" : "Indisponível"}
                    </Button>
                  )}
                  {enableRental &&
                    (product.listing_type === "rental" || product.listing_type === "both") && (
                      <Button
                        variant={product.listing_type === "rental" ? "default" : "outline"}
                        disabled={!product.in_stock}
                        onClick={() => {
                          closeProduct();
                          openRental(product);
                        }}
                      >
                        <Calendar />
                        Reservar / Alugar
                        {product.rental_price ? ` (${money(product.rental_price)})` : ""}
                      </Button>
                    )}
                  <Button
                    variant="outline"
                    onClick={() =>
                      window.open(
                        whatsappUrl(
                          `Olá! Tenho uma dúvida sobre ${product.name}${
                            variant && variant.label ? ` — ${variant.label}` : ""
                          }.`,
                        ),
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    <MessageCircle />
                    Tirar dúvida sobre essa fragrância no WhatsApp
                  </Button>
                  <Button variant="ghost" onClick={share}>
                    <Share2 />
                    {shareNotice || "Compartilhar fragrância"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(rentalProduct)}
        onOpenChange={(open) => {
          if (!open) setRentalProduct(null);
        }}
      >
        <DialogContent className="max-w-md bg-card p-6">
          {rentalProduct && (
            <div className="space-y-4">
              <DialogTitle className="font-display text-2xl">
                Consultar disponibilidade — {rentalProduct.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {rentalProduct.rental_price
                  ? `${money(rentalProduct.rental_price)}${
                      rentalProduct.rental_period ? ` (${rentalProduct.rental_period})` : ""
                    }`
                  : "Informe a data desejada para consultar no WhatsApp."}
              </DialogDescription>
              <label className="block text-xs space-y-1.5">
                <span>Data desejada *</span>
                <input
                  type="date"
                  required
                  className="field"
                  value={rentalDate}
                  onChange={(e) => setRentalDate(e.target.value)}
                />
              </label>
              <Button
                className="w-full"
                disabled={!rentalDate}
                onClick={() => {
                  const msg = `Olá, ${STORE_CONFIG.name}! Gostaria de consultar a disponibilidade de aluguel para *${rentalProduct.name}* na data ${rentalDate}.`;
                  window.open(whatsappUrl(msg), "_blank", "noopener,noreferrer");
                  setRentalProduct(null);
                }}
              >
                <MessageCircle /> Consultar no WhatsApp
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={bagOpen} onOpenChange={setBagOpen}>
        <SheetContent className="cart-sheet">
          <SheetTitle>
            Sua sacola <span className="text-primary">({count})</span>
          </SheetTitle>
          <SheetDescription>Uma nova assinatura olfativa está a caminho.</SheetDescription>
          <div className="cart-content">
            {items.length === 0 ? (
              <div className="empty-results">
                <ShoppingBag className="mx-auto text-primary" size={35} />
                <h3>Sua próxima descoberta</h3>
                <p className="text-xs text-muted-foreground mb-6">
                  Escolha uma fragrância para começar.
                </p>
                <Button
                  onClick={() => {
                    setBagOpen(false);
                    searchQuick();
                  }}
                >
                  Explorar fragrâncias <ArrowRight />
                </Button>
              </div>
            ) : (
              <>
                <div>
                  {items.map((item) => {
                    const line = getBagLine(item, products);
                    return line ? (
                      <div className="cart-item" key={`${item.productId}-${item.sizeMl}`}>
                        {line.product.image_url && (
                          <img src={line.product.image_url} alt={line.product.name} />
                        )}
                        <div className="cart-item-info">
                          <h3>{line.product.name}</h3>
                          {line.size.ml && <p>{line.size.label}</p>}
                          <div className="cart-item-bottom">
                            <div className="quantity">
                              <Button
                                size="icon"
                                variant="outline"
                                aria-label={`Diminuir quantidade de ${line.product.name} ${line.size.ml}`}
                                onClick={() => changeQuantity(item, -1)}
                              >
                                <Minus size={12} />
                              </Button>
                              <span>{item.quantity}</span>
                              <Button
                                size="icon"
                                variant="outline"
                                aria-label={`Aumentar quantidade de ${line.product.name} ${line.size.ml}`}
                                onClick={() => changeQuantity(item, 1)}
                              >
                                <Plus size={12} />
                              </Button>
                            </div>
                            <strong>{money(line.total)}</strong>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Remover ${line.product.name} ${line.size.ml}`}
                              onClick={() => {
                                setItems((prev) => prev.filter((i) => i !== item));
                                setSummary("");
                              }}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
                <form className="cart-form" onSubmit={checkout}>
                  <label htmlFor="coupon">Cupom de desconto</label>
                  <div className="coupon-field">
                    <input
                      id="coupon"
                      className="field"
                      placeholder="Seu cupom"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const result = validateBagCoupon(items, couponInput, products, coupons);
                        setCoupon(result.valid ? result.code : "");
                        setCouponNote(result.message);
                        setSummary("");
                      }}
                    >
                      Aplicar
                    </Button>
                  </div>
                  <p className={`form-note ${coupon ? "success" : ""}`} role="status">
                    {couponNote || defaultCouponHint}
                  </p>
                  <label htmlFor="customer-name">Seu nome *</label>
                  <input
                    id="customer-name"
                    className="field"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSummary("");
                    }}
                    autoComplete="name"
                    placeholder="Como podemos chamar você?"
                  />
                  <label htmlFor="customer-city">Cidade / CEP *</label>
                  <input
                    id="customer-city"
                    className="field"
                    required
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setSummary("");
                    }}
                    placeholder="Ex.: Belo Horizonte — 30130-000"
                    autoComplete="postal-code"
                  />
                  <div className="cart-totals mt-6">
                    <div>
                      <span>Subtotal</span>
                      <span>{money(totals.subtotal)}</span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="text-success">
                        <span>Desconto{coupon ? ` (${coupon})` : ""}</span>
                        <span>− {money(totals.discount)}</span>
                      </div>
                    )}
                    <div>
                      <span>Frete</span>
                      <span>A combinar</span>
                    </div>
                    <div className="grand-total">
                      <strong>Total estimado</strong>
                      <strong>{money(totals.total)}</strong>
                    </div>
                  </div>
                  <Button type="submit" className="checkout-button">
                    <MessageCircle />
                    Finalizar pedido no WhatsApp <ArrowRight />
                  </Button>
                  <p className="form-note text-center">
                    Você confirma a disponibilidade e o frete pelo WhatsApp. Nenhum pagamento é
                    realizado aqui.
                  </p>
                </form>
                {summary && (
                  <>
                    <h3 className="text-xl mb-2">Resumo enviado ao WhatsApp</h3>
                    <pre className="checkout-summary" aria-label="Resumo do pedido">
                      {summary}
                    </pre>
                  </>
                )}
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </StoreContext.Provider>
  );
}
