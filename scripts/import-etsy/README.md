# Import des annonces Etsy dans Stripe

Copie les annonces Etsy d'Alice (titre, description, photos, variantes) dans Stripe.

**Photos provisoires** : l'API Stripe n'héberge pas d'images produits, les produits pointent donc
vers les photos du CDN d'Etsy (`i.etsystatic.com`). Elles fonctionnent tant que les annonces
existent sur Etsy : Alice doit les remplacer depuis le dashboard Stripe (qui, lui, les héberge)
avant la mise en production ou la fermeture de sa boutique Etsy.

## Fichiers (`data/`)

| Fichier              | Rôle                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `etsy-listings.csv`  | export Etsy (Gestionnaire de boutique > Paramètres > Options > Télécharger les données)      |
| `produits.json`      | **à relire** : titre court, catégorie, consigne « Précisions », description adaptée, photos  |
| `prix-variantes.csv` | **à compléter** : un prix (en euros) par variante — le CSV Etsy ne donne que le prix de base |

`produits.json` et `prix-variantes.csv` sont générés par `preparer`, puis modifiés à la main : la
commande ne les écrase pas (sauf `--forcer`).

## Étapes

```bash
# 1. Générer les fichiers à relire / compléter
node scripts/import-etsy/import-etsy.ts preparer

# 2. Vérifier (sans clé : plan seul ; avec clé : indique ce qui existe déjà dans Stripe)
STRIPE_IMPORT_KEY=sk_test_... node scripts/import-etsy/import-etsy.ts simuler

# 3. Importer (refusé tant qu'un prix manque)
STRIPE_IMPORT_KEY=sk_test_... node scripts/import-etsy/import-etsy.ts importer
```

La clé se passe en ligne de commande, elle n'est enregistrée nulle part.

- `STRIPE_IMPORT_KEY` : clé du compte d'Alice avec écriture sur Products et Prices. Une clé de
  production (`sk_live_`/`rk_live_`) est refusée sans `--production`.

## Relancer

Chaque produit porte la métadonnée `import_etsy` (clé tirée du titre Etsy d'origine).

- Par défaut, un produit déjà importé est **ignoré** : les modifications faites par Alice dans
  Stripe sont préservées.
- `--mettre-a-jour` écrase titre, description, photos et métadonnées depuis les fichiers, recrée
  les prix modifiés et archive ceux des variantes disparues.

## Limites

- 8 photos maximum par produit (limite Stripe) : les photos 9 et 10 d'Etsy sont ignorées.
- Le stock Etsy (`QUANTITÉ`) n'est pas repris : la boutique ne gère pas de stock.
