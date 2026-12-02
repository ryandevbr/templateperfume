import { describe, expect, it } from 'vitest';
import { catalog } from '@/data/catalog';
import { bagTotals, matchesProduct, orderMessage, sizePrice, whatsappUrl, themeContrast } from '@/lib/shop';
import { storeConfig } from '@/config/store.config';
describe('Boutique rules',()=>{
 it('ships ten simulated active fragrances',()=>{expect(catalog.filter(p=>p.active)).toHaveLength(10);});
 it('finds fragrances by vanilla notes without requiring accents',()=>{const p=catalog.find(p=>p.id==='khamrah');expect(p&&matchesProduct(p,'Todos','Baunilha')).toBe(true);});
 it('offers 5ml and 10ml decants alongside the original full bottle',()=>{const p=catalog.find(p=>p.id==='khamrah');expect(p?.sizes.map(s=>s.ml)).toEqual(['5ml','10ml','100ml']);});
 it('calculates the selected volume price rather than the bottle price',()=>{const s=catalog.find(p=>p.id==='khamrah')?.sizes.find(s=>s.ml==='5ml');expect(s&&sizePrice(s)).toBe(39.90);expect(bagTotals([{productId:'khamrah',sizeMl:'5ml',quantity:2}],'').total).toBe(79.80);});
 it('applies PRIMEIRACOMPRA consistently and rejects an invalid coupon',()=>{const items=[{productId:'khamrah',sizeMl:'100ml',quantity:1}];expect(bagTotals(items,'primeiracompra')).toEqual({subtotal:299.90,discount:29.99,total:269.91});expect(bagTotals(items,'INVALID').discount).toBe(0);});
 it('includes selected volume, quantity, customer and discounted total in WhatsApp',()=>{const message=orderMessage([{productId:'khamrah',sizeMl:'5ml',quantity:2}],'PRIMEIRACOMPRA','Ana','Belo Horizonte');expect(message).toContain('5ml (Decant) | Qtd: 2');expect(message).toContain('Nome: Ana');expect(message).toContain('Cidade/CEP: Belo Horizonte');expect(message).toContain('Total estimado: R$ 71,82');});
 it('routes orders to the provided store WhatsApp',()=>{expect(storeConfig.whatsapp).toBe('5531997515006');expect(whatsappUrl('Olá')).toBe('https://wa.me/5531997515006?text=Ol%C3%A1');});
 it('shows the provided physical store with a matching Maps destination',()=>{expect(storeConfig.physicalStore.active).toBe(true);expect(storeConfig.physicalStore.address).toBe('Rua Minas Gerais, 100, Cachoeira do Vale, Timóteo - MG');expect(new URL(storeConfig.physicalStore.mapsUrl).searchParams.get('query')).toBe(storeConfig.physicalStore.address);});
 it('selects contrasting text when the primary color changes',()=>{expect(themeContrast('#FFFFFF')).toBe('#18181B');expect(themeContrast('#18181B')).toBe('#FFFFFF');});
});
