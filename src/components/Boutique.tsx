import Link from 'next/link';
import { GrilleProduits } from './CarteProduit';
import { Lavis } from './Decor';
import { listerProduits } from '@/lib/catalogue/catalogue';
import { CATEGORIES, CATEGORIE_LABELS, categorieType } from '@/lib/catalogue/types';
import styles from './Boutique.module.css';

const EMOJIS: Record<categorieType, string> = {
    stickers: '🍄',
    'marque-pages': '📖',
    prints: '🖼️',
    autres: '✨',
};

// Page de la boutique, toutes catégories ou une seule. Les filtres sont de vrais liens
// (/boutique/stickers…) : pages statiques, partageables et bien référencées.
async function Boutique(props: { categorie?: categorieType }) {
    const [tous, produits] = await Promise.all([listerProduits(), listerProduits(props.categorie)]);
    // N'affiche que les catégories qui ont des produits (« Autres » est souvent vide).
    const categoriesPresentes = CATEGORIES.filter((c) => tous.some((p) => p.categorie === c));

    return (
        <div className={`conteneur ${styles.boutique}`}>
            <header className={styles.entete}>
                <Lavis couleur="citrouille" className={styles.lavis} graine={5} />
                <h1>{props.categorie ? CATEGORIE_LABELS[props.categorie] : 'La boutique'}</h1>
                <p>Chaque création est imprimée, découpée et emballée à la main par Alice.</p>
            </header>

            <nav aria-label="Catégories" className={styles.filtres}>
                <Link
                    href="/boutique"
                    className={`${styles.filtre} ${!props.categorie ? styles.actif : ''}`}
                    aria-current={!props.categorie ? 'page' : undefined}
                >
                    Tout
                </Link>
                {categoriesPresentes.map((categorie) => (
                    <Link
                        key={categorie}
                        href={`/boutique/${categorie}`}
                        className={`${styles.filtre} ${props.categorie === categorie ? styles.actif : ''}`}
                        aria-current={props.categorie === categorie ? 'page' : undefined}
                    >
                        <span aria-hidden="true">{EMOJIS[categorie]}</span>{' '}
                        {CATEGORIE_LABELS[categorie]}
                    </Link>
                ))}
            </nav>

            {produits.length > 0 ? (
                <GrilleProduits produits={produits} prioritaires={4} />
            ) : (
                <p className={styles.vide}>
                    Rien par ici pour le moment… Alice est sûrement en train de peindre. 🎨
                </p>
            )}
        </div>
    );
}

export { Boutique };
