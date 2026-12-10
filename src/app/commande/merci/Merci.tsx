'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Feuille } from '@/components/Decor';
import { api } from '@/lib/api/api';
import { usePanier } from '@/lib/panier/usePanier';

type etatType = 'chargement' | 'payee' | 'en-attente' | 'inconnue';

function Merci() {
    const sessionId = useSearchParams().get('session_id');
    const { vider } = usePanier();
    const [etat, setEtat] = useState<etatType>('chargement');
    const [email, setEmail] = useState<string | null>(null);

    useEffect(() => {
        if (!sessionId) {
            setEtat('inconnue');
            return;
        }
        api.lirePaiement(sessionId)
            .then((paiement) => {
                setEmail(paiement.customerEmail);
                if (paiement.status === 'complete') {
                    vider();
                    setEtat(paiement.paymentStatus === 'paid' ? 'payee' : 'en-attente');
                } else {
                    setEtat('inconnue');
                }
            })
            .catch(() => setEtat('inconnue'));
        // vider est stable dans les faits ; on ne relance pas l'appel à chaque rendu.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionId]);

    if (etat === 'chargement') {
        return <p>Un instant, je vérifie votre commande…</p>;
    }
    if (etat === 'inconnue') {
        return (
            <>
                <h1>Hmm, je ne retrouve pas cette commande</h1>
                <p>
                    Si vous avez été débité·e, pas d’inquiétude : vous allez recevoir un reçu par
                    e-mail. Sinon, <Link href="/panier">votre panier vous attend</Link>.
                </p>
            </>
        );
    }
    return (
        <>
            <div style={{ width: '5rem', margin: '0 auto 1rem' }}>
                <Feuille forme="erable" couleur="terracotta" rotation={-15} />
            </div>
            <h1>Merci infiniment ! 🍂</h1>
            <p>
                {etat === 'payee'
                    ? 'Votre commande est bien enregistrée.'
                    : 'Votre commande est enregistrée, le paiement est en cours de validation.'}{' '}
                {email && (
                    <>
                        Un reçu vient de partir vers <strong>{email}</strong>.
                    </>
                )}
            </p>
            <p>
                Alice prépare votre colis à la main sous 1 à 5 jours ouvrés, et vous recevrez un
                e-mail avec le numéro de suivi dès son envoi.
            </p>
            <Link href="/boutique" className="bouton bouton-secondaire">
                Retourner flâner dans la boutique
            </Link>
        </>
    );
}

export { Merci };
