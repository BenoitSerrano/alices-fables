import type { Metadata } from 'next';
import { NavAdmin } from './NavAdmin';

export const metadata: Metadata = {
    title: 'Espace Alice',
    robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="conteneur" style={{ paddingTop: '2rem' }}>
            <NavAdmin />
            {children}
        </div>
    );
}
