'use client';

// Client du module alices-fables de multi-usage-api (paiement, commandes, connexion admin).
const BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || 'https://multi-usage-api.onrender.com/api/alices-fables';

const CLE_JETON = 'alices-fables:jeton-admin';
const CHEMIN_CONNEXION = '/admin/connexion';

class ApiError extends Error {
    constructor(
        message: string,
        public statusCode: number,
    ) {
        super(message);
    }
}

const jeton = {
    lire: () => window.localStorage.getItem(CLE_JETON),
    ecrire: (valeur: string) => window.localStorage.setItem(CLE_JETON, valeur),
    effacer: () => window.localStorage.removeItem(CLE_JETON),
};

async function appeler<resultT>(
    chemin: string,
    options: { method?: 'GET' | 'POST'; body?: object; query?: Record<string, string> } = {},
): Promise<resultT> {
    let url = `${BASE_URL}${chemin}`;
    if (options.query && Object.keys(options.query).length > 0) {
        url += `?${new URLSearchParams(options.query).toString()}`;
    }
    const token = jeton.lire();
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    if (options.body) {
        headers['Content-Type'] = 'application/json';
    }

    let response: Response;
    try {
        response = await fetch(url, {
            method: options.method ?? 'GET',
            headers,
            body: options.body ? JSON.stringify(options.body) : undefined,
        });
    } catch {
        throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion.', 0);
    }

    if (response.status === 401 && token) {
        // Session expirée ou accès retiré : retour à la connexion admin.
        jeton.effacer();
        if (window.location.pathname.startsWith('/admin')) {
            const redirect = encodeURIComponent(window.location.pathname);
            window.location.assign(`${CHEMIN_CONNEXION}?redirect=${redirect}`);
        }
    }
    if (!response.ok) {
        const message = (await response.text().catch(() => '')) || 'Une erreur est survenue.';
        throw new ApiError(message, response.status);
    }
    return response.json();
}

type commandeType = {
    id: string;
    numero: string;
    createdAt: string;
    customerEmail: string | null;
    customerName: string | null;
    adresse: {
        nom: string | null;
        ligne1: string | null;
        ligne2: string | null;
        codePostal: string | null;
        ville: string | null;
        pays: string | null;
    } | null;
    articles: Array<{ nom: string; variante: string | null; quantite: number; montant: number }>;
    fraisDePort: number;
    total: number;
    paymentStatus: string;
    // Champ « Précisions » saisi au paiement (choix des stickers…).
    precisions: string | null;
    expedition: {
        expedieeLe: string;
        numeroSuivi: string | null;
        transporteur: string | null;
    } | null;
};

type adresseType = NonNullable<commandeType['adresse']>;

type membreType = {
    subscriptionId: string;
    nom: string | null;
    email: string | null;
    zone: 'fr' | 'ue' | null;
    // Statut Stripe de l'abonnement (active, past_due…).
    statut: string;
    adresse: adresseType | null;
    membreDepuis: string;
    periodeEnCours: { debut: string; fin: string };
    dernierEnvoi: string | null;
    aServir: boolean;
    resiliationPrevue: boolean;
};

const api = {
    creerPaiement: (items: Array<{ priceId: string; quantity: number }>) =>
        appeler<{ url: string }>('/checkout', { method: 'POST', body: { items } }),
    lirePaiement: (sessionId: string) =>
        appeler<{ status: string; paymentStatus: string; customerEmail: string | null }>(
            `/checkout/${encodeURIComponent(sessionId)}`,
        ),
    demanderCode: (email: string) =>
        appeler<{ ok: boolean }>('/auth/code', { method: 'POST', body: { email } }),
    verifierCode: (email: string, code: string) =>
        appeler<{ token: string }>('/auth/verify', { method: 'POST', body: { email, code } }),
    moi: () => appeler<{ email: string }>('/me'),
    listerCommandes: (cursor?: string) =>
        appeler<{ commandes: commandeType[]; nextCursor: string | null }>('/admin/commandes', {
            query: cursor ? { cursor } : {},
        }),
    sAbonner: (zone: 'fr' | 'ue') =>
        appeler<{ url: string }>('/mail-club/abonnement', { method: 'POST', body: { zone } }),
    listerMembres: () => appeler<{ membres: membreType[] }>('/admin/mail-club'),
    enregistrerEnvoi: (subscriptionIds: string[]) =>
        appeler<{ servis: number; ignores: Array<{ subscriptionId: string; raison: string }> }>(
            '/admin/mail-club/envoi',
            { method: 'POST', body: { subscriptionIds } },
        ),
    marquerExpediee: (sessionId: string, params: { numeroSuivi?: string; transporteur?: string }) =>
        appeler<commandeType>(`/admin/commandes/${encodeURIComponent(sessionId)}/expedition`, {
            method: 'POST',
            body: params,
        }),
};

export { api, jeton, ApiError, CHEMIN_CONNEXION };
export type { commandeType, membreType };
