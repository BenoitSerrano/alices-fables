import { describe, expect, it } from 'vitest';
import { lignePanierType, panier } from './panier';

const ligne = (priceId: string, quantite = 1, montant = 300): lignePanierType => ({
    priceId,
    slug: priceId,
    nom: priceId,
    libelleVariante: null,
    montant,
    image: null,
    quantite,
});

describe('panier', () => {
    it('cumule les quantités d’un même prix, plafonnées à 10', () => {
        let lignes = panier.ajouter([], ligne('price_a', 4));
        lignes = panier.ajouter(lignes, ligne('price_a', 9));
        expect(lignes).toHaveLength(1);
        expect(lignes[0].quantite).toBe(10);
    });

    it('distingue les variantes d’un même produit', () => {
        const lignes = panier.ajouter(panier.ajouter([], ligne('price_a5')), ligne('price_a4'));
        expect(lignes.map((l) => l.priceId)).toEqual(['price_a5', 'price_a4']);
    });

    it('borne les quantités modifiées entre 1 et 10', () => {
        const lignes = [ligne('price_a', 2)];
        expect(panier.changerQuantite(lignes, 'price_a', 0)[0].quantite).toBe(1);
        expect(panier.changerQuantite(lignes, 'price_a', 42)[0].quantite).toBe(10);
    });

    it('calcule le nombre d’articles et le sous-total', () => {
        const lignes = [ligne('price_a', 2, 300), ligne('price_b', 1, 1200)];
        expect(panier.compterArticles(lignes)).toBe(3);
        expect(panier.calculerSousTotal(lignes)).toBe(1800);
        expect(panier.retirer(lignes, 'price_a')).toEqual([ligne('price_b', 1, 1200)]);
    });

    it('ignore un contenu de localStorage corrompu', () => {
        expect(panier.lirePanier('nimporte quoi')).toEqual([]);
        expect(panier.lirePanier([{ priceId: 1 }, ligne('price_a', 99)])).toEqual([
            ligne('price_a', 10),
        ]);
    });
});
