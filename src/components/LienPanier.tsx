'use client';

import Link from 'next/link';
import { usePanier } from '@/lib/panier/usePanier';
import styles from './LienPanier.module.css';

function LienPanier() {
    const { nombreArticles } = usePanier();
    const libelle =
        nombreArticles === 0
            ? 'Panier vide'
            : `Panier, ${nombreArticles} article${nombreArticles > 1 ? 's' : ''}`;
    return (
        <Link href="/panier" className={styles.panier} aria-label={libelle}>
            <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.icone}>
                <path
                    d="M6 12 h20 l-2.5 14 a2 2 0 0 1 -2 1.7 h-11 a2 2 0 0 1 -2 -1.7 Z"
                    fill="#d6a84a"
                    fillOpacity="0.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
                <path
                    d="M11 12 C 11 5, 21 5, 21 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>
            {nombreArticles > 0 && <span className={styles.pastille}>{nombreArticles}</span>}
        </Link>
    );
}

export { LienPanier };
