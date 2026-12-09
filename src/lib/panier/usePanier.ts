'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { lignePanierType, panier } from './panier';

const CLE = 'alices-fables:panier';
const VIDE: lignePanierType[] = [];
const abonnes = new Set<() => void>();
let cache: { brut: string | null; lignes: lignePanierType[] } = { brut: null, lignes: VIDE };

function lire(): lignePanierType[] {
    const brut = window.localStorage.getItem(CLE);
    if (brut !== cache.brut) {
        let lignes = VIDE;
        try {
            lignes = brut ? panier.lirePanier(JSON.parse(brut)) : VIDE;
        } catch {
            lignes = VIDE;
        }
        cache = { brut, lignes };
    }
    return cache.lignes;
}

function ecrire(lignes: lignePanierType[]) {
    window.localStorage.setItem(CLE, JSON.stringify(lignes));
    abonnes.forEach((notifier) => notifier());
}

function sAbonner(notifier: () => void) {
    abonnes.add(notifier);
    // Synchronise les onglets ouverts en même temps.
    const surStorage = (event: StorageEvent) => event.key === CLE && notifier();
    window.addEventListener('storage', surStorage);
    return () => {
        abonnes.delete(notifier);
        window.removeEventListener('storage', surStorage);
    };
}

function usePanier() {
    const lignes = useSyncExternalStore(sAbonner, lire, () => VIDE);
    const modifier = useCallback(
        (transformer: (l: lignePanierType[]) => lignePanierType[]) => ecrire(transformer(lire())),
        [],
    );
    return {
        lignes,
        nombreArticles: panier.compterArticles(lignes),
        sousTotal: panier.calculerSousTotal(lignes),
        ajouter: (ligne: lignePanierType) => modifier((l) => panier.ajouter(l, ligne)),
        changerQuantite: (priceId: string, quantite: number) =>
            modifier((l) => panier.changerQuantite(l, priceId, quantite)),
        retirer: (priceId: string) => modifier((l) => panier.retirer(l, priceId)),
        vider: () => modifier(() => []),
    };
}

export { usePanier };
