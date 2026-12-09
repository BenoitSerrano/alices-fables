import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GrilleProduits } from '@/components/CarteProduit';
import { Galerie } from '@/components/Galerie';
import { FormulaireAchat } from '@/components/FormulaireAchat';
import { listerProduits, listerProduitsLies, trouverProduit } from '@/lib/catalogue/catalogue';
import { CATEGORIE_LABELS } from '@/lib/catalogue/types';
import styles from './page.module.css';

type propsType = { params: Promise<{ slug: string }> };

// Les produits créés après le build sont rendus à la première visite puis mis en cache.
export const dynamicParams = true;

export async function generateStaticParams() {
    return (await listerProduits()).map((produit) => ({ slug: produit.slug }));
}

export async function generateMetadata(props: propsType): Promise<Metadata> {
    const produit = await trouverProduit((await props.params).slug);
    if (!produit) {
        return {};
    }
    return {
        title: produit.nom,
        description: produit.description ?? undefined,
        openGraph: { images: produit.images.slice(0, 1) },
    };
}

export default async function PageProduit(props: propsType) {
    const produit = await trouverProduit((await props.params).slug);
    if (!produit) {
        notFound();
    }
    const lies = await listerProduitsLies(produit);

    return (
        <div className="conteneur">
            <nav aria-label="Fil d’Ariane" className={styles.ariane}>
                <Link href="/boutique">Boutique</Link>
                <span aria-hidden="true"> · </span>
                <Link href={`/boutique/${produit.categorie}`}>
                    {CATEGORIE_LABELS[produit.categorie]}
                </Link>
            </nav>

            <article className={styles.produit}>
                <Galerie images={produit.images} nom={produit.nom} />
                <div className={styles.infos}>
                    <h1 className={styles.nom}>{produit.nom}</h1>
                    {produit.details && <p className={styles.details}>{produit.details}</p>}
                    <FormulaireAchat produit={produit} />
                    {produit.description && (
                        <div className={styles.description}>
                            {produit.description.split(/\n{2,}/).map((paragraphe, i) => (
                                <p key={i}>{paragraphe}</p>
                            ))}
                        </div>
                    )}
                    <ul className={styles.rassurance}>
                        <li>🍂 Préparé à la main sous 1 à 5 jours ouvrés</li>
                        <li>✉️ Envoi suivi en France et dans l’Union européenne</li>
                        <li>
                            🎨 Illustration originale d’Alice, pour un usage personnel uniquement
                        </li>
                    </ul>
                </div>
            </article>

            {lies.length > 0 && (
                <section className={styles.lies} aria-labelledby="titre-lies">
                    <h2 id="titre-lies">Dans la même famille</h2>
                    <GrilleProduits produits={lies} />
                </section>
            )}
        </div>
    );
}
