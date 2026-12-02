import { catalog, type Product, type ProductSize } from '@/data/catalog';
import { storeConfig } from '@/config/store.config';
export const money = (value:number) => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const sizePrice = (size:ProductSize) => size.sale_price ?? size.price;
export interface BagItem { productId:string; sizeMl:string; quantity:number; }
export function matchesProduct(p:Product,filter:string,query:string) {
 const text=normalize([p.name,p.brand,p.category,p.material,p.notes,p.origin,...p.characteristics].join(' '));
 if(!p.active || !text.includes(normalize(query.trim()))) return false;
 switch(filter) {
  case 'Todos': return true;
  case 'Promoções': return p.is_on_sale;
  case 'Decants': return p.sizes.some(s=>s.label.includes('Decant'));
  case 'Oriental / Árabe': return text.includes('oriental') || p.origin==='Perfumes Árabes';
  case 'Doce / Gourmand': return text.includes('doce') || text.includes('gourmand');
  default: return text.includes(normalize(filter));
 }
}
export function getBagLine(item:BagItem) {
 const product=catalog.find(p=>p.id===item.productId);
 const size=product?.sizes.find(s=>s.ml===item.sizeMl);
 if(!product || !size) return null;
 return {product,size,quantity:item.quantity,total:Math.round(sizePrice(size)*item.quantity*100)/100};
}
export function bagTotals(items:BagItem[],coupon:string) {
 const subtotal=Math.round(items.reduce((sum,item)=>sum+(getBagLine(item)?.total ?? 0),0)*100)/100;
 const valid=coupon.trim().toUpperCase()===storeConfig.coupon.code;
 const discount=valid ? Math.round(subtotal*storeConfig.coupon.percentage)/100 : 0;
 return {subtotal,discount,total:Math.round((subtotal-discount)*100)/100};
}
export function orderMessage(items:BagItem[],coupon:string,name:string,city:string) {
 const totals=bagTotals(items,coupon);
 const lines=items.flatMap(item=>{
  const line=getBagLine(item);return line ? [`• ${line.product.name} — ${line.size.label} | Qtd: ${line.quantity} | ${money(line.total)}`] : [];
 });
 return [`Olá, ${storeConfig.name}! Gostaria de fazer um pedido.`,``,`Nome: ${name.trim()}`,`Cidade/CEP: ${city.trim()}`,``,...lines,``,`Subtotal: ${money(totals.subtotal)}`,`Desconto${totals.discount ? ` (${storeConfig.coupon.code}, ${storeConfig.coupon.percentage}%)` : ''}: ${money(totals.discount)}`,`Total estimado: ${money(totals.total)}`,``,`Frete e disponibilidade a confirmar. Imagens e catálogo ilustrativos.`].join('\n');
}
export function whatsappUrl(message:string) {return `https://wa.me/${storeConfig.whatsapp}?text=${encodeURIComponent(message)}`;}
export function themeContrast(hex:string) {
 const rgb=hex.replace('#','').match(/.{2}/g)?.map(v=>parseInt(v,16)/255);
 if(!rgb || rgb.length!==3) return '#FFFFFF';
 const linear=rgb.map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 const lum=(linear[0] ?? 0)*0.2126+(linear[1] ?? 0)*0.7152+(linear[2] ?? 0)*0.0722;
 return (lum+0.05)/0.05 > 1.05/(lum+0.05) ? '#18181B' : '#FFFFFF';
}
