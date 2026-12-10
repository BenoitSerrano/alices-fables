// Lecture de l'export CSV des annonces Etsy (Gestionnaire de boutique > Paramètres > Options >
// Télécharger les données). Fonctions pures, testées dans etsy.test.ts.
import { parse } from 'csv-parse/sync';

type categorieType = 'stickers' | 'marque-pages' | 'prints' | 'autres';

type annonceEtsyType = {
    cle: string;
    titreEtsy: string;
    description: string;
    // Prix de base de l'annonce, en centimes : le CSV ne contient pas le prix de chaque variante.
    prixBase: number;
    devise: string;
    categorie: categorieType;
    // La description demande au client de préciser son choix (« personnalisation » Etsy).
    demandePrecisions: boolean;
    images: string[];
    // Libellés des variantes ; plusieurs dimensions sont combinées (« 3 autocollants · Holographique »).
    variantes: string[];
};

const ENTITES: Record<string, string> = {
    '&#39;': "'",
    '&quot;': '"',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
};

function decoderEntites(texte: string) {
    return texte.replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g, (entite) => ENTITES[entite]);
}

function slugifier(valeur: string) {
    return valeur
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// Clé stable d'une annonce (métadonnée Stripe `import_etsy`) : le CSV ne contient pas l'id Etsy.
function cleAnnonce(titreEtsy: string) {
    return slugifier(titreEtsy).slice(0, 60).replace(/-+$/, '');
}

function deduireCategorie(titre: string): categorieType {
    const t = slugifier(titre);
    if (/marque-page|bookmark/.test(t)) {
        return 'marque-pages';
    }
    if (/sticker|autocollant/.test(t)) {
        return 'stickers';
    }
    if (/print|impression|affiche/.test(t)) {
        return 'prints';
    }
    return 'autres';
}

// « Format A5 » → « A5 » : le sélecteur de la page produit est déjà intitulé « Format ».
function nettoyerVariante(valeur: string) {
    return decoderEntites(valeur)
        .trim()
        .replace(/^Format\s+/i, '');
}

function combiner(dimensions: string[][]): string[] {
    return dimensions.reduce<string[]>(
        (acc, valeurs) =>
            acc.length === 0 ? valeurs : acc.flatMap((a) => valeurs.map((v) => `${a} · ${v}`)),
        [],
    );
}

function lireCsvEtsy(contenu: string): annonceEtsyType[] {
    const lignes: Record<string, string>[] = parse(contenu, {
        columns: true,
        skip_empty_lines: true,
        bom: true,
        relax_column_count: true,
    });
    return lignes.map((ligne) => {
        const titreEtsy = decoderEntites(ligne['TITRE'].trim());
        const description = decoderEntites(ligne['DESCRIPTION'].trim());
        const dimensions = [1, 2, 3]
            .map((n) => ligne[`VALEURS VARIATION ${n}`]?.trim())
            .filter((valeurs): valeurs is string => !!valeurs)
            .map((valeurs) => valeurs.split(',').map(nettoyerVariante).filter(Boolean));
        return {
            cle: cleAnnonce(titreEtsy),
            titreEtsy,
            description,
            prixBase: Math.round(Number(ligne['PRIX']) * 100),
            devise: ligne['CODE_DEVISE'],
            categorie: deduireCategorie(titreEtsy),
            demandePrecisions: /personnalisation/i.test(description),
            images: Array.from({ length: 10 }, (_, i) => ligne[`IMAGE ${i + 1}`]?.trim()).filter(
                (url): url is string => !!url,
            ),
            variantes: combiner(dimensions),
        };
    });
}

// Remplace les tournures propres à Etsy par celles de la boutique.
function adapterDescription(description: string) {
    return description
        .replace(
            /puis vous me précisez dans la catégorie "personnalisation" lequel exactement\s*:\)/gi,
            'puis vous me précisez lesquels dans le champ « Précisions » au moment du paiement :)',
        )
        .replace(
            /dans l'onglet de personnalisation/gi,
            'dans le champ « Précisions » au moment du paiement',
        )
        .replace(/\s*\(voir la vidéo pour les stickers holographiques\)/gi, '')
        .replace(/[ \t]+$/gm, '')
        .trim();
}

export { lireCsvEtsy, adapterDescription, cleAnnonce, deduireCategorie, slugifier };
export type { annonceEtsyType, categorieType };
