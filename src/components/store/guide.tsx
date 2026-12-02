import { Link } from "@tanstack/react-router";
import { ArrowRight, Flower2, Leaf, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const guides = [
  {
    title: "Frescos & Cítricos",
    subtitle: "Leveza para acompanhar o seu dia",
    description:
      "Bergamota, limão e notas verdes trazem energia e frescor. Ideais para dias quentes, o trabalho e momentos ao ar livre.",
    filter: "Cítrico",
    icon: Sun,
  },
  {
    title: "Florais & Adocicados",
    subtitle: "Delicadeza que deixa sua marca",
    description:
      "Rosas, jasmim e baunilha revelam uma presença envolvente. Para encontros especiais e quem ama um toque de romantismo.",
    filter: "Floral",
    icon: Flower2,
  },
  {
    title: "Amadeirados & Árabes",
    subtitle: "Intensidade que desperta os sentidos",
    description:
      "Oud, âmbar e especiarias criam uma assinatura profunda e sofisticada. Perfeitos para a noite e ocasiões inesquecíveis.",
    filter: "Oriental / Árabe",
    icon: Leaf,
  },
];

export function OlfactiveGuide() {
  return (
    <section className="guide-section">
      <div className="container-store">
        <div className="guide-heading">
          <span className="eyebrow">✦ Um convite à descoberta</span>
          <h2>Qual é a sua família olfativa?</h2>
          <p>Seu perfume diz muito sobre você. Encontre as notas que combinam com a sua essência.</p>
        </div>
        <div className="guide-grid">
          {guides.map((g) => (
            <article className="guide-card" key={g.title}>
              <g.icon className="guide-icon" />
              <h3>{g.title}</h3>
              <span className="text-xs text-primary">{g.subtitle}</span>
              <p>{g.description}</p>
              <Button variant="link" asChild>
                <Link to="/fragrancias" search={{ familia: g.filter }}>
                  Descobrir fragrâncias <ArrowRight />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
