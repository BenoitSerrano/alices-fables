import type { Metadata } from 'next';
import { Panier } from './Panier';

export const metadata: Metadata = { title: 'Mon panier', robots: { index: false } };

export default function PagePanier() {
    return (
        <div className="conteneur">
            <h1 style={{ paddingTop: '2rem' }}>Mon panier</h1>
            <Panier />
        </div>
    );
}
