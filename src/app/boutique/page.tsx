import type { Metadata } from 'next';
import { Boutique } from '@/components/Boutique';

export const metadata: Metadata = {
    title: 'Boutique',
    description: 'Stickers, marque-pages et prints illustrés à l’aquarelle par Alice.',
};

export default function PageBoutique() {
    return <Boutique />;
}
