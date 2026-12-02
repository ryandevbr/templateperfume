import { createFileRoute } from "@tanstack/react-router";
import { OlfactiveGuide } from "@/components/store/guide";
import { STORE_CONFIG } from "@/config/store.config";

export const Route = createFileRoute("/familias-olfativas")({
  head: () => ({
    meta: [
      { title: `Famílias Olfativas | Guia ${STORE_CONFIG.name}` },
      {
        name: "description",
        content:
          "Conheça perfumes frescos, florais, adocicados e amadeirados. Descubra a família olfativa que combina com sua essência.",
      },
      { property: "og:title", content: `Seu guia de famílias olfativas | ${STORE_CONFIG.name}` },
      {
        property: "og:description",
        content: "Um convite a descobrir as notas que melhor combinam com você.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: Familias,
});

function Familias() {
  return (
    <main>
      <div className="page-intro container-store">
        <span className="eyebrow justify-center">O universo das fragrâncias</span>
        <h1>Encontre as notas da sua essência</h1>
        <p>Um primeiro passo para descobrir seu próximo perfume favorito.</p>
      </div>
      <OlfactiveGuide />
    </main>
  );
}
