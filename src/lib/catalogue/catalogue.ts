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

type sourceType = 'stripe' | 'demo' | 'vide';

// Le catalogue de démonstration n'est jamais servi par défaut : il faut le demander
// (CATALOGUE_DEMO=1), pour qu'une clé Stripe oubliée en production ne publie pas de faux produits.
function choisirSource(): sourceType {
    if (process.env.STRIPE_SECRET_KEY) {
        return 'stripe';
    }
    if (process.env.CATALOGUE_DEMO === '1') {
        return 'demo';
    }
    if (process.env.NODE_ENV === 'production') {
        throw new Error(
            'STRIPE_SECRET_KEY manquante : renseignez-la, ou CATALOGUE_DEMO=1 pour afficher le catalogue de démonstration.',
        );
    }
    // En développement, sans clé ni démo : boutique vide.
    return 'vide';
}

const SOURCE = choisirSource();

const chargerCatalogue = unstable_cache(
    async (): Promise<produitType[]> => {
        if (SOURCE === 'demo') {
            return CATALOGUE_DEMO;
        }
        if (SOURCE === 'vide') {
            return [];
        }
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
        const [products, prices] = await Promise.all([
            stripe.products.list({ active: true, limit: 100 }).autoPagingToArray({ limit: 1000 }),
            stripe.prices.list({ active: true, limit: 100 }).autoPagingToArray({ limit: 5000 }),
        ]);
        return mapperCatalogue(products, prices);
    },
    // La source fait partie de la clé : sinon un catalogue de démo resterait en cache (jusqu'à
    // 1 h, et d'un build à l'autre) après l'ajout de la clé Stripe.
    ['catalogue', SOURCE],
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

export {
    CATALOGUE_TAG,
    SOURCE,
    listerProduits,
    listerNouveautes,
    trouverProduit,
    listerProduitsLies,
};
