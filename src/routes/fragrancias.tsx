import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { CatalogView } from '@/components/store/catalog-view';
import { filters } from '@/data/catalog';
export const Route=createFileRoute('/fragrancias')({validateSearch:z.object({familia:z.string().optional()}),head:()=>({meta:[{title:'Fragrâncias | Catálogo Maison Âmbar'},{name:'description',content:'Explore nossa seleção de perfumes árabes, importados, contratipos e decants. Busque por marca, notas e família olfativa.'},{property:'og:title',content:'Fragrâncias | Maison Âmbar'},{property:'og:description',content:'Encontre seu perfume favorito e escolha entre frascos lacrados e decants.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Fragrancias});
function Fragrancias(){const {familia}=Route.useSearch();const initial=filters.find(f=>f===familia) ?? 'Todos';return <main><CatalogView key={initial} initialFilter={initial}/></main>;}
