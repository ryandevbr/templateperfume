import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CatalogView } from "@/components/store/catalog-view";
import { STORE_CONFIG } from "@/config/store.config";

export const Route = createFileRoute("/fragrancias")({
  validateSearch: z.object({
    familia: z.string().optional(),
    produto: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: `Fragrâncias | Catálogo ${STORE_CONFIG.name}` },
      {
        name: "description",
        content:
          "Explore nossa seleção de perfumes árabes, importados, contratipos e decants. Busque por marca, notas e família olfativa.",
      },
      { property: "og:title", content: `Fragrâncias | ${STORE_CONFIG.name}` },
      {
        property: "og:description",
        content: "Encontre seu perfume favorito e escolha entre frascos lacrados e decants.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: Fragrancias,
});

function Fragrancias() {
  const { familia } = Route.useSearch();
  const initial = familia?.trim() || "Todos";
  return (
    <main>
      <CatalogView key={initial} initialFilter={initial} />
    </main>
  );
}
