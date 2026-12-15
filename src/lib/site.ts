// Informations éditoriales du site. Les valeurs « À compléter » attendent Alice.
const SITE = {
    nom: "Alice's Fables",
    accroche: 'Contes, aquarelles & petites choses cozy',
    description:
        "Stickers, marque-pages et prints illustrés à la main par Alice : aquarelles merveilleuses et douceurs d'automne, expédiés depuis la France.",
    // Texte du bandeau en haut de chaque page.
    bandeau:
        'Commandes préparées à la main sous 1 à 5 jours ouvrés · Livraison en France et dans l’UE',
    // TODO(Alice) : adresse e-mail de contact publique.
    emailContact: 'alicesfables@gmail.com',
    liens: {
        instagram: 'https://www.instagram.com/alices_fables/',
        tiktok: 'https://www.tiktok.com/@alice_elysian',
        etsy: 'https://www.etsy.com/fr/shop/AlicesFables',
    },
    // Fables Mail Club : abonnement mensuel géré dans Stripe (prix récurrents `mail-club-fr`
    // et `mail-club-ue`, lus au build : voir src/lib/mailClub/tarifs.ts).
    mailClub: {
        nom: 'Fables Mail Club',
        // Jour approximatif du départ des enveloppes, chaque mois. TODO(Alice) : à confirmer.
        jourEnvoi: 15,
        // `court` sert dans les phrases (« 1 print, 1 marque-page et 2 à 3 stickers »).
        contenu: [
            {
                court: '1 print',
                titre: '1 print illustré',
                detail: 'une illustration originale à collectionner ou à afficher',
            },
            {
                court: '1 marque-page',
                titre: '1 marque-page',
                detail: 'pour accompagner vos prochaines lectures',
            },
            {
                court: '2 à 3 stickers',
                titre: '2 à 3 stickers',
                detail: 'pour personnaliser vos carnets, votre ordinateur ou tout ce qui vous passe par la tête',
            },
        ],
        // Lien de connexion au portail client Stripe (Paramètres > Portail client > Lien de
        // connexion), où les membres résilient et mettent à jour carte et adresse.
        portail: process.env.NEXT_PUBLIC_MAIL_CLUB_PORTAIL_URL || null,
    },
};

// « 1 print, 1 marque-page et 2 à 3 stickers »
function decrireContenuMailClub() {
    const contenu = SITE.mailClub.contenu.map((element) => element.court);
    return contenu.length > 1
        ? `${contenu.slice(0, -1).join(', ')} et ${contenu[contenu.length - 1]}`
        : contenu.join('');
}

export { SITE, decrireContenuMailClub };
