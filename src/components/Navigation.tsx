'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SITE } from '@/lib/site';
import styles from './Navigation.module.css';

const LIENS = [
    { href: '/boutique', label: 'Boutique' },
    { href: SITE.liens.mailClub, label: 'Mail Club', externe: true },
    { href: '/a-propos', label: 'À propos' },
    { href: '/faq', label: 'FAQ & livraison' },
    { href: '/contact', label: 'Contact' },
];

function Navigation() {
    const chemin = usePathname();
    const [ouvert, setOuvert] = useState(false);

    // Referme le menu mobile à chaque navigation.
    useEffect(() => setOuvert(false), [chemin]);

    return (
        <nav className={styles.nav} aria-label="Navigation principale">
            <button
                type="button"
                className={styles.burger}
                aria-expanded={ouvert}
                aria-controls="menu-principal"
                onClick={() => setOuvert((o) => !o)}
            >
                <span aria-hidden="true">{ouvert ? '✕' : '☰'}</span>
                <span className="visuellement-cache">Menu</span>
            </button>
            <ul id="menu-principal" className={`${styles.liste} ${ouvert ? styles.ouvert : ''}`}>
                {LIENS.map((lien) => {
                    const actif = !lien.externe && chemin.startsWith(lien.href);
                    return (
                        <li key={lien.href}>
                            <Link
                                href={lien.href}
                                className={`${styles.lien} ${actif ? styles.actif : ''}`}
                                aria-current={actif ? 'page' : undefined}
                                {...(lien.externe ? { target: '_blank', rel: 'noopener' } : {})}
                            >
                                {lien.label}
                                {lien.externe && <span aria-hidden="true"> ↗</span>}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

export { Navigation };
