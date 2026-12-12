import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Bienvenue } from './Bienvenue';

export const metadata: Metadata = { title: 'Bienvenue au club !', robots: { index: false } };

export default function PageBienvenue() {
    return (
        <div className="conteneur" style={{ textAlign: 'center', paddingTop: '3rem' }}>
            <Suspense>
                <Bienvenue />
            </Suspense>
        </div>
    );
}
