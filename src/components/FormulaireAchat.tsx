'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formaterPrix } from '@/lib/format';
import { produitType } from '@/lib/catalogue/types';
import { QUANTITE_MAX } from '@/lib/panier/panier';
import { usePanier } from '@/lib/panier/usePanier';
import styles from './FormulaireAchat.module.css';

function FormulaireAchat(props: { produit: produitType }) {
    const { produit } = props;
    const { ajouter } = usePanier();
    const [priceId, setPriceId] = useState(produit.variantes[0].priceId);
    const [quantite, setQuantite] = useState(1);
    const [ajoute, setAjoute] = useState(false);
    const variante = produit.variantes.find((v) => v.priceId === priceId) ?? produit.variantes[0];

    function soumettre(event: React.FormEvent) {
        event.preventDefault();
        ajouter({
            priceId: variante.priceId,
            slug: produit.slug,
            nom: produit.nom,
            libelleVariante: variante.libelle,
            montant: variante.montant,
            image: produit.images[0] ?? null,
            quantite,
        });
        setAjoute(true);
    }

    return (
        <form onSubmit={soumettre} className={styles.formulaire}>
            <p className={styles.prix}>{formaterPrix(variante.montant)}</p>

            {produit.variantes.length > 1 && (
                <fieldset className={styles.variantes}>
                    <legend>Format</legend>
                    {produit.variantes.map((v) => (
                        <label
                            key={v.priceId}
                            className={`${styles.variante} ${v.priceId === priceId ? styles.choisie : ''}`}
                        >
                            <input
                                type="radio"
                                name="variante"
                                value={v.priceId}
                                checked={v.priceId === priceId}
                                onChange={() => {
                                    setPriceId(v.priceId);
                                    setAjoute(false);
                                }}
                                className="visuellement-cache"
                            />
                            {v.libelle ?? 'Standard'} · {formaterPrix(v.montant)}
                        </label>
                    ))}
                </fieldset>
            )}

            {produit.personnalisation && (
                <p className={styles.personnalisation}>✍️ {produit.personnalisation}</p>
            )}

            <div className={styles.ligne}>
                <label className={styles.quantite}>
                    <span>Quantité</span>
                    <select
                        className="champ"
                        value={quantite}
                        onChange={(e) => {
                            setQuantite(Number(e.target.value));
                            setAjoute(false);
                        }}
                    >
                        {Array.from({ length: QUANTITE_MAX }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                                {n}
                            </option>
                        ))}
                    </select>
                </label>
                <button type="submit" className={`bouton ${styles.ajouter}`}>
                    Ajouter au panier
                </button>
            </div>

            <p className={styles.confirmation} role="status">
                {ajoute && (
                    <>
                        Ajouté à votre panier 🍂 <Link href="/panier">Voir le panier →</Link>
                    </>
                )}
            </p>
        </form>
    );
}

export { FormulaireAchat };
