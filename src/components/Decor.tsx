// Décors aquarelle dessinés en SVG. Ce sont des placeholders : à remplacer par les éléments
// aquarellés scannés par Alice (feuilles, lavis, lune, dragon) dès qu'ils sont disponibles.
import { useId } from 'react';

const COULEURS = {
    citrouille: '#d9792b',
    brique: '#a63f2e',
    ocre: '#d6a84a',
    sauge: '#8a9a6b',
    lavande: '#8c7ba8',
} as const;

type couleurType = keyof typeof COULEURS;

// Tache de lavis : bords irréguliers et dégradé doux, comme une goutte d'aquarelle étalée.
function Lavis(props: { couleur: couleurType; className?: string; graine?: number }) {
    const id = useId().replace(/:/g, '');
    const couleur = COULEURS[props.couleur];
    return (
        <svg className={props.className} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <defs>
                <filter id={`f${id}`} x="-20%" y="-20%" width="140%" height="140%">
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.018"
                        numOctaves="3"
                        seed={props.graine ?? 3}
                    />
                    <feDisplacementMap in="SourceGraphic" scale="38" />
                    <feGaussianBlur stdDeviation="1.2" />
                </filter>
                <radialGradient id={`g${id}`} cx="45%" cy="42%" r="60%">
                    <stop offset="0%" stopColor={couleur} stopOpacity="0.25" />
                    <stop offset="70%" stopColor={couleur} stopOpacity="0.42" />
                    <stop offset="100%" stopColor={couleur} stopOpacity="0.6" />
                </radialGradient>
            </defs>
            <ellipse
                cx="100"
                cy="100"
                rx="78"
                ry="70"
                fill={`url(#g${id})`}
                filter={`url(#f${id})`}
            />
        </svg>
    );
}

const FEUILLES = {
    // Feuille d'érable stylisée.
    erable: 'M50 4 L58 26 L78 18 L70 40 L94 44 L72 58 L80 78 L56 70 L52 96 L48 96 L44 70 L20 78 L28 58 L6 44 L30 40 L22 18 L42 26 Z',
    // Feuille ovale simple, nervure centrale.
    simple: 'M50 4 C 80 24, 84 64, 50 96 C 16 64, 20 24, 50 4 Z',
    // Feuille de chêne lobée.
    chene: 'M50 4 C 62 10 56 20 66 24 C 78 28 66 38 74 44 C 84 50 70 58 72 66 C 74 78 58 76 52 96 L48 96 C 42 76 26 78 28 66 C 30 58 16 50 26 44 C 34 38 22 28 34 24 C 44 20 38 10 50 4 Z',
} as const;

function Feuille(props: {
    forme?: keyof typeof FEUILLES;
    couleur?: couleurType;
    className?: string;
    rotation?: number;
}) {
    const couleur = COULEURS[props.couleur ?? 'citrouille'];
    return (
        <svg
            className={props.className}
            viewBox="0 0 100 100"
            aria-hidden="true"
            focusable="false"
            style={{ transform: `rotate(${props.rotation ?? 0}deg)` }}
        >
            <path
                d={FEUILLES[props.forme ?? 'simple']}
                fill={couleur}
                fillOpacity="0.75"
                stroke="#4a3426"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <path
                d="M50 92 L50 14"
                stroke="#4a3426"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

// Petite lune ocre délavée, clin d'œil à l'aquarelle au dragon.
function Lune(props: { className?: string }) {
    return (
        <svg className={props.className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <defs>
                <radialGradient id="lune-halo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f3dca0" stopOpacity="0.9" />
                    <stop offset="80%" stopColor="#d6a84a" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#d6a84a" stopOpacity="0" />
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="url(#lune-halo)" />
            <circle cx="40" cy="42" r="5" fill="#d6a84a" fillOpacity="0.25" />
            <circle cx="60" cy="58" r="7" fill="#d6a84a" fillOpacity="0.2" />
        </svg>
    );
}

// Séparateur ondulé façon trait de pinceau.
function Vague(props: { className?: string; couleur?: couleurType }) {
    return (
        <svg
            className={props.className}
            viewBox="0 0 240 16"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
        >
            <path
                d="M2 8 C 22 0, 38 16, 60 8 S 98 0, 120 8 S 158 16, 180 8 S 218 0, 238 8"
                fill="none"
                stroke={COULEURS[props.couleur ?? 'ocre']}
                strokeWidth="3"
                strokeLinecap="round"
            />
        </svg>
    );
}

export { Lavis, Feuille, Lune, Vague };
