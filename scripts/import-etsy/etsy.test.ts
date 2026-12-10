import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { adapterDescription, deduireCategorie, lireCsvEtsy } from './etsy';

const CSV = fs.readFileSync(path.join(import.meta.dirname, 'data/etsy-listings.csv'), 'utf8');

describe('lireCsvEtsy (export réel)', () => {
    const annonces = lireCsvEtsy(CSV);

    it('lit les 15 annonces avec des clés uniques', () => {
        expect(annonces).toHaveLength(15);
        expect(new Set(annonces.map((a) => a.cle)).size).toBe(15);
    });

    it('classe chaque annonce dans une catégorie connue', () => {
        expect(annonces.filter((a) => a.categorie === 'autres')).toEqual([]);
        const compte = (c: string) => annonces.filter((a) => a.categorie === c).length;
        expect([compte('stickers'), compte('marque-pages'), compte('prints')]).toEqual([9, 3, 3]);
    });

    it('lit prix, images et variantes, en décodant les entités HTML', () => {
        const dragon = annonces.find((a) => a.titreEtsy.startsWith('Print Dragon'))!;
        expect(dragon.prixBase).toBe(400);
        expect(dragon.devise).toBe('EUR');
        expect(dragon.images).toHaveLength(3);
        expect(dragon.variantes).toEqual(['A6', 'A5', 'A4']);
        expect(annonces.some((a) => a.variantes.some((v) => v.includes('&#39;')))).toBe(false);
    });

    it('combine plusieurs dimensions de variantes', () => {
        const ac = annonces.find((a) => a.titreEtsy.includes('Habitants'))!;
        expect(ac.variantes).toHaveLength(22);
        expect(ac.variantes[0]).toBe('1 autocollant · Vinyle brillant');
        expect(ac.images).toHaveLength(10);
    });

    it('repère les annonces sans variante et celles qui demandent des précisions', () => {
        const renard = annonces.find((a) => a.titreEtsy.startsWith('Marque-page renard'))!;
        expect(renard.variantes).toEqual([]);
        expect(renard.prixBase).toBe(350);
        expect(annonces.filter((a) => a.demandePrecisions)).toHaveLength(7);
    });
});

describe('deduireCategorie', () => {
    it.each([
        ['Bundle stickers engagés', 'stickers'],
        ['Autocollants vinyle brillants', 'stickers'],
        ['Marque-page écureuil Noël', 'marque-pages'],
        ['Impression Biche Forêt à l’aquarelle', 'prints'],
        ['Tote bag', 'autres'],
    ])('%s → %s', (titre, attendu) => {
        expect(deduireCategorie(titre)).toBe(attendu);
    });
});

describe('adapterDescription', () => {
    it('remplace la consigne Etsy de personnalisation', () => {
        expect(
            adapterDescription(
                'puis vous me précisez dans la catégorie "personnalisation" lequel exactement :)',
            ),
        ).toBe(
            'puis vous me précisez lesquels dans le champ « Précisions » au moment du paiement :)',
        );
    });
});
