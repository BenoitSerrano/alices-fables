// Import des annonces Etsy d'Alice dans Stripe. Les photos pointent vers le CDN d'Etsy
// (i.etsystatic.com) : provisoires, Alice les remplace depuis le dashboard Stripe.
//
//   node scripts/import-etsy/import-etsy.ts preparer   # CSV Etsy → produits.json + prix-variantes.csv
//   node scripts/import-etsy/import-etsy.ts simuler    # affiche ce qui serait créé, n'écrit rien
//   node scripts/import-etsy/import-etsy.ts importer   # copie les photos et crée les produits
//
// Voir scripts/import-etsy/README.md pour les variables d'environnement et les options.
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import Stripe from 'stripe';
import { adapterDescription, lireCsvEtsy } from './etsy.ts';
import type { annonceEtsyType, categorieType } from './etsy.ts';

const DOSSIER = path.join(import.meta.dirname, 'data');
const FICHIER_CSV_ETSY = path.join(DOSSIER, 'etsy-listings.csv');
const FICHIER_PRODUITS = path.join(DOSSIER, 'produits.json');
const FICHIER_PRIX = path.join(DOSSIER, 'prix-variantes.csv');

// Stripe accepte 8 images par produit.
const IMAGES_MAX = 8;
const METADATA_CLE = 'import_etsy';

const CONSIGNE_STICKERS =
    'Précisez quels stickers vous souhaitez dans le champ « Précisions » au moment du paiement.';

// Titres courts proposés à la place des titres Etsy (pensés pour le référencement Etsy).
const TITRES_COURTS: Record<string, string> = {
    'impression-biche-foret-a-l-aquarelle-print-nature-carte-post': 'La biche de Nara',
    'bundle-stickers-engages-lot-de-6-stickers': 'Stickers engagés',
    'stickers-princesse-mononoke-en-vinyle-brillant-pour-decorati': 'Stickers Princesse Mononoké',
    'autocollants-vinyle-brillants-impermeables-cadeau-pour-les-b': 'Stickers chats Book lovers',
    'marque-page-ecureuil-noel-illustration-feuilles-et-foret-cad': 'Marque-page écureuil de Noël',
    'marque-page-noel-voiture-illustration-de-noel-cadeau-pour-le': 'Marque-page voiture de Noël',
    'autocollants-animal-crossing-habitants-sticker-vinyle-brilla':
        'Stickers Animal Crossing · Habitants',
    'print-oiseau-etourneau-illustration-a-l-aquarelle': 'L’étourneau',
    'bundle-stickers-atelier-de-sorciere-lot-de-6-stickers': 'Stickers Atelier de sorcière',
    'stickers-animal-crossing-blathers-isabelle-celeste-lot-de-3':
        'Stickers Animal Crossing · Blathers, Isabelle & Celeste',
    'marque-page-renard-d-automne-illustration-feuilles-et-foret': 'Marque-page renard d’automne',
    'bundle-stickers-foret-enchantee-lot-de-5-stickers': 'Stickers Forêt enchantée',
    'bundle-stickers-automne-au-calme-lot-de-13-stickers': 'Stickers Automne au calme',
    'stickers-en-vinyle-brillant-animaux-de-la-foret-parfait-pour': 'Stickers animaux de la forêt',
    'print-dragon-et-chateau-dans-la-brume-impression-illustratio':
        'Le dragon et le château dans la brume',
};

const CONSIGNES: Record<string, string> = {
    'autocollants-animal-crossing-habitants-sticker-vinyle-brilla':
        'Précisez les villageois souhaités (même s’ils ne sont pas en photo !) dans le champ « Précisions » au moment du paiement.',
};

type produitImportType = {
    cle: string;
    titre: string;
    titreEtsy: string;
    categorie: categorieType;
    personnalisation: string | null;
    description: string;
    // URL des photos sur le CDN d'Etsy, enregistrées telles quelles dans Stripe.
    images: string[];
};

