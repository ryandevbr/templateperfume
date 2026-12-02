import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Check, Instagram, MapPin, MessageCircle, Minus, Plus, Search, Share2, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { catalog, type Product } from '@/data/catalog';
import { storeConfig } from '@/config/store.config';
import { bagTotals, getBagLine, money, orderMessage, sizePrice, themeContrast, whatsappUrl, type BagItem } from '@/lib/shop';

interface StoreContextValue { items:BagItem[]; add:(p:Product,ml:string)=>void; openBag:()=>void; openProduct:(id:string)=>void; recommend:()=>void; }
const StoreContext=createContext<StoreContextValue | null>(null);
export function useStore() { const value=useContext(StoreContext); if(!value) throw new Error('Store provider missing'); return value; }
export function Brand() {
 return <span className="wordmark"><span className="brand-emblem">M<span className="sr-only">Maison</span></span><span><span className="brand-name">{storeConfig.name}</span><span className="brand-subtitle">{storeConfig.niche}</span></span></span>;
}
export function StorefrontProvider({children}:{children:ReactNode}) {
 const [items,setItems]=useState<BagItem[]>([]);
 const [bagOpen,setBagOpen]=useState(false);
 const [selectedSize,setSelectedSize]=useState('');
 const [shareNotice,setShareNotice]=useState('');
 const [coupon,setCoupon]=useState('');
 const [couponInput,setCouponInput]=useState('');
 const [couponNote,setCouponNote]=useState('');
 const [name,setName]=useState('');
 const [city,setCity]=useState('');
 const [summary,setSummary]=useState('');
 const navigate=useNavigate();
 const location=useLocation();
 const id=new URLSearchParams(location.searchStr).get('produto');
 const product=catalog.find(p=>p.id===id && p.active);
 const variant=product?.sizes.find(s=>s.ml===selectedSize);
 const count=items.reduce((sum,i)=>sum+i.quantity,0);
 const totals=bagTotals(items,coupon);
 useEffect(()=>{setSelectedSize('');setShareNotice('');},[id]);
 useEffect(()=>{
  const root=document.documentElement;
  root.style.setProperty('--primary',storeConfig.theme.primary);
  root.style.setProperty('--primary-foreground',themeContrast(storeConfig.theme.primary));
  root.style.setProperty('--background',storeConfig.theme.background);
  root.style.setProperty('--foreground',storeConfig.theme.foreground);
  root.style.setProperty('--card',storeConfig.theme.card);
 },[]);
 const add=(p:Product,ml:string)=>{
  if(!p.in_stock || !p.sizes.some(s=>s.ml===ml)) return;
  setItems(previous=>{
   const exists=previous.find(i=>i.productId===p.id && i.sizeMl===ml);
   return exists ? previous.map(i=>i===exists?{...i,quantity:i.quantity+1}:i) : [...previous,{productId:p.id,sizeMl:ml,quantity:1}];
  });
  setSummary('');setBagOpen(true);
 };
 const closeProduct=()=>{void navigate({to:'/',search:{}});};
 const openProduct=(productId:string)=>{void navigate({to:'/',search:{produto:productId},resetScroll:false});};
 const recommend=()=>{window.open(whatsappUrl(`Olá, ${storeConfig.name}! Gostaria de uma recomendação de fragrância.`),'_blank','noopener,noreferrer');};
 const searchQuick=()=>{
  if(location.pathname!=='/' && location.pathname!=='/fragrancias') {void navigate({to:'/fragrancias'});}
  setTimeout(()=>{document.getElementById('vitrine')?.scrollIntoView({behavior:'smooth'});document.getElementById('catalog-search')?.focus({preventScroll:true});},100);
 };
 const changeQuantity=(item:BagItem,delta:number)=>{setItems(previous=>previous.map(i=>i===item?{...i,quantity:i.quantity+delta}:i).filter(i=>i.quantity>0));setSummary('');};
 const checkout=(event:React.FormEvent<HTMLFormElement>)=>{
  event.preventDefault();
  if(!items.length || !name.trim() || !city.trim()) return;
  const message=orderMessage(items,coupon,name,city);setSummary(message);
  window.open(whatsappUrl(message),'_blank','noopener,noreferrer');
 };
 const share=async()=>{
  if(!product) return;
  const url=`${window.location.origin}/?produto=${encodeURIComponent(product.id)}`;
  try {await navigator.clipboard.writeText(url);setShareNotice('Link copiado!');} catch {setShareNotice(url);}
 };
 return <StoreContext.Provider value={{items,add,openBag:()=>setBagOpen(true),openProduct,recommend}}>
  <div className="announcement"><span>{storeConfig.defaultAnnouncement}</span><span className="coupon-note">Sua primeira escolha merece um presente: <strong>{storeConfig.coupon.code}</strong></span></div>
  <header className="store-header">
   <div className="container-store header-inner"><Link to="/" search={{}} aria-label="Maison Âmbar — Início"><Brand /></Link>
    <nav className="header-nav" aria-label="Menu principal"><Link to="/" search={{}} data-active={location.pathname==='/'}>Início</Link><Link to="/fragrancias" data-active={location.pathname==='/fragrancias'}>Fragrâncias</Link><Link to="/familias-olfativas" data-active={location.pathname==='/familias-olfativas'}>Famílias Olfativas</Link><Link to="/sobre" data-active={location.pathname==='/sobre'}>Sobre</Link></nav>
    <div className="header-actions"><Button variant="header" size="icon" className="search-action" aria-label="Buscar fragrâncias" title="Buscar fragrâncias" onClick={searchQuick}><Search /></Button><Button variant="header" onClick={()=>setBagOpen(true)}><ShoppingBag />Sacola<span className="bag-count">{count}</span></Button></div>
   </div>
   <nav className="mobile-menu" aria-label="Menu no celular"><Link to="/" search={{}}>Início</Link><Link to="/fragrancias">Fragrâncias</Link><Link to="/familias-olfativas">Famílias Olfativas</Link><Link to="/sobre">Sobre</Link></nav>
  </header>
  {children}
  <footer className="site-footer"><div className="container-store"><div className="footer-grid"><div><Link to="/" search={{}} aria-label="Maison Âmbar — Início"><Brand /></Link><p className="footer-description">Mais do que perfumes, encontros com a sua essência. Uma curadoria feita para despertar os sentidos.</p></div><div><h3 className="footer-heading">Explore a Maison</h3><Link className="footer-link" to="/fragrancias">Todas as fragrâncias</Link><Link className="footer-link" to="/familias-olfativas">Famílias olfativas</Link><Link className="footer-link" to="/sobre">Nossa essência</Link><Button variant="link" className="footer-link p-0 h-auto" onClick={recommend}>Consultoria olfativa <ArrowRight size={12}/></Button></div><div><h3 className="footer-heading">Vamos conversar</h3><a className="footer-link" href={whatsappUrl('Olá! Gostaria de conhecer a Maison Âmbar.')} target="_blank" rel="noreferrer"><MessageCircle size={15}/>{storeConfig.whatsappDisplay}</a>{storeConfig.instagramUrl && <a className="footer-link" href={storeConfig.instagramUrl} target="_blank" rel="noreferrer"><Instagram size={15}/>{storeConfig.instagramHandle}</a>}{storeConfig.physicalStore.active && <><p className="footer-link"><MapPin size={15}/>{storeConfig.physicalStore.address}</p><a className="footer-link" href={storeConfig.physicalStore.mapsUrl} target="_blank" rel="noreferrer">Como chegar <ArrowRight size={12}/></a></>}<p className="footer-link"><ShoppingBag size={15}/>Envios para todo o Brasil</p></div></div><div className="footer-bottom"><span>© 2026 {storeConfig.name}. Todos os direitos reservados.</span><span>Catálogo demonstrativo • Preços simulados • Imagens ilustrativas</span><span>Feito para os seus sentidos.</span></div></div></footer>
  <Button className="whatsapp-float" variant="editorial" aria-label="Conversar no WhatsApp" title="Conversar no WhatsApp" onClick={recommend}><MessageCircle /></Button>
  <Dialog open={Boolean(product)} onOpenChange={open=>{if(!open) closeProduct();}}><DialogContent className="product-dialog">{product && <div className="detail-grid"><img className="detail-photo" src={product.image_url} alt={product.name}/><div className="detail-copy"><span className="eyebrow">{product.brand}</span><DialogTitle>{product.name}</DialogTitle><span className="product-label static inline-block">{product.material}</span><div className="stock"><Check size={12}/>{product.in_stock?'Disponível • Pronta entrega':'Indisponível'}</div><DialogDescription className="detail-description">{product.description}</DialogDescription><h3 className="text-xl mt-5 mb-2">Destaques & Notas Olfativas</h3><ul className="notes-list">{product.characteristics.map(note=><li key={note}>{note}</li>)}</ul><div className="detail-sizes"><label>Volumetria / Versão <span className="text-primary">*</span></label><div className="size-list">{product.sizes.map(s=><Button variant="outline" className="size-chip" data-selected={s.ml===selectedSize} key={s.ml} onClick={()=>setSelectedSize(s.ml)}>{s.label}</Button>)}</div></div><div className="price-row">{variant ? <><strong>{money(sizePrice(variant))}</strong>{variant.sale_price && <span className="old-price">{money(variant.price)}</span>}</> : <span className="text-xs text-muted-foreground">Selecione uma versão para ver o preço</span>}</div><div className="detail-buttons"><Button disabled={!variant || !product.in_stock} onClick={()=>{if(variant){add(product,variant.ml);closeProduct();}}}><ShoppingBag/>Adicionar à sacola</Button><Button variant="outline" onClick={()=>window.open(whatsappUrl(`Olá! Tenho uma dúvida sobre ${product.name}${variant?` — ${variant.label}`:''}.`),'_blank','noopener,noreferrer')}><MessageCircle/>Tirar dúvida sobre essa fragrância no WhatsApp</Button><Button variant="ghost" onClick={share}><Share2/>{shareNotice || 'Compartilhar fragrância'}</Button></div></div></div>}</DialogContent></Dialog>
  <Sheet open={bagOpen} onOpenChange={setBagOpen}><SheetContent className="cart-sheet"><SheetTitle>Sua sacola <span className="text-primary">({count})</span></SheetTitle><SheetDescription>Uma nova assinatura olfativa está a caminho.</SheetDescription><div className="cart-content">{items.length===0?<div className="empty-results"><ShoppingBag className="mx-auto text-primary" size={35}/><h3>Sua próxima descoberta</h3><p className="text-xs text-muted-foreground mb-6">Escolha uma fragrância para começar.</p><Button onClick={()=>{setBagOpen(false);searchQuick();}}>Explorar fragrâncias <ArrowRight/></Button></div>:<><div>{items.map(item=>{const line=getBagLine(item);return line?<div className="cart-item" key={`${item.productId}-${item.sizeMl}`}><img src={line.product.image_url} alt={line.product.name}/><div className="cart-item-info"><h3>{line.product.name}</h3><p>{line.size.label}</p><div className="cart-item-bottom"><div className="quantity"><Button size="icon" variant="outline" aria-label={`Diminuir quantidade de ${line.product.name} ${line.size.ml}`} onClick={()=>changeQuantity(item,-1)}><Minus size={12}/></Button><span>{item.quantity}</span><Button size="icon" variant="outline" aria-label={`Aumentar quantidade de ${line.product.name} ${line.size.ml}`} onClick={()=>changeQuantity(item,1)}><Plus size={12}/></Button></div><strong>{money(line.total)}</strong><Button size="icon" variant="ghost" aria-label={`Remover ${line.product.name} ${line.size.ml}`} onClick={()=>{setItems(prev=>prev.filter(i=>i!==item));setSummary('');}}><Trash2 size={13}/></Button></div></div></div>:null;})}</div><form className="cart-form" onSubmit={checkout}><label htmlFor="coupon">Cupom de desconto</label><div className="coupon-field"><input id="coupon" className="field" placeholder="Seu cupom" value={couponInput} onChange={e=>setCouponInput(e.target.value)}/><Button type="button" variant="outline" onClick={()=>{const valid=couponInput.trim().toUpperCase()===storeConfig.coupon.code;setCoupon(valid?storeConfig.coupon.code:'');setCouponNote(valid?`Cupom aplicado: ${storeConfig.coupon.percentage}% de desconto.`:'Cupom inválido. Confira o código.');setSummary('');}}>Aplicar</Button></div><p className={`form-note ${coupon?'success':''}`} role="status">{couponNote || `Primeira compra? Use ${storeConfig.coupon.code} para ${storeConfig.coupon.percentage}% de desconto.`}</p><label htmlFor="customer-name">Seu nome *</label><input id="customer-name" className="field" required value={name} onChange={e=>{setName(e.target.value);setSummary('');}} autoComplete="name" placeholder="Como podemos chamar você?"/><label htmlFor="customer-city">Cidade / CEP *</label><input id="customer-city" className="field" required value={city} onChange={e=>{setCity(e.target.value);setSummary('');}} placeholder="Ex.: Belo Horizonte — 30130-000" autoComplete="postal-code"/><div className="cart-totals mt-6"><div><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>{totals.discount>0&&<div className="text-success"><span>Desconto ({storeConfig.coupon.percentage}%)</span><span>− {money(totals.discount)}</span></div>}<div><span>Frete</span><span>A combinar</span></div><div className="grand-total"><strong>Total estimado</strong><strong>{money(totals.total)}</strong></div></div><Button type="submit" className="checkout-button"><MessageCircle/>Finalizar pedido no WhatsApp <ArrowRight/></Button><p className="form-note text-center">Você confirma a disponibilidade e o frete pelo WhatsApp. Nenhum pagamento é realizado aqui.</p></form>{summary&&<><h3 className="text-xl mb-2">Resumo enviado ao WhatsApp</h3><pre className="checkout-summary" aria-label="Resumo do pedido">{summary}</pre></>}</>}</div></SheetContent></Sheet>
 </StoreContext.Provider>;
}
