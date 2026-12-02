import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ArrowRight, Droplets, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeConfig } from '@/config/store.config';
import { CatalogView } from '@/components/store/catalog-view';
import { OlfactiveGuide } from '@/components/store/guide';
import { useStore } from '@/components/store/storefront';
export const Route=createFileRoute('/')({
 validateSearch:z.object({produto:z.string().optional()}),
 head:()=>({meta:[{title:'Maison Âmbar | Perfumes Importados, Árabes e Decants'},{name:'description',content:'Descubra perfumes importados, árabes, contratipos e decants na Maison Âmbar. Encontre sua assinatura olfativa e peça pelo WhatsApp.'},{property:'og:title',content:'Maison Âmbar | Sua assinatura olfativa'},{property:'og:description',content:'Uma seleção de perfumes importados, árabes e decants para os seus melhores momentos.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Index,
});
function Index() {
 const store=useStore();
 const explore=()=>document.getElementById('vitrine')?.scrollIntoView({behavior:'smooth'});
 return <main><section className="hero"><img className="hero-photo" src={storeConfig.hero.image} alt="Frascos de perfumes em cristal e âmbar sob uma luz editorial dourada" fetchPriority="high"/><div className="container-store hero-content"><div className="hero-copy"><span className="hero-badge"><Sparkles size={12}/>{storeConfig.hero.badge}</span><h1>Sua assinatura olfativa <em>em cada detalhe.</em></h1><p className="hero-description">{storeConfig.hero.subtitle}</p><div className="hero-buttons"><Button onClick={explore}>Explorar fragrâncias <ArrowRight/></Button><Button variant="outline" onClick={store.recommend}><MessageCircle/>Pedir recomendação no WhatsApp</Button></div><div className="hero-caption"><ShieldCheck size={13}/><span>Autenticidade, cuidado e uma seleção que faz a diferença.</span></div></div></div></section><section className="trust-band"><div className="container-store trust-grid">{[{icon:ShieldCheck,title:'Procedência Garantida',description:'Fragrâncias originais e lacradas'},{icon:Droplets,title:'Opção de Decants',description:'Experimente em frascos de 5ml e 10ml'},{icon:Truck,title:'Pronta Entrega',description:'Envio rápido e seguro para todo o Brasil'},{icon:MessageCircle,title:'Consultoria Olfativa',description:'Ajuda personalizada pelo WhatsApp'}].map(t=><div className="trust-item" key={t.title}><t.icon/><div><strong>{t.title}</strong><p>{t.description}</p></div></div>)}</div></section><CatalogView/><OlfactiveGuide/></main>;
}
