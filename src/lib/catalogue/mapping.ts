import type Stripe from 'stripe';
import { CATEGORIES, categorieType, produitType, varianteType } from './types';

// Transforme les produits et prix Stripe actifs en catalogue de la boutique. Fonction pure :
// tout ce qu'Alice saisit dans le dashboard Stripe passe par ici.
function mapperCatalogue(products: Stripe.Product[], prices: Stripe.Price[]): produitType[] {
    const variantesParProduit = new Map<string, varianteType[]>();
    for (const price of prices) {
        if (!estPrixVendable(price)) {
            continue;
        }
        const productId = typeof price.product === 'string' ? price.product : price.product.id;
        const variantes = variantesParProduit.get(productId) ?? [];
        variantes.push({
            priceId: price.id,
            libelle: price.nickname?.trim() || null,
            montant: price.unit_amount as number,
        });
        variantesParProduit.set(productId, variantes);
    }

    const produits: produitType[] = [];
    const slugsPris = new Set<string>();
    const tries = [...products].sort((a, b) => a.created - b.created);
    for (const product of tries) {
        const variantes = variantesParProduit.get(product.id);
        if (!product.active || !variantes || variantes.length === 0) {
            continue;
        }
        variantes.sort((a, b) => a.montant - b.montant);
        produits.push({
            id: product.id,
            slug: choisirSlug(product, slugsPris),
            nom: product.name,
            description: product.description?.trim() || null,
            details: product.metadata.details?.trim() || null,
            categorie: lireCategorie(product.metadata.categorie),
            personnalisation: product.metadata.personnalisation?.trim() || null,
            images: product.images,
            variantes,
            creeLe: product.created,
        });
    }
    return produits.sort((a, b) => b.creeLe - a.creeLe);
}

// Pas de stock ni d'abonnement : seuls les prix ponctuels en euros sont vendus en ligne.
function estPrixVendable(price: Stripe.Price) {
    return (
        price.active &&
        price.type === 'one_time' &&
        price.currency === 'eur' &&
        typeof price.unit_amount === 'number' &&
        price.unit_amount > 0
    );
}

// Tolère les variantes de saisie (« Marque pages », « STICKERS », « print »…).
function lireCategorie(valeur: string | undefined): categorieType {
    const normalisee = slugifier(valeur ?? '');
    const alias: Record<string, categorieType> = {
        sticker: 'stickers',
        'marque-page': 'marque-pages',
        marquepages: 'marque-pages',
        print: 'prints',
    };
    const categorie = alias[normalisee] ?? normalisee;
    return (CATEGORIES as readonly string[]).includes(categorie)
        ? (categorie as categorieType)
        : 'autres';
}

// Slug lisible tiré du nom (ou de la métadonnée `slug`), rendu unique par la fin de l'id.
function choisirSlug(product: Stripe.Product, slugsPris: Set<string>) {
    const base = slugifier(product.metadata.slug || product.name) || 'produit';
    let slug = base;
    if (slugsPris.has(slug)) {
        slug = `${base}-${product.id.slice(-6).toLowerCase()}`;
    }
    slugsPris.add(slug);
    return slug;
}

function slugifier(valeur: string) {
    return valeur
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export { mapperCatalogue, lireCategorie, slugifier };
