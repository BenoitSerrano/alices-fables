import 'server-only';
import Stripe from 'stripe';
import { unstable_cache } from 'next/cache';
import { CATALOGUE_TAG, SOURCE } from '@/lib/catalogue/catalogue';
import { lireTarif } from './lireTarif';

type zoneType = 'fr' | 'ue';

// Prix mensuels en centimes ; null si le prix n'existe pas (encore) dans Stripe.
type tarifsType = Record<zoneType, number | null>;

const LOOKUP_KEYS: Record<zoneType, string> = { fr: 'mail-club-fr', ue: 'mail-club-ue' };

const TARIFS_DEMO: tarifsType = { fr: 700, ue: 900 };

// Prix lus dans Stripe par leurs lookup keys : Alice change un tarif sans toucher au code. Même
// cache que le catalogue, invalidé par le webhook de revalidation (événements price.*).
const chargerTarifs = unstable_cache(
    async (): Promise<tarifsType> => {
        if (SOURCE === 'demo') {
            return TARIFS_DEMO;
        }
        if (SOURCE === 'vide') {
            return { fr: null, ue: null };
        }
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
        const { data } = await stripe.prices.list({
            lookup_keys: Object.values(LOOKUP_KEYS),
            active: true,
        });
        return {
            fr: lireTarif(data, LOOKUP_KEYS.fr),
            ue: lireTarif(data, LOOKUP_KEYS.ue),
        };
    },
    ['mail-club-tarifs', SOURCE],
    { tags: [CATALOGUE_TAG], revalidate: 3600 },
);

export { chargerTarifs };
export type { zoneType, tarifsType };
