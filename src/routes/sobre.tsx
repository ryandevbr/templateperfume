import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/storefront";
import {
  STORE_CONFIG,
  getPhysicalStore,
  getPhysicalStoreMapsUrl,
  hasActivePhysicalStore,
} from "@/config/store.config";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: `Nossa Essência | Sobre a ${STORE_CONFIG.name}` },
      {
        name: "description",
        content: `Conheça a ${STORE_CONFIG.name}: uma boutique de perfumes com curadoria cuidadosa e consultoria olfativa personalizada.`,
      },
      { property: "og:title", content: `Nossa essência | ${STORE_CONFIG.name}` },
      {
        property: "og:description",
        content: "Perfumes, memórias e encontros com a sua essência. Conheça nossa boutique.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: Sobre,
});

function Sobre() {
  const { recommend } = useStore();
  const ps = getPhysicalStore();
  const showPhysical = hasActivePhysicalStore() && Boolean(ps);

  return (
    <main className="about-band container-store">
      <span className="eyebrow justify-center">{STORE_CONFIG.name} • Nossa essência</span>
      <h1 className="font-display text-5xl my-6">O invisível também pode ser inesquecível.</h1>
      <p>
        Acreditamos que um perfume é mais do que uma fragrância: é uma memória que se revela, uma
        presença que fica e uma forma muito pessoal de se expressar.
      </p>
      <h2>Uma curadoria feita com cuidado</h2>
      <p>
        Na {STORE_CONFIG.name}, clássicos importados encontram a riqueza da perfumaria árabe,
        criações inspiradas e decants para descobrir novas possibilidades. Cada escolha é um
        convite para encontrar a sua assinatura olfativa.
      </p>
      <h2>Sua descoberta, acompanhada de perto</h2>
      <p>
        Conte para nós as notas que você ama, sua ocasião ou seu estilo. Nossa consultoria pelo
        WhatsApp ajuda você a escolher com atenção e sem pressa.
      </p>

      {showPhysical && ps && (
        <div className="mx-auto mt-10 max-w-md rounded-lg border border-border bg-card p-6 text-left">
          <h3 className="font-display text-2xl">{ps.title || `Loja Física ${STORE_CONFIG.name}`}</h3>
          {(ps.address || ps.cityState) && (
            <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
              <MapPin size={15} className="mt-0.5 shrink-0 text-primary" />
              <span>
                {ps.cityState && !ps.address.includes(ps.cityState)
                  ? [ps.address, ps.cityState].filter(Boolean).join(" — ")
                  : ps.address}
              </span>
            </p>
          )}
          {ps.hours && (
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Clock size={15} className="shrink-0 text-primary" />
              <span>{ps.hours}</span>
            </p>
          )}
          <Button variant="outline" className="mt-4 w-full" asChild>
            <a href={getPhysicalStoreMapsUrl(ps)} target="_blank" rel="noreferrer">
              Abrir no Google Maps <ArrowRight />
            </a>
          </Button>
        </div>
      )}

      <Button className="mt-8" onClick={recommend}>
        <MessageCircle />
        Conversar com a {STORE_CONFIG.name} <ArrowRight />
      </Button>
    </main>
  );
}
