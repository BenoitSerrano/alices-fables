import type Stripe from 'stripe';

// Montant mensuel (centimes) du prix portant cette lookup key ; null s'il manque ou s'il n'est
// pas un prix mensuel en euros.
function lireTarif(prices: Stripe.Price[], lookupKey: string) {
    const price = prices.find((p) => p.lookup_key === lookupKey);
    const valide =
        price &&
        price.currency === 'eur' &&
        price.recurring?.interval === 'month' &&
        price.recurring.interval_count === 1 &&
        typeof price.unit_amount === 'number';
    return valide ? (price.unit_amount as number) : null;
}

export { lireTarif };
