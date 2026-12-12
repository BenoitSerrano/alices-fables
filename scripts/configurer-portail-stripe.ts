// Configure le portail client Stripe des membres du Mail Club et affiche son lien de connexion,
// à copier dans NEXT_PUBLIC_MAIL_CLUB_PORTAIL_URL (Vercel).
//
//   STRIPE_CONFIG_KEY=sk_test_... node scripts/configurer-portail-stripe.ts
//   STRIPE_CONFIG_KEY=sk_live_... node scripts/configurer-portail-stripe.ts --production
//
// Rejouable : met à jour la configuration par défaut du portail (ou en crée une s'il n'y en a pas).
import Stripe from 'stripe';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://alices-fables.vercel.app').replace(
    /\/$/,
    '',
);

const PARAMETRES = {
    business_profile: {
        headline: 'Elysian Mail Club · votre abonnement',
        privacy_policy_url: `${SITE_URL}/confidentialite`,
        terms_of_service_url: `${SITE_URL}/cgv`,
    },
    default_return_url: `${SITE_URL}/mail-club`,
    features: {
        // Adresse de livraison des enveloppes et e-mail de contact.
        customer_update: { enabled: true, allowed_updates: ['shipping', 'email'] },
        payment_method_update: { enabled: true },
        invoice_history: { enabled: true },
        // Résiliation en fin de période payée : l'enveloppe du mois reste due (CGV, section 9).
        subscription_cancel: {
            enabled: true,
            mode: 'at_period_end',
            proration_behavior: 'none',
            cancellation_reason: {
                enabled: true,
                options: ['too_expensive', 'unused', 'customer_service', 'other'],
            },
        },
        // Une seule formule : rien à changer.
        subscription_update: { enabled: false },
    },
    // Page de connexion hébergée par Stripe : le membre saisit son e-mail et reçoit un lien.
    login_page: { enabled: true },
} satisfies Stripe.BillingPortal.ConfigurationCreateParams;

async function main() {
    const cle = process.env.STRIPE_CONFIG_KEY;
    if (!cle) {
        throw new Error(
            'STRIPE_CONFIG_KEY manquante (clé secrète, ou restreinte avec « Customer portal : écriture »).',
        );
    }
    const estTest = /^(sk|rk)_test_/.test(cle);
    if (!estTest && !process.argv.includes('--production')) {
        throw new Error('Clé de production : ajoutez --production pour confirmer.');
    }
    const stripe = new Stripe(cle);

    const { data } = await stripe.billingPortal.configurations.list({ limit: 100 });
    const parDefaut = data.find((c) => c.is_default && c.active);
    const configuration = parDefaut
        ? await stripe.billingPortal.configurations.update(parDefaut.id, PARAMETRES)
        : await stripe.billingPortal.configurations.create(PARAMETRES);

    console.log(
        `✓ Portail client ${parDefaut ? 'mis à jour' : 'créé'} (mode ${estTest ? 'test' : 'PRODUCTION'}, ${configuration.id}).`,
    );
    console.log(
        '\nLien de connexion des membres, à copier dans NEXT_PUBLIC_MAIL_CLUB_PORTAIL_URL :',
    );
    console.log(configuration.login_page.url);
}

main().catch((error) => {
    console.error(`✗ ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
});
