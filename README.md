# Alice's Fables — boutique en ligne

Boutique de l'illustratrice Alice (stickers, marque-pages, prints). Next.js (App Router) sur
Vercel, catalogue géré par Alice dans **Stripe**, paiement Stripe Checkout, backend dans le client
`alices-fables` de [multi-usage-api](../multi-usage-api).

## Architecture

| Rôle | Où |
| --- | --- |
| Catalogue (produits, photos, prix, variantes) | Dashboard Stripe d'Alice |
| Pages publiques (statiques, régénérées) | ce projet (Vercel) |
| Revalidation du catalogue | `src/app/api/revalidate` (webhook Stripe `product.*`, `price.*`) |
| Paiement, notification de commande, admin, connexion | `multi-usage-api/src/clients/alices-fables` (Render) |
| Pages éditoriales et légales | fichiers Markdown dans `content/` |

Pas de base de données côté boutique : Stripe fait foi. La boutique dépend du serveur Render pour
encaisser (choix assumé, module isolé et extractible).

## Gérer le catalogue (pour Alice, dans Stripe)

- **Produit visible** = produit actif avec au moins un prix actif, ponctuel, en EUR.
  Archiver le produit le retire du site (pas de gestion de stock).
- **Photos** : champ images du produit (8 max), la première sert de vignette.
- **Variantes** : plusieurs prix sur le même produit ; le *nickname* du prix sert de libellé (« A5 », « A4 »).
- **Métadonnées** :
  - `categorie` : `stickers`, `marque-pages` ou `prints` (sinon « Autres trésors ») ;
  - `details` (facultatif) : ligne de caractéristiques, ex. `Vinyle mat · 5,5 × 7,7 cm` ;
  - `slug` (facultatif) : adresse de la page, sinon tirée du nom.
- **Frais de port** : *shipping rates* actifs (forfait France, forfait UE ; 5 max).

- `personnalisation` (facultatif) : consigne affichée sur la page produit quand le client doit
  préciser son choix (ex. stickers d'un lot) ; un champ « Précisions » est alors ajouté au
  paiement, et son contenu apparaît dans l'e-mail de commande et dans `/admin/commandes`.

Les modifications apparaissent sur le site en quelques secondes (webhook), au plus tard en 1 h.

## Fables Mail Club (abonnement)

Abonnement mensuel (1 print, 1 marque-page, 2 à 3 stickers exclusifs), remplaçant Patreon.

- **Prix** : deux prix récurrents mensuels dans Stripe sur un produit « Mail Club », avec les
  *lookup keys* `mail-club-fr` (France) et `mail-club-ue` (UE). Le site les lit au build
  (`src/lib/mailClub/tarifs.ts`) ; tant qu'ils n'existent pas, `/mail-club` affiche « inscriptions
  bientôt ouvertes ». Prix récurrent : ce produit n'apparaît pas dans la boutique.
- **Pages** : `/mail-club` (présentation, abonnement France / UE), `/mail-club/bienvenue`,
  `/admin/mail-club` (membres à servir, export CSV des adresses, « Envoi du mois fait »).
- **Règle d'envoi** : une enveloppe par mois payé ; jour d'envoi indicatif dans `SITE.mailClub`.
- **Portail client Stripe** (résiliation, carte, adresse) : configuré par
  `STRIPE_CONFIG_KEY=sk_test_... node scripts/configurer-portail-stripe.ts` (rejouable,
  `--production` pour une clé live), qui affiche le lien de connexion à copier dans
  `NEXT_PUBLIC_MAIL_CLUB_PORTAIL_URL`.
- Côté API et réglages Stripe : section alices-fables du README de multi-usage-api.

## Import depuis Etsy

Voir [scripts/import-etsy/README.md](scripts/import-etsy/README.md) : 15 annonces prêtes.

> ⚠️ **Avant la mise en production** :
> - les variantes ont toutes reçu le prix Etsy de base de leur annonce (le CSV Etsy ne donne pas
>   le prix de chaque variante) : corriger dans Stripe (ex. « Les 58 autocollants » à 2,50 €, A4 au
>   prix de l'A6) ;
> - les photos pointent vers Etsy (`i.etsystatic.com`) : les remplacer depuis le dashboard Stripe.

> ⚠️ **À trancher par Alice avant la mise en production** : trois annonces sont du fan art
> (Princesse Mononoké, Animal Crossing ×2). Sur son propre site, Alice est directement exposée aux
> réclamations des ayants droit, et les conditions de Stripe interdisent la vente de produits
> enfreignant la propriété intellectuelle (risque de suspension du compte et des paiements).

## Développement

```bash
npm install
cp .env.example .env.local   # STRIPE_SECRET_KEY, ou CATALOGUE_DEMO=1 pour la maquette
npm run dev
npm test                     # Vitest : mapping catalogue, panier, webhook
npm run typecheck
```

Catalogue affiché selon la configuration :

| `STRIPE_SECRET_KEY` | `CATALOGUE_DEMO` | Développement | Build / production |
| --- | --- | --- | --- |
| renseignée | — | produits Stripe | produits Stripe |
| vide | `1` | démo (`src/lib/catalogue/demo.ts`) | démo |
| vide | vide | boutique vide | **échec du build** |

## Mise en production (à faire)

1. Compte Stripe au nom d'Alice : créer une clé **restreinte** (Products: read, Prices: read)
   → `STRIPE_SECRET_KEY` sur Vercel.
2. Webhook Stripe → `https://<domaine>/api/revalidate`, événements `product.*` et `price.*`
   → `STRIPE_REVALIDATE_WEBHOOK_SECRET`.
3. Côté API : suivre la section alices-fables du README de multi-usage-api (Supabase, Brevo,
   webhook de commande, shipping rates) et ajouter le domaine final au CORS.
4. `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL` sur Vercel ; activer Web Analytics.
5. Compléter les passages surlignés (`a-completer`) et les `TODO(Alice)` :
   `grep -rn "a-completer\|TODO(Alice)" content src`.
6. Faire relire CGV, mentions légales et page données personnelles ; choisir un médiateur de la
   consommation.
7. Remplacer les décors SVG provisoires (`src/components/Decor.tsx`) par les aquarelles scannées
   d'Alice, et les photos de `public/maquette/`.
