import khamrah from '@/assets/khamrah.webp';
import sauvage from '@/assets/sauvage.webp';
import club from '@/assets/club-de-nuit.webp';
import delina from '@/assets/delina.webp';
import vip from '@/assets/212-vip.webp';
import yara from '@/assets/yara.webp';
import bleu from '@/assets/bleu.webp';
import goodGirl from '@/assets/good-girl.webp';
import asad from '@/assets/asad.webp';
import vanilla from '@/assets/vanilla-oud.webp';

export interface ProductSize { label: string; ml: string; price: number; sale_price: number | null; }
export interface CatalogPerfume {
 id: string; name: string; sku: string; brand: string; category: string; material: string;
 price: number; sale_price: number | null; is_on_sale: boolean; sale_label: string;
 image_url: string; description: string; characteristics: string[]; sizes: ProductSize[];
 active: boolean; featured: boolean; in_stock: boolean; origin: string; notes: string;
}
export type Product = CatalogPerfume;
const sizes = (full: number, five: number, ten: number, volume='100ml', sale: number | null=null): ProductSize[] => [
 { label:'5ml (Decant)', ml:'5ml', price:five, sale_price:null },
 { label:'10ml (Decant)', ml:'10ml', price:ten, sale_price:null },
 { label:`${volume} Lacrado`, ml:volume, price:full, sale_price:sale },
];
const make = (p: Omit<Product,'sku'|'price'|'sale_price'|'is_on_sale'|'sale_label'|'active'|'in_stock'>): Product => {
 const full=p.sizes.at(-1);
 return { ...p, sku:`MA-${p.id.toUpperCase()}`, price:full?.price ?? 0, sale_price:full?.sale_price ?? null, is_on_sale:Boolean(full?.sale_price), sale_label:'Promoção', active:true, in_stock:true };
};
export const catalog: Product[] = [
 make({id:'khamrah',name:'Lattafa Khamrah',brand:'Lattafa',category:'Compartilhável',material:'Oriental • Amadeirado',origin:'Perfumes Árabes',image_url:khamrah,notes:'Canela, Noz-moscada, Baunilha e Âmbar',description:'Um abraço quente e envolvente. A canela abre caminho para a doçura das tâmaras e da baunilha, enquanto as madeiras revelam um rastro sofisticado e inesquecível. Perfeito para noites especiais e dias mais frios.',characteristics:['Topo: canela, noz-moscada e bergamota','Coração: tâmaras, pralinê e tuberosa','Fundo: baunilha, âmbar e fava tonka','Perfil: quente, especiado e gourmand'],sizes:sizes(349.90,39.90,69.90,'100ml',299.90),featured:true}),
 make({id:'sauvage',name:'Sauvage Elixir',brand:'Dior',category:'Masculino',material:'Aromático • Amadeirado',origin:'Importados',image_url:sauvage,notes:'Lavanda, Especiarias e Sândalo',description:'Intensidade em sua forma mais refinada. Especiarias vibrantes encontram uma lavanda elegante e um fundo amadeirado poderoso. Uma assinatura marcante para quem não passa despercebido.',characteristics:['Topo: canela, noz-moscada e grapefruit','Coração: lavanda','Fundo: sândalo, alcaçuz, âmbar e patchouli','Perfil: aromático, intenso e elegante'],sizes:sizes(1399.90,139.90,249.90,'60ml'),featured:true}),
 make({id:'club-de-nuit',name:'Club de Nuit Intense Man',brand:'Armaf',category:'Masculino',material:'Cítrico • Amadeirado',origin:'Perfumes Árabes',image_url:club,notes:'Bergamota, Abacaxi e Madeiras',description:'Frescor ousado com alma amadeirada. A abertura cítrica e frutada evolui para madeiras defumadas e almíscar, criando uma presença versátil, confiante e contemporânea.',characteristics:['Topo: limão, abacaxi e bergamota','Coração: bétula, jasmim e rosa','Fundo: almíscar, âmbar e patchouli','Perfil: cítrico, amadeirado e defumado'],sizes:sizes(329.90,34.90,59.90,'105ml'),featured:true}),
 make({id:'delina',name:'Delina Exclusif',brand:'Parfums de Marly',category:'Feminino',material:'Floral • Oriental',origin:'Importados',image_url:delina,notes:'Rosa Turca, Lichia e Baunilha',description:'Uma rosa que revela todas as suas facetas. Lichia luminosa, pétalas aveludadas e um toque de oud se fundem à baunilha cremosa. Uma fragrância delicada, opulenta e absolutamente memorável.',characteristics:['Topo: lichia, pera e bergamota','Coração: rosa turca, oud e incenso','Fundo: baunilha, âmbar e madeiras','Perfil: floral, cremoso e sofisticado'],sizes:sizes(2299.90,169.90,299.90,'75ml'),featured:true}),
 make({id:'212-vip',name:'212 VIP Rosé',brand:'Carolina Herrera',category:'Feminino',material:'Floral • Frutado',origin:'Importados',image_url:vip,notes:'Champagne Rosé, Pêssego e Almíscar',description:'A energia de uma celebração em um frasco. Um acorde efervescente de champagne rosé encontra a delicadeza da flor de pêssego e o conforto do almíscar. Alegre, luminosa e irresistível.',characteristics:['Topo: champagne rosé e notas frutadas','Coração: flor de pêssego','Fundo: almíscar, âmbar e madeiras','Perfil: floral, frutado e festivo'],sizes:sizes(699.90,69.90,119.90,'80ml',599.90),featured:false}),
 make({id:'yara',name:'Yara Lattafa',brand:'Lattafa',category:'Feminino',material:'Doce • Gourmand',origin:'Perfumes Árabes',image_url:yara,notes:'Orquídea, Frutas Tropicais e Baunilha',description:'Doçura suave com um toque tropical. Orquídeas e frutas se encontram em uma base cremosa de baunilha e almíscar. Um perfume acolhedor, feminino e perfeito para tornar o cotidiano mais especial.',characteristics:['Topo: orquídea, heliotrópio e tangerina','Coração: frutas tropicais e acorde gourmand','Fundo: baunilha, sândalo e almíscar','Perfil: doce, cremoso e delicado'],sizes:sizes(289.90,29.90,49.90,'100ml',239.90),featured:false}),
 make({id:'bleu',name:'Bleu de Chanel',brand:'Chanel',category:'Masculino',material:'Cítrico • Amadeirado',origin:'Importados',image_url:bleu,notes:'Grapefruit, Incenso e Cedro',description:'Liberdade e elegância em equilíbrio. Cítricos frescos ganham profundidade com incenso e cedro, criando uma assinatura atemporal que acompanha você do dia à noite.',characteristics:['Topo: grapefruit, limão e hortelã','Coração: gengibre, jasmim e noz-moscada','Fundo: incenso, cedro e sândalo','Perfil: fresco, amadeirado e versátil'],sizes:sizes(1099.90,109.90,189.90),featured:false}),
 make({id:'good-girl',name:'Good Girl',brand:'Carolina Herrera',category:'Feminino',material:'Floral • Oriental',origin:'Importados',image_url:goodGirl,notes:'Jasmim, Tuberosa, Cacau e Tonka',description:'O encontro entre luz e mistério. Flores brancas radiantes contrastam com cacau e fava tonka, formando uma fragrância sedutora, intensa e cheia de personalidade.',characteristics:['Topo: amêndoa e café','Coração: jasmim sambac e tuberosa','Fundo: cacau e fava tonka','Perfil: floral, doce e marcante'],sizes:sizes(799.90,79.90,139.90,'80ml'),featured:false}),
 make({id:'asad',name:'Lattafa Asad',brand:'Lattafa',category:'Masculino',material:'Oriental • Amadeirado',origin:'Perfumes Árabes',image_url:asad,notes:'Pimenta Preta, Café e Baunilha',description:'Uma presença magnética de especiarias e madeiras. Pimenta preta, café e baunilha se revelam em camadas quentes e envolventes, com um acabamento âmbar de personalidade.',characteristics:['Topo: pimenta preta, tabaco e abacaxi','Coração: café, íris e patchouli','Fundo: baunilha, âmbar e benjoim','Perfil: oriental, especiado e intenso'],sizes:sizes(279.90,29.90,49.90),featured:false}),
 make({id:'vanilla-oud',name:'Vanilla Oud',brand:'Maison Collection',category:'Compartilhável',material:'Doce • Amadeirado',origin:'Contratipos',image_url:vanilla,notes:'Baunilha, Oud e Âmbar',description:'Uma criação inspirada na perfumaria oriental. A baunilha envolvente suaviza a intensidade do oud, em um acorde quente e confortável. Um contratipo de personalidade para sua coleção.',characteristics:['Topo: açafrão e especiarias','Coração: oud e madeiras','Fundo: baunilha, âmbar e almíscar','Perfil: contratipo oriental gourmand'],sizes:sizes(189.90,19.90,34.90,'100ml',159.90),featured:false}),
];
export const filters = ['Todos','Promoções','Masculino','Feminino','Compartilhável','Perfumes Árabes','Decants','Amadeirado','Oriental / Árabe','Floral','Doce / Gourmand'] as const;
export type CatalogFilter = (typeof filters)[number];
