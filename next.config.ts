import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    images: {
        // Photos produits hébergées par Stripe (champ images des produits).
        remotePatterns: [
            { protocol: 'https', hostname: 'files.stripe.com' },
            { protocol: 'https', hostname: '*.stripe.com' },
            // Photos importées d'Etsy (provisoires, à remplacer par des photos hébergées par Stripe).
            { protocol: 'https', hostname: 'i.etsystatic.com' },
        ],
    },
};

export default nextConfig;