type ligneprixType = {
    cle: string;
    produit: string;
    variante: string;
    prixEtsyDeBase: string;
    prix: string;
};

type varianteImportType = { libelle: string | null; montant: number };

// --- preparer ----------------------------------------------------------------------------------

function preparer(forcer: boolean) {
    const annonces = lireCsvEtsy(fs.readFileSync(FICHIER_CSV_ETSY, 'utf8'));
    const nonEur = annonces.filter((a) => a.devise !== 'EUR');
    if (nonEur.length > 0) {
        throw new Error(`Annonces hors EUR : ${nonEur.map((a) => a.titreEtsy).join(', ')}`);
    }

    if (fs.existsSync(FICHIER_PRODUITS) && !forcer) {
        console.log(
            `${relatif(FICHIER_PRODUITS)} existe déjà : conservé (--forcer pour l'écraser).`,
        );
    } else {
        const produits: produitImportType[] = annonces.map(versProduit);
        fs.writeFileSync(FICHIER_PRODUITS, JSON.stringify(produits, null, 4) + '\n');
        console.log(`✓ ${relatif(FICHIER_PRODUITS)} : ${produits.length} produits.`);
    }

    if (fs.existsSync(FICHIER_PRIX) && !forcer) {
        console.log(`${relatif(FICHIER_PRIX)} existe déjà : conservé (--forcer pour l'écraser).`);
    } else {
        fs.writeFileSync(FICHIER_PRIX, construireCsvPrix(annonces));
        console.log(`✓ ${relatif(FICHIER_PRIX)} : prix à compléter (colonne « prix », en euros).`);
    }
}

function versProduit(annonce: annonceEtsyType): produitImportType {
    return {
        cle: annonce.cle,
        titre: TITRES_COURTS[annonce.cle] ?? annonce.titreEtsy,
        titreEtsy: annonce.titreEtsy,
        categorie: annonce.categorie,
        personnalisation: annonce.demandePrecisions
            ? (CONSIGNES[annonce.cle] ?? CONSIGNE_STICKERS)
            : null,
        description: adapterDescription(annonce.description),
        images: annonce.images,
    };
}

// Une ligne par variante. Le prix n'est pré-rempli que pour les annonces sans variante : le CSV
// Etsy ne donne que le prix de base, pas celui de chaque variante.
function construireCsvPrix(annonces: annonceEtsyType[]) {
    const lignes = [['cle', 'produit', 'variante', 'prix_etsy_de_base', 'prix']];
    for (const annonce of annonces) {
        const base = euros(annonce.prixBase);
        const titre = TITRES_COURTS[annonce.cle] ?? annonce.titreEtsy;
        if (annonce.variantes.length === 0) {
            lignes.push([annonce.cle, titre, '', base, base]);
        }
        for (const variante of annonce.variantes) {
            lignes.push([annonce.cle, titre, variante, base, '']);
        }
    }
    // Point-virgule : le séparateur qu'attend Excel en français.
    return lignes.map((l) => l.map(cellule).join(';')).join('\n') + '\n';
}

