'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Feuille } from '@/components/Decor';
import { api } from '@/lib/api/api';
import { SITE } from '@/lib/site';

type etatType = 'chargement' | 'ok' | 'inconnu';

function Bienvenue() {
    const sessionId = useSearchParams().get('session_id');
    const [etat, setEtat] = useState<etatType>('chargement');
    const [email, setEmail] = useState<string | null>(null);

    useEffect(() => {
        if (!sessionId) {
            setEtat('inconnu');
            return;
        }
        api.lirePaiement(sessionId)
            .then((session) => {
                setEmail(session.customerEmail);
                setEtat(session.status === 'complete' ? 'ok' : 'inconnu');
            })
            .catch(() => setEtat('inconnu'));
    }, [sessionId]);

    if (etat === 'chargement') {
        return <p>Un instant, je vérifie votre inscription…</p>;
    }
    if (etat === 'inconnu') {
        return (
            <>
                <h1>Hmm, je ne retrouve pas cette inscription</h1>
                <p>
                    Si vous avez été débité·e, pas d’inquiétude : un reçu vous a été envoyé par
                    e-mail. Sinon, <Link href="/mail-club">le club vous attend</Link>.
                </p>
            </>
        );
    }
    return (
        <>
            <div style={{ width: '5rem', margin: '0 auto 1rem' }}>
                <Feuille forme="erable" couleur="terracotta" rotation={-15} />
            </div>
            <h1>Bienvenue dans le {SITE.mailClub.nom} ! ✉️</h1>
            <p>
                Votre abonnement est bien enregistré.{' '}
                {email && (
                    <>
                        Le reçu est parti vers <strong>{email}</strong>.
                    </>
                )}
            </p>
            <p>
                Les enveloppes partent vers le {SITE.mailClub.jourEnvoi} de chaque mois : la vôtre
                sera du prochain envoi, et un e-mail vous préviendra de son départ.
            </p>
            <Link href="/boutique" className="bouton bouton-secondaire">
                En attendant, flâner dans la boutique
            </Link>
        </>
    );
}

export { Bienvenue };
