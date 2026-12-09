import type { Metadata } from 'next';
import { Fraunces, Patrick_Hand } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { EnTete } from '@/components/EnTete';
import { PiedDePage } from '@/components/PiedDePage';
import { SITE } from '@/lib/site';
import './globals.css';

// Patrick Hand plutôt que Gaegu : Gaegu n'a pas les lettres accentuées du français.
const patrickHand = Patrick_Hand({
    weight: '400',
    subsets: ['latin', 'latin-ext'],
    variable: '--font-titre',
    display: 'swap',
});

const fraunces = Fraunces({
    subsets: ['latin'],
    variable: '--font-fraunces',
    axes: ['SOFT', 'WONK', 'opsz'],
    display: 'swap',
});

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://alices-fables.vercel.app'),
    title: { default: `${SITE.nom} · ${SITE.accroche}`, template: `%s · ${SITE.nom}` },
    description: SITE.description,
    openGraph: { siteName: SITE.nom, locale: 'fr_FR', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="fr" className={`${patrickHand.variable} ${fraunces.variable}`}>
            <body>
                <a href="#contenu" className="visuellement-cache">
                    Aller au contenu
                </a>
                <EnTete />
                <main id="contenu">{children}</main>
                <PiedDePage />
                <Analytics />
            </body>
        </html>
    );
}
