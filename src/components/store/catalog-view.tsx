import { useRef, useState } from "react";
import { ArrowRight, Calendar, Loader2, Search, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getEffectiveSize,
  matchesProduct,
  money,
  normalize,
  sizePrice,
  type StorefrontProduct,
} from "@/lib/shop";
import { useStore } from "./storefront";

function ProductCard({
  product,
  decants,
}: {
  product: StorefrontProduct;
  decants: boolean;
}) {
  const store = useStore();
  const [selected, setSelected] = useState("");
  const safeSizes = Array.isArray(product.sizes) ? product.sizes : [];
  const size = getEffectiveSize(product, selected, decants);
  const isRentalOnly = product.listing_type === "rental";

  return (
    <article className="product-card">
      <div className="product-visual">
        <Button
          variant="ghost"
          className="image-open"
          onClick={() => store.openProduct(product.id)}
          aria-label={`Ver detalhes de ${product.name}`}
        >
          {product.image_url && (
            <img src={product.image_url} alt={`Frasco ${product.name}`} loading="lazy" />
          )}
        </Button>
        {product.material && <span className="product-label">{product.material}</span>}
        {!product.in_stock ? (
          <span className="product-highlight">Esgotado</span>
        ) : product.is_on_sale || product.featured ? (
          <span className="product-highlight">
            {product.is_on_sale ? product.sale_label || "Promoção" : "Destaque"}
          </span>
        ) : null}
      </div>
      <div className="product-body">
        <span className="product-brand">{product.brand}</span>
        <Button
          variant="ghost"
          className="product-name"
          onClick={() => store.openProduct(product.id)}
        >
          {product.name}
        </Button>
        <p className="product-notes">{product.notes}</p>
        {safeSizes.length > 0 && (
          <div className="size-list" aria-label={`Volumetria de ${product.name}`}>
            {safeSizes.map((s) => (
              <Button
                key={s.label}
                variant="outline"
                className="size-chip"
                data-selected={s.ml === size.ml}
                aria-pressed={s.ml === size.ml}
                onClick={() => setSelected(s.ml)}
              >
                {s.ml}
              </Button>
            ))}
          </div>
        )}
        <div className="price-row">
          {isRentalOnly && product.rental_price ? (
            <strong>
              {money(product.rental_price)}
              {product.rental_period ? ` / ${product.rental_period}` : ""}
            </strong>
          ) : (
            <>
              <strong>{money(sizePrice(size))}</strong>
              {size.sale_price != null && size.sale_price > 0 && (
                <span className="old-price">{money(size.price)}</span>
              )}
            </>
          )}
        </div>
        {isRentalOnly ? (
          <Button
            className="card-add"
            onClick={() => store.openRental(product)}
            disabled={!product.in_stock}
          >
            <Calendar />
            {product.in_stock ? "Reservar / Alugar" : "Esgotado"}
          </Button>
        ) : (
          <Button
            className="card-add"
            onClick={() => store.add(product, size.ml)}
            disabled={!product.in_stock}
          >
            <ShoppingBag />
            {product.in_stock ? "Adicionar à sacola" : "Esgotado"}
          </Button>
        )}
      </div>
    </article>
  );
}

export function CatalogView({ initialFilter = "Todos" }: { initialFilter?: string }) {
  const store = useStore();
  const safeFilters =
    Array.isArray(store.filters) && store.filters.length > 0 ? store.filters : ["Todos"];
  const safeAllProducts = Array.isArray(store.products) ? store.products : [];

  const resolvedInitial =
    safeFilters.find((f) => normalize(f) === normalize(initialFilter)) ?? initialFilter ?? "Todos";

  const [filter, setFilter] = useState<string>(resolvedInitial);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const ref = useRef<HTMLElement>(null);

  const displayedFilters = safeFilters.some((f) => normalize(f) === normalize(filter))
    ? safeFilters
    : [...safeFilters, filter];

  const isDecantsFilter = normalize(filter) === "decants";

  const products = safeAllProducts
    .filter((p) => matchesProduct(p, filter, query))
    .sort((a, b) => {
      if (sort === "featured") return Number(b.featured) - Number(a.featured);
      const getPrice = (p: StorefrontProduct) =>
        sizePrice(getEffectiveSize(p, "", isDecantsFilter));
      return sort === "low" ? getPrice(a) - getPrice(b) : getPrice(b) - getPrice(a);
    });

  return (
    <section id="vitrine" ref={ref} className="catalog-section container-store">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <span>✦</span> Uma curadoria para os seus sentidos
          </span>
          <h2>Encontre sua próxima assinatura</h2>
          <p>Dos clássicos aos tesouros árabes. Uma fragrância para cada versão de você.</p>
        </div>
        <span className="section-detail">
          <Sparkles size={12} />
          Escolhidos a dedo. Feitos para encantar.
        </span>
      </div>

      <div className="filters" aria-label="Filtrar fragrâncias">
        {displayedFilters.map((f) => {
          const active = normalize(f) === normalize(filter);
          return (
            <Button
              key={f}
              variant={active ? "default" : "outline"}
              className="filter-chip"
              aria-pressed={active}
              onClick={() => setFilter(f)}
            >
              {normalize(f) === "promocoes" && <span>✧</span>}
              {f}
            </Button>
          );
        })}
      </div>

      <div className="catalog-toolbar">
        <div className="search-field">
          <Search />
          <input
            id="catalog-search"
            className="field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busque por fragrância, marca ou nota olfativa..."
            aria-label="Buscar por nome, marca ou nota olfativa"
          />
        </div>
        <span className="result-count" aria-live="polite">
          {store.loading && safeAllProducts.length === 0
            ? "Carregando..."
            : `${products.length} ${
                products.length === 1 ? "fragrância encontrada" : "fragrâncias encontradas"
              }`}
        </span>
        <label className="sr-only" htmlFor="sort">
          Ordenar fragrâncias
        </label>
        <select
          id="sort"
          className="field sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="featured">Ordenar: Destaques</option>
          <option value="low">Menor preço</option>
          <option value="high">Maior preço</option>
        </select>
      </div>

      {store.loading && safeAllProducts.length === 0 ? (
        <div className="empty-results">
          <Loader2 size={30} className="mx-auto animate-spin text-primary" />
          <p className="text-xs text-muted-foreground mt-3">Carregando fragrâncias...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard
              key={`${p.id}-${isDecantsFilter}`}
              product={p}
              decants={isDecantsFilter}
            />
          ))}
        </div>
      ) : safeAllProducts.length === 0 ? (
        <div className="empty-results">
          <Sparkles size={30} className="mx-auto text-primary" />
          <h3>Catálogo em atualização</h3>
          <p className="text-xs text-muted-foreground mb-5">
            Nossas fragrâncias estão sendo preparadas. Fale conosco pelo WhatsApp para atendimento
            imediato.
          </p>
          <Button onClick={store.recommend}>
            Pedir atendimento no WhatsApp <ArrowRight />
          </Button>
        </div>
      ) : (
        <div className="empty-results">
          <Search size={30} className="mx-auto text-primary" />
          <h3>Nenhuma fragrância por aqui</h3>
          <p className="text-xs text-muted-foreground mb-5">
            Que tal explorar outras notas ou famílias?
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setFilter("Todos");
              setQuery("");
            }}
          >
            Limpar filtros <ArrowRight />
          </Button>
        </div>
      )}
    </section>
  );
}
