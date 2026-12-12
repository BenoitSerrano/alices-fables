import type { membreType } from '@/lib/api/api';

// Export des membres à servir pour l'impression des étiquettes (tableur ou outil d'étiquettes).
const NOMS_PAYS = new Intl.DisplayNames(['fr'], { type: 'region' });

const COLONNES = ['Nom', 'Adresse', 'Complément', 'Code postal', 'Ville', 'Pays', 'E-mail'];

function cellule(valeur: string | null | undefined) {
    const texte = valeur ?? '';
    return /[;"\n]/.test(texte) ? `"${texte.replace(/"/g, '""')}"` : texte;
}

// Point-virgule et BOM : le format qu'Excel ouvre correctement en français.
function construireCsvEtiquettes(membres: membreType[]) {
    const lignes = membres.map((m) => {
        const a = m.adresse;
        return [
            a?.nom ?? m.nom,
            a?.ligne1,
            a?.ligne2,
            a?.codePostal,
            a?.ville,
            a?.pays ? (NOMS_PAYS.of(a.pays) ?? a.pays) : null,
            m.email,
        ];
    });
    return '﻿' + [COLONNES, ...lignes].map((l) => l.map(cellule).join(';')).join('\n') + '\n';
}

export { construireCsvEtiquettes };
