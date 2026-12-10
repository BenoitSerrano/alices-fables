import type Stripe from 'stripe';
import { describe, expect, it } from 'vitest';
import { lireCategorie, mapperCatalogue, slugifier } from './mapping';

function produit(id: string, surcharge: Partial<Stripe.Product> = {}): Stripe.Product {
    return {
        id,
        object: 'product',
        active: true,
        name: `Produit ${id}`,
        description: null,
        images: [],
        metadata: {},
        created: 1000,
        ...surcharge,
    } as Stripe.Product;
}

function prix(id: string, product: string, surcharge: Partial<Stripe.Price> = {}): Stripe.Price {
    return {
        id,
        object: 'price',
        active: true,
        product,
        type: 'one_time',
        currency: 'eur',
        unit_amount: 500,
        nickname: null,
        ...surcharge,
    } as Stripe.Price;
}

describe('mapperCatalogue', () => {
    it('associe les prix à leur produit, triés par montant, avec le nickname comme libellé', () => {
        const [p] = mapperCatalogue(
            [produit('prod_1', { metadata: { categorie: 'prints', details: ' Papier 300 g ' } })],
            [
                prix('price_a4', 'prod_1', { unit_amount: 1800, nickname: 'A4' }),
                prix('price_a5', 'prod_1', { unit_amount: 1200, nickname: 'A5' }),
            ],
        );
        expect(p.categorie).toBe('prints');
        expect(p.details).toBe('Papier 300 g');
        expect(p.personnalisation).toBeNull();
        expect(p.variantes).toEqual([
            { priceId: 'price_a5', libelle: 'A5', montant: 1200 },
            { priceId: 'price_a4', libelle: 'A4', montant: 1800 },
        ]);
    });

    it('écarte les produits sans prix vendable (inactif, récurrent, autre devise, gratuit)', () => {
        const produits = mapperCatalogue(
            [produit('prod_1'), produit('prod_2'), produit('prod_3'), produit('prod_4')],
            [
                prix('p1', 'prod_1', { active: false }),
                prix('p2', 'prod_2', { type: 'recurring' }),
                prix('p3', 'prod_3', { currency: 'usd' }),
                prix('p4', 'prod_4', { unit_amount: 0 }),
            ],
        );
        expect(produits).toEqual([]);
    });

    it('écarte un produit archivé même s’il a encore un prix actif', () => {
        expect(
            mapperCatalogue([produit('prod_1', { active: false })], [prix('p', 'prod_1')]),
        ).toEqual([]);
    });

    it('trie les nouveautés en premier et rend les slugs uniques', () => {
        const produits = mapperCatalogue(
            [
                produit('prod_ancienAAAAAA', { name: 'Petit fantôme', created: 1 }),
                produit('prod_recentBBBBBB', { name: 'Petit Fantôme !', created: 2 }),
            ],
            [prix('p1', 'prod_ancienAAAAAA'), prix('p2', 'prod_recentBBBBBB')],
        );
        expect(produits.map((p) => p.slug)).toEqual(['petit-fantome-bbbbbb', 'petit-fantome']);
    });

    it('utilise la métadonnée slug si elle est renseignée', () => {
        const [p] = mapperCatalogue(
            [produit('prod_1', { name: 'Nom long', metadata: { slug: 'Court' } })],
            [prix('p', 'prod_1')],
        );
        expect(p.slug).toBe('court');
    });
});

it('lit la consigne de personnalisation', () => {
    const [p] = mapperCatalogue(
        [produit('prod_1', { metadata: { personnalisation: ' Précisez vos stickers ' } })],
        [prix('p', 'prod_1')],
    );
    expect(p.personnalisation).toBe('Précisez vos stickers');
});

describe('lireCategorie', () => {
    it.each([
        ['stickers', 'stickers'],
        ['Sticker', 'stickers'],
        ['Marque pages', 'marque-pages'],
        ['marque-page', 'marque-pages'],
        ['PRINTS', 'prints'],
        ['print', 'prints'],
        ['badges', 'autres'],
        [undefined, 'autres'],
    ])('%s → %s', (valeur, attendu) => {
        expect(lireCategorie(valeur)).toBe(attendu);
    });
});

describe('slugifier', () => {
    it('retire accents et ponctuation', () => {
        expect(slugifier("Marque-page « Feuilles d'automne »")).toBe(
            'marque-page-feuilles-d-automne',
        );
    });
});
