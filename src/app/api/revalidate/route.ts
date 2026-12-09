import { revalidateTag } from 'next/cache';
import { CATALOGUE_TAG } from '@/lib/catalogue/catalogue';
import { analyserWebhook } from '@/lib/revalidation/webhook';

// Webhook Stripe « revalidation » : quand Alice modifie un produit ou un prix dans le
// dashboard, le catalogue en cache est marqué périmé et les pages se régénèrent.
export async function POST(request: Request) {
    const resultat = analyserWebhook({
        payload: await request.text(),
        signature: request.headers.get('stripe-signature'),
        secret: process.env.STRIPE_REVALIDATE_WEBHOOK_SECRET ?? '',
    });

    if (resultat.kind === 'signature-invalide') {
        return new Response('Signature invalide', { status: 400 });
    }
    if (resultat.kind === 'catalogue') {
        revalidateTag(CATALOGUE_TAG, 'max');
    }
    return Response.json({ recu: true, revalidation: resultat.kind === 'catalogue' });
}
