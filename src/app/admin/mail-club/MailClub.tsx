'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, CHEMIN_CONNEXION, jeton, membreType } from '@/lib/api/api';
import { construireCsvEtiquettes } from '@/lib/mailClub/csv';
import styles from '../admin.module.css';

const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });
const NOMS_PAYS = new Intl.DisplayNames(['fr'], { type: 'region' });

const STATUTS: Record<string, string> = {
    active: 'Actif',
    past_due: 'Paiement en retard',
    unpaid: 'Impayé',
    incomplete: 'Paiement incomplet',
    trialing: 'Essai',
};

function MailClub() {
    const [membres, setMembres] = useState<membreType[]>([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState<string | null>(null);
    const [enCours, setEnCours] = useState(false);
    const [resultat, setResultat] = useState<string | null>(null);

    const charger = useCallback(async () => {
        setChargement(true);
        setErreur(null);
        try {
            setMembres((await api.listerMembres()).membres);
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
        } finally {
            setChargement(false);
        }
    }, []);

    useEffect(() => {
        if (!jeton.lire()) {
            window.location.assign(
                `${CHEMIN_CONNEXION}?redirect=${encodeURIComponent('/admin/mail-club')}`,
            );
            return;
        }
        charger();
    }, [charger]);

    const aServir = membres.filter((m) => m.aServir);
    const actifs = membres.filter((m) => m.statut === 'active');

    function telechargerCsv() {
        const blob = new Blob([construireCsvEtiquettes(aServir)], {
            type: 'text/csv;charset=utf-8',
        });
        const lien = document.createElement('a');
        lien.href = URL.createObjectURL(blob);
        lien.download = `mail-club-${new Date().toISOString().slice(0, 10)}.csv`;
        lien.click();
        URL.revokeObjectURL(lien.href);
    }

    async function enregistrerEnvoi() {
        const confirme = window.confirm(
            `Confirmer l’envoi du mois pour ${aServir.length} membre(s) ? Chacun recevra l’e-mail « Votre enveloppe est en route ».`,
        );
        if (!confirme) {
            return;
        }
        setEnCours(true);
        setErreur(null);
        setResultat(null);
        try {
            const reponse = await api.enregistrerEnvoi(aServir.map((m) => m.subscriptionId));
            setResultat(
                `${reponse.servis} enveloppe(s) enregistrée(s) comme envoyée(s).` +
                    (reponse.ignores.length > 0
                        ? ` ${reponse.ignores.length} ignorée(s) : ${reponse.ignores.map((i) => i.raison).join(' ; ')}`
                        : ''),
            );
            await charger();
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
        } finally {
            setEnCours(false);
        }
    }

    return (
        <div>
            <h1>Mail Club</h1>
            <p className={styles.aide}>
                {actifs.length} membre(s) actif(s) · <strong>{aServir.length} à servir</strong> pour
                cet envoi. Un membre est à servir quand son mois en cours est payé et que son
                enveloppe de ce mois n’est pas encore partie.
            </p>

            <div className={styles.actions} style={{ marginTop: '1rem' }}>
                <button
                    type="button"
                    className="bouton bouton-secondaire"
                    onClick={telechargerCsv}
                    disabled={aServir.length === 0}
                >
                    Télécharger les adresses (CSV)
                </button>
                <button
                    type="button"
                    className="bouton"
                    onClick={enregistrerEnvoi}
                    disabled={aServir.length === 0 || enCours}
                >
                    {enCours ? 'Enregistrement…' : 'Envoi du mois fait'}
                </button>
            </div>

            {resultat && (
                <p className={styles.succes} role="status">
                    ✅ {resultat}
                </p>
            )}
            {erreur && (
                <p className={styles.erreur} role="alert">
                    {erreur}
                </p>
            )}
            {chargement && <p className={styles.aide}>Chargement…</p>}
            {!chargement && membres.length === 0 && !erreur && (
                <p className={styles.aide}>Pas encore de membre. Le premier arrive bientôt ✉️</p>
            )}

            {membres.length > 0 && (
                <table className={styles.tableau}>
                    <thead>
                        <tr>
                            <th>Membre</th>
                            <th>Adresse</th>
                            <th>Statut</th>
                            <th>Mois en cours</th>
                            <th>Dernière enveloppe</th>
                        </tr>
                    </thead>
                    <tbody>
                        {membres.map((m) => (
                            <tr key={m.subscriptionId}>
                                <td>
                                    <strong>{m.nom ?? '—'}</strong>
                                    <br />
                                    {m.email && <a href={`mailto:${m.email}`}>{m.email}</a>}
                                    <br />
                                    <span className={styles.aide}>
                                        membre depuis le{' '}
                                        {FORMAT_DATE.format(new Date(m.membreDepuis))}
                                    </span>
                                </td>
                                <td>
                                    {m.adresse ? (
                                        <>
                                            {m.adresse.ligne1}
                                            {m.adresse.ligne2 && (
                                                <>
                                                    <br />
                                                    {m.adresse.ligne2}
                                                </>
                                            )}
                                            <br />
                                            {m.adresse.codePostal} {m.adresse.ville}
                                            <br />
                                            {m.adresse.pays &&
                                                (NOMS_PAYS.of(m.adresse.pays) ?? m.adresse.pays)}
                                        </>
                                    ) : (
                                        'Adresse manquante'
                                    )}
                                </td>
                                <td>
                                    {m.aServir ? (
                                        <span className={`${styles.badge} ${styles.badgeServir}`}>
                                            À servir
                                        </span>
                                    ) : (
                                        <span
                                            className={`${styles.badge} ${m.statut === 'active' ? '' : styles.badgeAlerte}`}
                                        >
                                            {m.statut === 'active'
                                                ? 'Servi ce mois'
                                                : (STATUTS[m.statut] ?? m.statut)}
                                        </span>
                                    )}
                                    {m.resiliationPrevue && (
                                        <>
                                            <br />
                                            <span className={styles.aide}>
                                                Résiliation le{' '}
                                                {FORMAT_DATE.format(new Date(m.periodeEnCours.fin))}
                                            </span>
                                        </>
                                    )}
                                </td>
                                <td>
                                    du {FORMAT_DATE.format(new Date(m.periodeEnCours.debut))}
                                    <br />
                                    au {FORMAT_DATE.format(new Date(m.periodeEnCours.fin))}
                                </td>
                                <td>
                                    {m.dernierEnvoi
                                        ? FORMAT_DATE.format(new Date(m.dernierEnvoi))
                                        : 'jamais'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export { MailClub };
