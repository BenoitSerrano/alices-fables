import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Merci } from './Merci';

export const metadata: Metadata = { title: 'Merci !', robots: { index: false } };

export default function PageMerci() {
    return (
        <div className="conteneur" style={{ textAlign: 'center', paddingTop: '3rem' }}>
            <Suspense>
                <Merci />
            </Suspense>
        </div>
    );
}
