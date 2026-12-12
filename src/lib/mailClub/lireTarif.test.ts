import type Stripe from 'stripe';
import { describe, expect, it } from 'vitest';
import { lireTarif } from './lireTarif';

const prix = (surcharge: Partial<Stripe.Price>): Stripe.Price =>
    ({
        lookup_key: 'mail-club-fr',
        currency: 'eur',
        unit_amount: 700,
        recurring: { interval: 'month', interval_count: 1 },
        ...surcharge,
    }) as Stripe.Price;

describe('lireTarif', () => {
    it('lit le prix mensuel en euros de la lookup key', () => {
        expect(
            lireTarif(
                [prix({}), prix({ lookup_key: 'mail-club-ue', unit_amount: 900 })],
                'mail-club-ue',
            ),
        ).toBe(900);
    });

    it('ignore un prix absent, annuel, trimestriel ou dans une autre devise', () => {
        expect(lireTarif([], 'mail-club-fr')).toBeNull();
        expect(
            lireTarif(
                [
                    prix({
                        recurring: {
                            interval: 'year',
                            interval_count: 1,
                        } as Stripe.Price.Recurring,
                    }),
                ],
                'mail-club-fr',
            ),
        ).toBeNull();
        expect(
            lireTarif(
                [
                    prix({
                        recurring: {
                            interval: 'month',
                            interval_count: 3,
                        } as Stripe.Price.Recurring,
                    }),
                ],
                'mail-club-fr',
            ),
        ).toBeNull();
        expect(lireTarif([prix({ currency: 'usd' })], 'mail-club-fr')).toBeNull();
        expect(lireTarif([prix({ recurring: null })], 'mail-club-fr')).toBeNull();
    });
});
