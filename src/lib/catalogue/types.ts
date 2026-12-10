const CATEGORIES = ['stickers', 'marque-pages', 'prints', 'autres'] as const;

type categorieType = (typeof CATEGORIES)[number];

type varianteType = {
    priceId: string;
    // Nickname du prix Stripe (ex. « A5 »), null pour un produit sans variante.
    libelle: string | null;
    // En centimes d'euro.
    montant: number;
};

type produitType = {
    id: string;
    slug: string;
    nom: string;
    description: string | null;
    // Ligne de caractéristiques (métadonnée Stripe `details`), ex. « Vinyle mat · 5,5 × 7,7 cm ».
    details: string | null;
    categorie: categorieType;
    // Consigne affichée sur la page produit quand le client doit préciser son choix (métadonnée
    // Stripe `personnalisation`, ex. « Précisez quels stickers vous souhaitez »). Un champ
    // « Précisions » est alors ajouté à la page de paiement.
    personnalisation: string | null;
    images: string[];
    // Triées par montant croissant, au moins une.
    variantes: varianteType[];
    // Timestamp (secondes) de création du produit Stripe : sert à l'ordre des nouveautés.
    creeLe: number;
};

const CATEGORIE_LABELS: Record<categorieType, string> = {
    stickers: 'Stickers',
    'marque-pages': 'Marque-pages',
    prints: 'Prints',
    autres: 'Autres trésors',
};

export { CATEGORIES, CATEGORIE_LABELS };
export type { categorieType, varianteType, produitType };
