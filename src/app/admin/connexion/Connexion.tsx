'use client';

import { useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api, jeton } from '@/lib/api/api';
import styles from '../admin.module.css';

// Connexion par code à 6 chiffres envoyé par e-mail (même parcours que form-esaj et cpes).
function Connexion() {
    const redirect = useSearchParams().get('redirect');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [etape, setEtape] = useState<'email' | 'code'>('email');
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);

    async function soumettre(event: FormEvent) {
        event.preventDefault();
        setEnCours(true);
        setErreur(null);
        try {
            if (etape === 'email') {
                await api.demanderCode(email.trim());
                setEtape('code');
            } else {
                const { token } = await api.verifierCode(email.trim(), code.trim());
                jeton.ecrire(token);
                window.location.assign(cheminRetour(redirect));
            }
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
        } finally {
            setEnCours(false);
        }
    }

    return (
        <form onSubmit={soumettre} className={styles.connexion}>
            <h1>Espace Alice</h1>
            <p>Suivi des commandes de la boutique.</p>

            {etape === 'email' ? (
                <label className={styles.champ}>
                    <span>Adresse e-mail</span>
                    <input
                        className="champ"
                        type="email"
                        autoComplete="email"
                        autoFocus
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </label>
            ) : (
                <>
                    <p className={styles.aide}>
                        Si cette adresse a accès à l’espace, un code à 6 chiffres vient d’être
                        envoyé à <strong>{email.trim()}</strong>. Il est valable 10 minutes.
                    </p>
                    <label className={styles.champ}>
                        <span>Code</span>
                        <input
                            className={`champ ${styles.code}`}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            autoFocus
                            required
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        />
                    </label>
                </>
            )}

            {erreur && (
                <p className={styles.erreur} role="alert">
                    {erreur}
                </p>
            )}

            <button
                type="submit"
                className="bouton"
                disabled={enCours || (etape === 'code' && code.length !== 6)}
            >
                {enCours ? 'Un instant…' : etape === 'email' ? 'Recevoir un code' : 'Se connecter'}
            </button>
            {etape === 'code' && (
                <button
                    type="button"
                    className={styles.lienBouton}
                    onClick={() => {
                        setEtape('email');
                        setCode('');
                        setErreur(null);
                    }}
                >
                    Changer d’adresse ou renvoyer un code
                </button>
            )}
        </form>
    );
}

// N'accepte qu'un chemin interne de l'espace admin (pas de redirection vers un autre site).
function cheminRetour(redirect: string | null) {
    const chemin = redirect ? decodeURIComponent(redirect) : '';
    return chemin.startsWith('/admin/') && !chemin.startsWith('//') ? chemin : '/admin/commandes';
}

export { Connexion };
