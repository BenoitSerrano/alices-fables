'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, CHEMIN_CONNEXION, commandeType, jeton } from '@/lib/api/api';
import { formaterPrix } from '@/lib/format';
import styles from '../admin.module.css';

const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
// L'API renvoie le code ISO du pays (« FR ») : affiché en toutes lettres.
const NOMS_PAYS = new Intl.DisplayNames(['fr'], { type: 'region' });
const TRANSPORTEURS = ['La Poste', 'Colissimo', 'Mondial Relay', 'Autre'];

function Commandes() {
    const [email, setEmail] = useState<string | null>(null);
    const [commandes, setCommandes] = useState<commandeType[]>([]);
    const [curseur, setCurseur] = useState<string | null>(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState<string | null>(null);
    const [filtre, setFiltre] = useState<'a-expedier' | 'toutes'>('a-expedier');

    const charger = useCallback(async (apres?: string) => {
        setChargement(true);
        setErreur(null);
        try {
            const page = await api.listerCommandes(apres);
            setCommandes((precedentes) =>
                apres ? [...precedentes, ...page.commandes] : page.commandes,
            );
            setCurseur(page.nextCursor);
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
        } finally {
            setChargement(false);
        }
    }, []);

    useEffect(() => {
        if (!jeton.lire()) {
            window.location.assign(
                `${CHEMIN_CONNEXION}?redirect=${encodeURIComponent('/admin/commandes')}`,
            );
            return;
        }
        api.moi()
            .then((moi) => {
                setEmail(moi.email);
                return charger();
            })
            .catch((error) => {
                setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
                setChargement(false);
            });
    }, [charger]);

    function remplacer(commande: commandeType) {
        setCommandes((liste) => liste.map((c) => (c.id === commande.id ? commande : c)));
    }

    const affichees = filtre === 'a-expedier' ? commandes.filter((c) => !c.expedition) : commandes;

    return (
        <div>
            <header className={styles.entete}>
                <div>
                    <h1>Commandes</h1>
                    {email && <p className={styles.aide}>Connectée en tant que {email}</p>}
                </div>
                <button
                    type="button"
                    className="bouton bouton-secondaire"
                    onClick={() => {
                        jeton.effacer();
                        window.location.assign(CHEMIN_CONNEXION);
                    }}
                >
                    Se déconnecter
                </button>
            </header>

            <div className={styles.onglets} role="group" aria-label="Filtre">
                <button
                    type="button"
                    aria-pressed={filtre === 'a-expedier'}
                    onClick={() => setFiltre('a-expedier')}
                >
                    À expédier
                </button>
                <button
                    type="button"
                    aria-pressed={filtre === 'toutes'}
                    onClick={() => setFiltre('toutes')}
                >
                    Toutes
                </button>
            </div>

            {erreur && (
                <p className={styles.erreur} role="alert">
                    {erreur}
                </p>
            )}

            {!chargement && affichees.length === 0 && !erreur && (
                <p className={styles.aide}>
                    {filtre === 'a-expedier'
                        ? 'Rien à expédier pour le moment ☕'
                        : 'Aucune commande pour le moment.'}
                </p>
            )}

            <ul className={styles.commandes}>
                {affichees.map((commande) => (
                    <li key={commande.id}>
                        <CarteCommande commande={commande} surMiseAJour={remplacer} />
                    </li>
                ))}
            </ul>

            {chargement && <p className={styles.aide}>Chargement…</p>}
            {curseur && !chargement && (
                <button
                    type="button"
                    className="bouton bouton-secondaire"
                    onClick={() => charger(curseur)}
                >
                    Commandes plus anciennes
                </button>
            )}
        </div>
    );
}

function CarteCommande(props: { commande: commandeType; surMiseAJour: (c: commandeType) => void }) {
    const { commande } = props;
    const [numeroSuivi, setNumeroSuivi] = useState('');
    const [transporteur, setTransporteur] = useState(TRANSPORTEURS[0]);
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);

    async function expedier(event: React.FormEvent) {
        event.preventDefault();
        setEnCours(true);
        setErreur(null);
        try {
            props.surMiseAJour(
                await api.marquerExpediee(commande.id, {
                    numeroSuivi: numeroSuivi.trim() || undefined,
                    transporteur,
                }),
            );
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
        } finally {
            setEnCours(false);
        }
    }

    const adresse = commande.adresse;
    return (
        <article className={`${styles.commande} ${commande.expedition ? styles.expediee : ''}`}>
            <header className={styles.commandeEntete}>
                <h2>Commande n° {commande.numero}</h2>
                <span>{FORMAT_DATE.format(new Date(commande.createdAt))}</span>
            </header>
            <div className={styles.commandeCorps}>
                <ul className={styles.articles}>
                    {commande.articles.map((article, i) => (
                        <li key={i}>
                            <strong>{article.quantite} ×</strong> {article.nom}
                            {article.variante && ` (${article.variante})`}
                            <span>{formaterPrix(article.montant)}</span>
                        </li>
                    ))}
                    <li>
                        Frais de port <span>{formaterPrix(commande.fraisDePort)}</span>
                    </li>
                    <li className={styles.totalCommande}>
                        Total <span>{formaterPrix(commande.total)}</span>
                    </li>
                </ul>
                {commande.precisions && (
                    <p className={styles.precisions}>
                        <strong>Précisions du client :</strong> {commande.precisions}
                    </p>
                )}
                <address className={styles.adresse}>
                    {adresse ? (
                        <>
                            <strong>{adresse.nom ?? commande.customerName}</strong>
                            <br />
                            {adresse.ligne1}
                            {adresse.ligne2 && (
                                <>
                                    <br />
                                    {adresse.ligne2}
                                </>
                            )}
                            <br />
                            {adresse.codePostal} {adresse.ville}
                            <br />
                            {adresse.pays && (NOMS_PAYS.of(adresse.pays) ?? adresse.pays)}
                        </>
                    ) : (
                        'Adresse non renseignée'
                    )}
                    {commande.customerEmail && (
                        <>
                            <br />
                            <a href={`mailto:${commande.customerEmail}`}>
                                {commande.customerEmail}
                            </a>
                        </>
                    )}
                </address>
            </div>

            {commande.expedition ? (
                <p className={styles.statut}>
                    ✅ Expédiée le {FORMAT_DATE.format(new Date(commande.expedition.expedieeLe))}
                    {commande.expedition.transporteur && ` via ${commande.expedition.transporteur}`}
                    {commande.expedition.numeroSuivi &&
                        ` · suivi ${commande.expedition.numeroSuivi}`}
                </p>
            ) : commande.paymentStatus !== 'paid' ? (
                <p className={styles.statut}>
                    ⏳ Paiement en cours de validation : ne pas expédier.
                </p>
            ) : (
                <form onSubmit={expedier} className={styles.expedition}>
                    <label className={styles.champ}>
                        <span>Transporteur</span>
                        <select
                            className="champ"
                            value={transporteur}
                            onChange={(e) => setTransporteur(e.target.value)}
                        >
                            {TRANSPORTEURS.map((t) => (
                                <option key={t}>{t}</option>
                            ))}
                        </select>
                    </label>
                    <label className={styles.champ}>
                        <span>N° de suivi (facultatif)</span>
                        <input
                            className="champ"
                            value={numeroSuivi}
                            maxLength={100}
                            onChange={(e) => setNumeroSuivi(e.target.value)}
                        />
                    </label>
                    <button type="submit" className="bouton" disabled={enCours}>
                        {enCours ? 'Envoi…' : 'Marquer expédiée'}
                    </button>
                    <p className={styles.aide}>Le client reçoit un e-mail avec le suivi.</p>
                    {erreur && (
                        <p className={styles.erreur} role="alert">
                            {erreur}
                        </p>
                    )}
                </form>
            )}
        </article>
    );
}

export { Commandes };
