import 'server-only';
import Stripe from 'stripe';
import { unstable_cache } from 'next/cache';
import { CATALOGUE_DEMO } from './demo';
import { mapperCatalogue } from './mapping';
import { categorieType, produitType } from './types';

// Tag invalidé par le webhook Stripe de revalidation (src/app/api/revalidate/route.ts).
const CATALOGUE_TAG = 'catalogue';

// Filet de sécurité si un webhook se perd : le catalogue se rafraîchit au plus tard toutes les heures.
const REVALIDATE_SECONDES = 3600;

const chargerCatalogue = unstable_cache(
    async (): Promise<produitType[]> => {
        const cle = process.env.STRIPE_SECRET_KEY;
        if (!cle) {
            return CATALOGUE_DEMO;
        }
        const stripe = new Stripe(cle);
        const [products, prices] = await Promise.all([
            stripe.products.list({ active: true, limit: 100 }).autoPagingToArray({ limit: 1000 }),
            stripe.prices.list({ active: true, limit: 100 }).autoPagingToArray({ limit: 5000 }),
        ]);
        return mapperCatalogue(products, prices);
    },
    ['catalogue'],
    { tags: [CATALOGUE_TAG], revalidate: REVALIDATE_SECONDES },
);

async function listerProduits(categorie?: categorieType) {
    const produits = await chargerCatalogue();
    return categorie ? produits.filter((p) => p.categorie === categorie) : produits;
}

async function listerNouveautes(nombre = 8) {
    return (await chargerCatalogue()).slice(0, nombre);
}

async function trouverProduit(slug: string) {
    return (await chargerCatalogue()).find((p) => p.slug === slug);
}

async function listerProduitsLies(produit: produitType, nombre = 4) {
    return (await chargerCatalogue())
        .filter((p) => p.categorie === produit.categorie && p.id !== produit.id)
        .slice(0, nombre);
}

async function estCatalogueDemo() {
    return !process.env.STRIPE_SECRET_KEY;
}

export {
    CATALOGUE_TAG,
    listerProduits,
    listerNouveautes,
    trouverProduit,
    listerProduitsLies,
    estCatalogueDemo,
};
