import { describe, expect, it } from 'vitest';
import type { membreType } from '@/lib/api/api';
import { construireCsvEtiquettes } from './csv';

const membre = (surcharge: Partial<membreType> = {}): membreType => ({
    subscriptionId: 'sub_1',
    nom: 'Léa Martin',
    email: 'lea@exemple.fr',
    zone: 'fr',
    statut: 'active',
    adresse: {
        nom: 'Léa Martin',
        ligne1: '12 rue des Feuilles',
        ligne2: null,
        codePostal: '69001',
        ville: 'Lyon',
        pays: 'FR',
    },
    membreDepuis: '2026-11-02T10:00:00.000Z',
    periodeEnCours: { debut: '2026-12-02T10:00:00.000Z', fin: '2027-01-02T10:00:00.000Z' },
    dernierEnvoi: null,
    aServir: true,
    resiliationPrevue: false,
    ...surcharge,
});

describe('construireCsvEtiquettes', () => {
    it('produit un CSV pour Excel (BOM, point-virgule) avec le nom du pays en toutes lettres', () => {
        const csv = construireCsvEtiquettes([membre()]);
        expect(csv.startsWith('﻿')).toBe(true);
        expect(csv.slice(1).split('\n')).toEqual([
            'Nom;Adresse;Complément;Code postal;Ville;Pays;E-mail',
            'Léa Martin;12 rue des Feuilles;;69001;Lyon;France;lea@exemple.fr',
            '',
        ]);
    });

    it('échappe les champs contenant un point-virgule ou des guillemets', () => {
        const csv = construireCsvEtiquettes([
            membre({
                adresse: {
                    nom: 'Jean "Jeannot" Dupont',
                    ligne1: 'Bât. B; 3e étage',
                    ligne2: null,
                    codePostal: '1000',
                    ville: 'Bruxelles',
                    pays: 'BE',
                },
            }),
        ]);
        expect(csv).toContain(
            '"Jean ""Jeannot"" Dupont";"Bât. B; 3e étage";;1000;Bruxelles;Belgique;',
        );
    });

    it('se replie sur le nom du membre sans adresse', () => {
        const csv = construireCsvEtiquettes([membre({ adresse: null })]);
        expect(csv).toContain('Léa Martin;;;;;;lea@exemple.fr');
    });
});
