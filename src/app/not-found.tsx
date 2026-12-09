import Link from 'next/link';
import { Lune } from '@/components/Decor';

export default function PageIntrouvable() {
    return (
        <div className="conteneur" style={{ textAlign: 'center', paddingTop: '3rem' }}>
            <div style={{ width: '8rem', margin: '0 auto' }}>
                <Lune />
            </div>
            <h1>Cette page s’est perdue dans la brume</h1>
            <p>Peut-être un dragon l’a-t-il emportée… Revenons sur un chemin connu.</p>
            <Link href="/boutique" className="bouton">
                Retour à la boutique
            </Link>
        </div>
    );
}
