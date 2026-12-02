import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowRight, Droplets, MessageCircle, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_HERO_IMAGE, STORE_CONFIG, getHeroImages } from "@/config/store.config";
import { CatalogView } from "@/components/store/catalog-view";
import { OlfactiveGuide } from "@/components/store/guide";
import { useStore } from "@/components/store/storefront";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ produto: z.string().optional() }),
  head: () => ({
    meta: [
      { title: `${STORE_CONFIG.name} | Perfumes Importados, Árabes e Decants` },
      {
        name: "description",
        content:
          STORE_CONFIG.hero?.subtitle ||
          `Descubra perfumes importados, árabes, contratipos e decants na ${STORE_CONFIG.name}. Encontre sua assinatura olfativa e peça pelo WhatsApp.`,
      },
      { property: "og:title", content: `${STORE_CONFIG.name} | Sua assinatura olfativa` },
      {
        property: "og:description",
        content:
          STORE_CONFIG.hero?.subtitle ||
          "Uma seleção de perfumes importados, árabes e decants para os seus melhores momentos.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: Index,
});

function renderHeroTitle(rawTitle: string) {
  const clean = (rawTitle ?? "").trim();
  if (!clean) {
    return (
      <>
        Sua assinatura olfativa <em>em cada detalhe.</em>
      </>
    );
  }
  const words = clean.split(/\s+/);
  if (words.length <= 3) return clean;
  const splitAt = Math.max(1, words.length - 3);
  return (
    <>
      {words.slice(0, splitAt).join(" ")} <em>{words.slice(splitAt).join(" ")}</em>
    </>
  );
}

function Index() {
  const store = useStore();
  const [slide, setSlide] = useState(0);
  const activeBanners = Array.isArray(store.banners) ? store.banners : [];
  const fallbackHeroImages = getHeroImages();
  const heroSrcList =
    activeBanners.length > 0
      ? activeBanners.map((b) => b.image_url).filter(Boolean)
      : fallbackHeroImages.length > 0
        ? fallbackHeroImages
        : [DEFAULT_HERO_IMAGE];

  useEffect(() => {
    if (heroSrcList.length < 2) return;
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % heroSrcList.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroSrcList.length]);

  const currentHeroSrc = heroSrcList[slide % heroSrcList.length] ?? DEFAULT_HERO_IMAGE;
  const currentHeroAlt =
    activeBanners[slide % Math.max(1, activeBanners.length)]?.alt ||
    "Frascos de perfumes em cristal e âmbar sob uma luz editorial dourada";

  const explore = () => document.getElementById("vitrine")?.scrollIntoView({ behavior: "smooth" });
  const promo = store.promotion;

  return (
    <main>
      <section className="hero">
        <img
          className="hero-photo"
          src={currentHeroSrc}
          alt={currentHeroAlt}
          fetchPriority="high"
        />
        <div className="container-store hero-content">
          <div className="hero-copy">
            <span className="hero-badge">
              <Sparkles size={12} />
              {STORE_CONFIG.hero?.badge || "Perfumaria Selecionada"}
            </span>
            <h1>{renderHeroTitle(STORE_CONFIG.hero?.title ?? "")}</h1>
            <p className="hero-description">{STORE_CONFIG.hero?.subtitle}</p>
            <div className="hero-buttons">
              <Button onClick={explore}>
                Explorar fragrâncias <ArrowRight />
              </Button>
              <Button variant="outline" onClick={store.recommend}>
                <MessageCircle />
                Pedir recomendação no WhatsApp
              </Button>
            </div>
            <div className="hero-caption">
              <ShieldCheck size={13} />
              <span>Autenticidade, cuidado e uma seleção que faz a diferença.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-band">
        <div className="container-store trust-grid">
          {[
            {
              icon: ShieldCheck,
              title: "Procedência Garantida",
              description: "Fragrâncias originais e lacradas",
            },
            {
              icon: Droplets,
              title: "Opção de Decants",
              description: "Experimente em frascos de 5ml e 10ml",
            },
            {
              icon: Truck,
              title: "Pronta Entrega",
              description: "Envio rápido e seguro para todo o Brasil",
            },
            {
              icon: MessageCircle,
              title: "Consultoria Olfativa",
              description: "Ajuda personalizada pelo WhatsApp",
            },
          ].map((t) => (
            <div className="trust-item" key={t.title}>
              <t.icon />
              <div>
                <strong>{t.title}</strong>
                <p>{t.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {promo?.promo_active && promo.promo_title.trim() !== "" && (
        <section className="border-b border-border bg-secondary py-10">
          <div className="container-store flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="eyebrow">
                <Sparkles size={12} /> {promo.promo_badge || "Campanha Especial"}
              </span>
              <h2 className="text-3xl md:text-4xl">{promo.promo_title}</h2>
              {promo.promo_description && (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {promo.promo_description}
                </p>
              )}
              {promo.promo_highlight && (
                <p className="text-xs font-medium text-primary">{promo.promo_highlight}</p>
              )}
            </div>
            <Button
              onClick={() => {
                if (promo.promo_cta_type === "whatsapp") {
                  store.recommend();
                } else {
                  explore();
                }
              }}
            >
              {promo.promo_cta_label || "Aproveitar promoção"} <ArrowRight />
            </Button>
          </div>
        </section>
      )}

      <CatalogView />
      <OlfactiveGuide />
    </main>
  );
}