function cellule(valeur: string) {
    return /[;"\n]/.test(valeur) ? `"${valeur.replace(/"/g, '""')}"` : valeur;
}

// --- lecture et validation ---------------------------------------------------------------------

function chargerPlan() {
    const produits: produitImportType[] = JSON.parse(fs.readFileSync(FICHIER_PRODUITS, 'utf8'));
    const lignes: ligneprixType[] = parse(fs.readFileSync(FICHIER_PRIX, 'utf8'), {
        delimiter: ';',
        columns: (entete: string[]) =>
            entete.map((c) => ({ prix_etsy_de_base: 'prixEtsyDeBase' })[c] ?? c),
        skip_empty_lines: true,
        bom: true,
    });

    const erreurs: string[] = [];
    const plan = produits.map((produit) => {
        const lignesProduit = lignes.filter((l) => l.cle === produit.cle);
        if (lignesProduit.length === 0) {
            erreurs.push(`${produit.titre} : aucune ligne dans prix-variantes.csv`);
        }
        const variantes: varianteImportType[] = [];
        for (const ligne of lignesProduit) {
            const montant = lirePrix(ligne.prix);
            if (montant === null) {
                erreurs.push(
                    `${produit.titre}${ligne.variante ? ` (${ligne.variante})` : ''} : prix manquant ou invalide « ${ligne.prix} »`,
                );
                continue;
            }
            variantes.push({ libelle: ligne.variante.trim() || null, montant });
        }
        if (produit.images.length === 0) {
            erreurs.push(`${produit.titre} : aucune photo`);
        }
        return { produit, variantes };
    });
    const clesInconnues = [...new Set(lignes.map((l) => l.cle))].filter(
        (cle) => !produits.some((p) => p.cle === cle),
    );
    for (const cle of clesInconnues) {
        erreurs.push(`prix-variantes.csv : clé inconnue « ${cle} »`);
    }
    return { plan, erreurs };
}

// « 4 », « 4,50 », « 4.5 », « 4,50 € » → centimes ; null si vide ou invalide.
function lirePrix(valeur: string | undefined): number | null {
    const nettoye = (valeur ?? '').replace(/€/g, '').replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(nettoye)) {
        return null;
    }
    const centimes = Math.round(Number(nettoye) * 100);
    return centimes > 0 ? centimes : null;
}

// --- Stripe -------------------------------------------------------------------------------------

function connecterStripe(production: boolean) {
    const cle = process.env.STRIPE_IMPORT_KEY;
    if (!cle) {
        throw new Error(
            'STRIPE_IMPORT_KEY manquante (clé Stripe avec écriture sur Products et Prices).',
        );
    }
    const estTest = /^(sk|rk)_test_/.test(cle);
    if (!estTest && !production) {
        throw new Error('Clé Stripe de production : ajoutez --production pour confirmer.');
    }
    return { stripe: new Stripe(cle), mode: estTest ? 'test' : 'PRODUCTION' };
}

async function produitsExistants(stripe: Stripe) {
    const tous = await stripe.products.list({ limit: 100 }).autoPagingToArray({ limit: 1000 });
    const parCle = new Map<string, Stripe.Product>();
    for (const produit of tous) {
        const cle = produit.metadata[METADATA_CLE];
        if (cle) {
            parCle.set(cle, produit);
        }
    }
    return parCle;
}

// Stripe n'accepte que 8 images par produit.
function imagesProduit(produit: produitImportType) {
    return produit.images.slice(0, IMAGES_MAX);
}

function metadataProduit(produit: produitImportType) {
    return {
        [METADATA_CLE]: produit.cle,
        categorie: produit.categorie,
        // Chaîne vide : efface la métadonnée si la consigne a été retirée.
        personnalisation: produit.personnalisation ?? '',
    };
}

async function creerProduit(
    stripe: Stripe,
    produit: produitImportType,
    images: string[],
    variantes: varianteImportType[],
) {
    const cree = await stripe.products.create({
        name: produit.titre,
        description: produit.description,
        images,
        metadata: metadataProduit(produit),
    });
    for (const variante of variantes) {
        await stripe.prices.create({
            product: cree.id,
            currency: 'eur',
            unit_amount: variante.montant,
            nickname: variante.libelle ?? undefined,
        });
    }
    return cree;
}

// Écrase titre, description, photos et métadonnées ; un prix modifié est recréé (les montants
// Stripe sont immuables) et les prix de variantes disparues sont archivés.
async function mettreAJourProduit(
    stripe: Stripe,
    existant: Stripe.Product,
    produit: produitImportType,
    images: string[],
    variantes: varianteImportType[],
) {
    await stripe.products.update(existant.id, {
        name: produit.titre,
        description: produit.description,
        images,
        metadata: metadataProduit(produit),
    });
    const prix = await stripe.prices.list({ product: existant.id, active: true, limit: 100 });
    const gardes = new Set<string>();
    for (const variante of variantes) {
        const identique = prix.data.find(
            (p) =>
                (p.nickname || null) === variante.libelle &&
                p.unit_amount === variante.montant &&
                p.currency === 'eur',
        );
        if (identique) {
            gardes.add(identique.id);
            continue;
        }
        await stripe.prices.create({
            product: existant.id,
            currency: 'eur',
            unit_amount: variante.montant,
            nickname: variante.libelle ?? undefined,
        });
    }
    for (const p of prix.data.filter((p) => !gardes.has(p.id))) {
        await stripe.prices.update(p.id, { active: false });
    }
}

// --- simuler / importer ------------------------------------------------------------------------

async function executer(options: { ecrire: boolean; production: boolean; mettreAJour: boolean }) {
    const { plan, erreurs } = chargerPlan();
    const stripeConnecte =
        options.ecrire || process.env.STRIPE_IMPORT_KEY
            ? connecterStripe(options.production)
            : null;
    const existants = stripeConnecte
        ? await produitsExistants(stripeConnecte.stripe)
        : new Map<string, Stripe.Product>();

    console.log(
        stripeConnecte
            ? `Stripe : mode ${stripeConnecte.mode}\n`
            : 'Stripe : non connecté (aucune clé), simulation seule.\n',
    );
    for (const { produit, variantes } of plan) {
        const existant = existants.get(produit.cle);
        const action = !existant
            ? 'CRÉER'
            : options.mettreAJour
              ? 'METTRE À JOUR'
              : 'IGNORER (déjà importé)';
        console.log(`${action.padEnd(24)} [${produit.categorie}] ${produit.titre}`);
        console.log(
            `${''.padEnd(24)} ${Math.min(produit.images.length, IMAGES_MAX)} photo(s)${produit.personnalisation ? ' · champ Précisions' : ''}`,
        );
        for (const v of variantes) {
            console.log(
                `${''.padEnd(26)}${(v.libelle ?? 'prix unique').padEnd(36)} ${euros(v.montant)} €`,
            );
        }
    }

    if (erreurs.length > 0) {
        console.log(`\n✗ ${erreurs.length} problème(s) à corriger avant l'import :`);
        erreurs.forEach((e) => console.log(`  - ${e}`));
        if (options.ecrire) {
            process.exitCode = 1;
            return;
        }
    }
    if (!options.ecrire) {
        console.log('\nSimulation terminée : rien n’a été écrit.');
        return;
    }

    const { stripe } = stripeConnecte!;
    let crees = 0;
    let majs = 0;
    for (const { produit, variantes } of plan) {
        const existant = existants.get(produit.cle);
        if (existant && !options.mettreAJour) {
            continue;
        }
        const images = imagesProduit(produit);
        if (existant) {
            await mettreAJourProduit(stripe, existant, produit, images, variantes);
            majs++;
        } else {
            await creerProduit(stripe, produit, images, variantes);
            crees++;
        }
        console.log(`✓ ${produit.titre}`);
    }
    console.log(`\nTerminé : ${crees} produit(s) créé(s), ${majs} mis à jour.`);
}

// --- utilitaires -------------------------------------------------------------------------------

function euros(centimes: number) {
    return (centimes / 100).toFixed(2).replace('.', ',');
}

function relatif(fichier: string) {
    return path.relative(process.cwd(), fichier);
}

async function main() {
    const [commande, ...drapeaux] = process.argv.slice(2);
    const options = {
        production: drapeaux.includes('--production'),
        mettreAJour: drapeaux.includes('--mettre-a-jour'),
    };
    switch (commande) {
        case 'preparer':
            return preparer(drapeaux.includes('--forcer'));
        case 'simuler':
            return executer({ ...options, ecrire: false });
        case 'importer':
            return executer({ ...options, ecrire: true });
        default:
            console.log(
                'Usage : node scripts/import-etsy/import-etsy.ts <preparer|simuler|importer> [--forcer] [--mettre-a-jour] [--production]',
            );
            process.exitCode = 1;
    }
}

main().catch((error) => {
    console.error(`✗ ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
});
