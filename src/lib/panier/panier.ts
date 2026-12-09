// Logique pure du panier (sans stockage) : testée dans panier.test.ts.

const QUANTITE_MAX = 10;
const LIGNES_MAX = 50;

type lignePanierType = {
    priceId: string;
    slug: string;
    nom: string;
    libelleVariante: string | null;
    // Prix affiché au moment de l'ajout ; Stripe Checkout fait foi au paiement.
    montant: number;
    image: string | null;
    quantite: number;
};

function borner(quantite: number) {
    return Math.max(1, Math.min(QUANTITE_MAX, Math.floor(quantite)));
}

function ajouter(lignes: lignePanierType[], ajout: lignePanierType): lignePanierType[] {
    const existante = lignes.find((l) => l.priceId === ajout.priceId);
    if (existante) {
        return lignes.map((l) =>
            l.priceId === ajout.priceId
                ? { ...l, quantite: borner(l.quantite + ajout.quantite) }
                : l,
        );
    }
    if (lignes.length >= LIGNES_MAX) {
        return lignes;
    }
    return [...lignes, { ...ajout, quantite: borner(ajout.quantite) }];
}

function changerQuantite(lignes: lignePanierType[], priceId: string, quantite: number) {
    return lignes.map((l) => (l.priceId === priceId ? { ...l, quantite: borner(quantite) } : l));
}

function retirer(lignes: lignePanierType[], priceId: string) {
    return lignes.filter((l) => l.priceId !== priceId);
}

function compterArticles(lignes: lignePanierType[]) {
    return lignes.reduce((total, l) => total + l.quantite, 0);
}

function calculerSousTotal(lignes: lignePanierType[]) {
    return lignes.reduce((total, l) => total + l.montant * l.quantite, 0);
}

// Relit un panier venu du localStorage : ignore tout ce qui n'a pas la bonne forme.
function lirePanier(brut: unknown): lignePanierType[] {
    if (!Array.isArray(brut)) {
        return [];
    }
    return brut
        .filter(
            (l): l is lignePanierType =>
                !!l &&
                typeof l.priceId === 'string' &&
                typeof l.slug === 'string' &&
                typeof l.nom === 'string' &&
                typeof l.montant === 'number' &&
                typeof l.quantite === 'number',
        )
        .slice(0, LIGNES_MAX)
        .map((l) => ({
            priceId: l.priceId,
            slug: l.slug,
            nom: l.nom,
            libelleVariante: typeof l.libelleVariante === 'string' ? l.libelleVariante : null,
            montant: l.montant,
            image: typeof l.image === 'string' ? l.image : null,
            quantite: borner(l.quantite),
        }));
}

const panier = {
    ajouter,
    changerQuantite,
    retirer,
    compterArticles,
    calculerSousTotal,
    lirePanier,
};

export { panier, QUANTITE_MAX };
export type { lignePanierType };
