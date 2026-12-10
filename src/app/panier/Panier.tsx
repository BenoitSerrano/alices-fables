'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api/api';
import { formaterPrix } from '@/lib/format';
import { QUANTITE_MAX } from '@/lib/panier/panier';
import { usePanier } from '@/lib/panier/usePanier';
import styles from './Panier.module.css';

function Panier() {
    const { lignes, sousTotal, changerQuantite, retirer } = usePanier();
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);

    async function payer() {
        setEnCours(true);
        setErreur(null);
        try {
            const { url } = await api.creerPaiement(
                lignes.map((l) => ({ priceId: l.priceId, quantity: l.quantite })),
            );
            window.location.assign(url);
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
            setEnCours(false);
        }
    }

    if (lignes.length === 0) {
        return (
            <div className={styles.vide}>
                <p className={styles.videEmoji} aria-hidden="true">
                    🧺
                </p>
                <p>Votre panier est aussi vide qu’un chaudron un lundi matin.</p>
                <Link href="/boutique" className="bouton">
                    Découvrir la boutique
                </Link>
            </div>
        );
    }

    return (
        <div className={styles.panier}>
            <ul className={styles.lignes}>
                {lignes.map((ligne) => (
                    <li key={ligne.priceId} className={styles.ligne}>
                        <div className={styles.photo}>
                            {ligne.image && (
                                <Image
                                    src={ligne.image}
                                    alt=""
                                    fill
                                    sizes="96px"
                                    className={styles.image}
                                />
                            )}
                        </div>
                        <div className={styles.infos}>
                            <Link href={`/produits/${ligne.slug}`} className={styles.nom}>
                                {ligne.nom}
                            </Link>
                            {ligne.libelleVariante && (
                                <span className={styles.variante}>{ligne.libelleVariante}</span>
                            )}
                            <span>{formaterPrix(ligne.montant)}</span>
                        </div>
                        <label className={styles.quantite}>
                            <span className="visuellement-cache">Quantité de {ligne.nom}</span>
                            <select
                                className="champ"
                                value={ligne.quantite}
                                onChange={(e) =>
                                    changerQuantite(ligne.priceId, Number(e.target.value))
                                }
                            >
                                {Array.from({ length: QUANTITE_MAX }, (_, i) => i + 1).map((n) => (
                                    <option key={n} value={n}>
                                        {n}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <span className={styles.total}>
                            {formaterPrix(ligne.montant * ligne.quantite)}
                        </span>
                        <button
                            type="button"
                            className={styles.retirer}
                            onClick={() => retirer(ligne.priceId)}
                            aria-label={`Retirer ${ligne.nom} du panier`}
                        >
                            ✕
                        </button>
                    </li>
                ))}
            </ul>

            <aside className={styles.recap}>
                <p className={styles.sousTotal}>
                    <span>Sous-total</span>
                    <strong>{formaterPrix(sousTotal)}</strong>
                </p>
                <p className={styles.note}>
                    Frais de port calculés à l’étape suivante selon le pays de livraison (France et
                    Union européenne). TVA non applicable, art. 293 B du CGI.
                </p>
                <p className={styles.note}>
                    Un lot à composer ? Vous indiquerez vos stickers dans le champ « Précisions » de
                    la page de paiement.
                </p>
                <button type="button" className="bouton" onClick={payer} disabled={enCours}>
                    {enCours ? 'Un instant…' : 'Passer au paiement'}
                </button>
                {erreur && (
                    <p className={styles.erreur} role="alert">
                        {erreur}
                    </p>
                )}
                <p className={styles.note}>
                    Paiement sécurisé par Stripe : carte bancaire, Apple Pay, Google Pay.
                </p>
            </aside>
        </div>
    );
}

export { Panier };
