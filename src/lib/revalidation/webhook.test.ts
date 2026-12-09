import { describe, expect, it } from 'vitest';
import { analyserWebhook, stripeVerification } from './webhook';

const SECRET = 'whsec_test_secret';

function signer(type: string) {
    const payload = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: {} } });
    const signature = stripeVerification.webhooks.generateTestHeaderString({
        payload,
        secret: SECRET,
    });
    return { payload, signature };
}

describe('analyserWebhook', () => {
    it('demande une revalidation pour un événement produit ou prix signé', () => {
        expect(analyserWebhook({ ...signer('product.updated'), secret: SECRET })).toEqual({
            kind: 'catalogue',
            type: 'product.updated',
        });
        expect(analyserWebhook({ ...signer('price.created'), secret: SECRET }).kind).toBe(
            'catalogue',
        );
    });

    it('ignore les autres événements', () => {
        expect(
            analyserWebhook({ ...signer('checkout.session.completed'), secret: SECRET }).kind,
        ).toBe('ignore');
    });

    it('refuse une signature invalide, absente ou un secret non configuré', () => {
        const { payload } = signer('product.updated');
        expect(analyserWebhook({ payload, signature: 't=1,v1=faux', secret: SECRET }).kind).toBe(
            'signature-invalide',
        );
        expect(analyserWebhook({ payload, signature: null, secret: SECRET }).kind).toBe(
            'signature-invalide',
        );
        expect(analyserWebhook({ ...signer('product.updated'), secret: '' }).kind).toBe(
            'signature-invalide',
        );
    });
});
