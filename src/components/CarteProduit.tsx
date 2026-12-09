import Image from 'next/image';
import Link from 'next/link';
import { formaterPrix } from '@/lib/format';
import { CATEGORIE_LABELS, produitType } from '@/lib/catalogue/types';
import styles from './CarteProduit.module.css';

// Légère rotation différente pour chaque carte : effet « photos posées sur la table ».
const ROTATIONS = [-1.2, 0.8, -0.5, 1.1, -0.9, 0.5];

function CarteProduit(props: { produit: produitType; index: number; prioritaire?: boolean }) {
    const { produit } = props;
    const prixMin = produit.variantes[0].montant;
    const plusieursPrix = produit.variantes.length > 1;
    return (
        <Link
            href={`/produits/${produit.slug}`}
            className={styles.carte}
            style={
                {
                    '--rotation': `${ROTATIONS[props.index % ROTATIONS.length]}deg`,
                } as React.CSSProperties
            }
        >
            <div className={styles.photo}>
                {produit.images[0] ? (
                    <Image
                        src={produit.images[0]}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1000px) 33vw, 280px"
                        className={styles.image}
                        priority={props.prioritaire}
                    />
                ) : (
                    <span className={styles.sansPhoto} aria-hidden="true">
                        🍂
                    </span>
                )}
            </div>
            <div className={styles.texte}>
                <span className={styles.categorie}>{CATEGORIE_LABELS[produit.categorie]}</span>
                <h3 className={styles.nom}>{produit.nom}</h3>
                <span className={styles.prix}>
                    {plusieursPrix && 'dès '}
                    {formaterPrix(prixMin)}
                </span>
            </div>
        </Link>
    );
}

function GrilleProduits(props: { produits: produitType[]; prioritaires?: number }) {
    return (
        <ul className={styles.grille}>
            {props.produits.map((produit, index) => (
                <li key={produit.id}>
                    <CarteProduit
                        produit={produit}
                        index={index}
                        prioritaire={index < (props.prioritaires ?? 0)}
                    />
                </li>
            ))}
        </ul>
    );
}

export { CarteProduit, GrilleProduits };
