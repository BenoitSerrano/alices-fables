'use client';

import { useState } from 'react';
import { api } from '@/lib/api/api';

function BoutonAbonnement(props: { zone: 'fr' | 'ue' }) {
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);

    async function sAbonner() {
        setEnCours(true);
        setErreur(null);
        try {
            const { url } = await api.sAbonner(props.zone);
            window.location.assign(url);
        } catch (error) {
            setErreur(error instanceof Error ? error.message : 'Une erreur est survenue.');
            setEnCours(false);
        }
    }

    return (
        <>
            <button type="button" className="bouton" onClick={sAbonner} disabled={enCours}>
                {enCours ? 'Un instant…' : 'Je m’abonne'}
            </button>
            {erreur && (
                <p role="alert" style={{ color: 'var(--brique)', fontWeight: 600, margin: 0 }}>
                    {erreur}
                </p>
            )}
        </>
    );
}

export { BoutonAbonnement };
