import Stripe from 'stripe';

// Seule la vérification de signature est utilisée : aucune clé API n'est nécessaire.
const stripe = new Stripe('sk_verification_signature_uniquement');

const EVENEMENTS_CATALOGUE = new Set([
    'product.created',
    'product.updated',
    'product.deleted',
    'price.created',
    'price.updated',
    'price.deleted',
]);

type resultatType =
    | { kind: 'signature-invalide' }
    | { kind: 'ignore'; type: string }
    | { kind: 'catalogue'; type: string };

// Vérifie la signature d'un événement Stripe et indique s'il touche au catalogue.
function analyserWebhook(params: {
    payload: string;
    signature: string | null;
    secret: string;
}): resultatType {
    if (!params.signature || !params.secret) {
        return { kind: 'signature-invalide' };
    }
    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(params.payload, params.signature, params.secret);
    } catch {
        return { kind: 'signature-invalide' };
    }
    return EVENEMENTS_CATALOGUE.has(event.type)
        ? { kind: 'catalogue', type: event.type }
        : { kind: 'ignore', type: event.type };
}

export { analyserWebhook, stripe as stripeVerification };
