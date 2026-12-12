'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './admin.module.css';

const PAGES = [
    { href: '/admin/commandes', label: 'Commandes' },
    { href: '/admin/mail-club', label: 'Mail Club' },
];

// Onglets de l'espace Alice (masqués sur la page de connexion).
function NavAdmin() {
    const chemin = usePathname();
    if (chemin.startsWith('/admin/connexion')) {
        return null;
    }
    return (
        <nav className={styles.navAdmin} aria-label="Espace Alice">
            {PAGES.map((page) => (
                <Link
                    key={page.href}
                    href={page.href}
                    aria-current={chemin.startsWith(page.href) ? 'page' : undefined}
                >
                    {page.label}
                </Link>
            ))}
        </nav>
    );
}

export { NavAdmin };
