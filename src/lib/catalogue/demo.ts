import { produitType } from './types';

// Catalogue de démonstration, utilisé tant qu'aucune clé Stripe n'est configurée
// (maquette à valider avec Alice). Les priceId factices sont refusés par l'API au paiement.
const AQUARELLE = '/maquette/aquarelle-chateau-dragon.png';
const STICKERS = '/maquette/stickers-automne.png';

function demo(
    index: number,
    produit: Omit<produitType, 'id' | 'creeLe' | 'variantes' | 'personnalisation'> & {
        variantes: Array<[string | null, number]>;
        personnalisation?: string;
    },
): produitType {
    return {
        personnalisation: null,
        ...produit,
        id: `prod_demo${index}`,
        creeLe: 1_760_000_000 - index * 86_400,
        variantes: produit.variantes.map(([libelle, montant], i) => ({
            priceId: `price_demo${index}_${i}`,
            libelle,
            montant,
        })),
    };
}

const CATALOGUE_DEMO: produitType[] = [
    demo(1, {
        slug: 'le-chateau-au-dragon',
        nom: 'Le château au dragon',
        description:
            "Un dragon traverse la pleine lune au-dessus d'un château endormi. Aquarelle lavande et ocre, reproduite sur un beau papier texturé.",
        details: 'Impression giclée · papier aquarelle 300 g',
        categorie: 'prints',
        images: [AQUARELLE],
        variantes: [
            ['A5', 1200],
            ['A4', 1800],
        ],
    }),
    demo(2, {
        slug: 'planche-cozy-automne',
        personnalisation: 'Précisez quels stickers vous souhaitez au moment du paiement.',
        nom: 'Lot « Cozy automne »',
        description:
            'Citrouilles, chocolat chaud, pull douillet et petite sorcière : quinze stickers pour sentir la cannelle toute l’année.',
        details: 'Vinyle mat waterproof · 15 stickers · 4 à 7 cm',
        categorie: 'stickers',
        images: [STICKERS],
        variantes: [[null, 900]],
    }),
    demo(3, {
        slug: 'petite-sorciere',
        nom: 'Petite sorcière',
        description: 'Une petite sorcière au chapeau bleu, toujours un peu dans la lune.',
        details: 'Vinyle mat waterproof · 6 cm',
        categorie: 'stickers',
        images: [STICKERS],
        variantes: [[null, 300]],
    }),
    demo(4, {
        slug: 'marque-page-nuit-de-lune',
        nom: 'Marque-page « Nuit de lune »',
        description: 'Pour garder sa page au cœur des contes, sous la lune et les nuages violets.',
        details: 'Papier 350 g pelliculé mat · 5 × 15 cm',
        categorie: 'marque-pages',
        images: [AQUARELLE],
        variantes: [[null, 450]],
    }),
    demo(5, {
        slug: 'tarte-aux-pommes',
        nom: 'Tarte aux pommes',
        description: 'La part de tarte encore tiède, avec sa tranche de pomme sur le dessus.',
        details: 'Vinyle mat waterproof · 5,5 cm',
        categorie: 'stickers',
        images: [STICKERS],
        variantes: [[null, 300]],
    }),
    demo(6, {
        slug: 'marque-page-feuilles-d-automne',
        nom: "Marque-page « Feuilles d'automne »",
        description:
            'Érable, chêne et bouleau : une pluie de feuilles rousses entre deux chapitres.',
        details: 'Papier 350 g pelliculé mat · 5 × 15 cm',
        categorie: 'marque-pages',
        images: [STICKERS],
        variantes: [[null, 450]],
    }),
    demo(7, {
        slug: 'brumes-violettes',
        nom: 'Brumes violettes',
        description: 'Forêt de sapins et collines dans la brume du soir.',
        details: 'Impression giclée · papier aquarelle 300 g',
        categorie: 'prints',
        images: [AQUARELLE],
        variantes: [
            ['A6', 700],
            ['A5', 1200],
        ],
    }),
    demo(8, {
        slug: 'petit-fantome',
        nom: 'Petit fantôme',
        description: 'Un fantôme tout timide qui ne fait peur à personne.',
        details: 'Vinyle mat waterproof · 5 cm',
        categorie: 'stickers',
        images: [STICKERS],
        variantes: [[null, 300]],
    }),
    demo(9, {
        slug: 'pochette-surprise',
        nom: 'Pochette surprise',
        description: 'Un assortiment de stickers et un marque-page choisis par Alice.',
        details: null,
        categorie: 'autres',
        images: [STICKERS],
        variantes: [[null, 1000]],
    }),
];

export { CATALOGUE_DEMO };
