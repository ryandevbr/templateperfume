import { useRef, useState } from 'react';
import { ArrowRight, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { catalog, filters, type Product, type CatalogFilter } from '@/data/catalog';
import { matchesProduct, money, sizePrice } from '@/lib/shop';
import { useStore } from './storefront';
function ProductCard({product,decants}:{product:Product;decants:boolean}) {
 const store=useStore();
 const [selected,setSelected]=useState('');
 const size=product.sizes.find(s=>s.ml===selected) ?? (decants?product.sizes[0]:product.sizes.at(-1));
 if(!size) return null;
 return <article className="product-card"><div className="product-visual"><Button variant="ghost" className="image-open" onClick={()=>store.openProduct(product.id)} aria-label={`Ver detalhes de ${product.name}`}><img src={product.image_url} alt={`Frasco ${product.name}`} loading="lazy"/></Button><span className="product-label">{product.material}</span>{(product.is_on_sale||product.featured)&&<span className="product-highlight">{product.is_on_sale?'Promoção':'Destaque'}</span>}</div><div className="product-body"><span className="product-brand">{product.brand}</span><Button variant="ghost" className="product-name" onClick={()=>store.openProduct(product.id)}>{product.name}</Button><p className="product-notes">{product.notes}</p><div className="size-list" aria-label={`Volumetria de ${product.name}`}>{product.sizes.map(s=><Button key={s.ml} variant="outline" className="size-chip" data-selected={s.ml===size.ml} aria-pressed={s.ml===size.ml} onClick={()=>setSelected(s.ml)}>{s.ml}</Button>)}</div><div className="price-row"><strong>{money(sizePrice(size))}</strong>{size.sale_price&&<span className="old-price">{money(size.price)}</span>}</div><Button className="card-add" onClick={()=>store.add(product,size.ml)} disabled={!product.in_stock}><ShoppingBag/>Adicionar à sacola</Button></div></article>;
}
export function CatalogView({initialFilter='Todos'}:{initialFilter?:CatalogFilter}) {
 const [filter,setFilter]=useState<CatalogFilter>(initialFilter);
 const [query,setQuery]=useState('');
 const [sort,setSort]=useState('featured');
 const ref=useRef<HTMLElement>(null);
 const products=catalog.filter(p=>matchesProduct(p,filter,query)).sort((a,b)=>{
  if(sort==='featured') return Number(b.featured)-Number(a.featured);
  const getPrice=(p:Product)=>{const s=filter==='Decants'?p.sizes[0]:p.sizes.at(-1);return s?sizePrice(s):0;};
  return sort==='low'?getPrice(a)-getPrice(b):getPrice(b)-getPrice(a);
 });
 return <section id="vitrine" ref={ref} className="catalog-section container-store"><div className="section-heading"><div><span className="eyebrow"><span>✦</span> Uma curadoria para os seus sentidos</span><h2>Encontre sua próxima assinatura</h2><p>Dos clássicos aos tesouros árabes. Uma fragrância para cada versão de você.</p></div><span className="section-detail"><Sparkles size={12}/>Escolhidos a dedo. Feitos para encantar.</span></div><div className="filters" aria-label="Filtrar fragrâncias">{filters.map(f=><Button key={f} variant={f===filter?'default':'outline'} className="filter-chip" aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f==='Promoções'&&<span>✧</span>}{f}</Button>)}</div><div className="catalog-toolbar"><div className="search-field"><Search/><input id="catalog-search" className="field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Busque por fragrância, marca ou nota olfativa..." aria-label="Buscar por nome, marca ou nota olfativa"/></div><span className="result-count" aria-live="polite">{products.length} fragrâncias encontradas</span><label className="sr-only" htmlFor="sort">Ordenar fragrâncias</label><select id="sort" className="field sort-select" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Ordenar: Destaques</option><option value="low">Menor preço</option><option value="high">Maior preço</option></select></div>{products.length?<div className="product-grid">{products.map(p=><ProductCard key={`${p.id}-${filter==='Decants'}`} product={p} decants={filter==='Decants'}/>)}</div>:<div className="empty-results"><Search size={30} className="mx-auto text-primary"/><h3>Nenhuma fragrância por aqui</h3><p className="text-xs text-muted-foreground mb-5">Que tal explorar outras notas ou famílias?</p><Button variant="outline" onClick={()=>{setFilter('Todos');setQuery('');}}>Limpar filtros <ArrowRight/></Button></div>}</section>;
}
