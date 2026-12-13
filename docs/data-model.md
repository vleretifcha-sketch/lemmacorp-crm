# Modèle de données

## Aujourd'hui (version Claude)

Base documentaire partagée, trois collections.

### `deals/{id}` — opportunité

| Champ | Type | Exemple | Notes |
|---|---|---|---|
| `id` | string | `"m3k9x2a7f"` | Généré côté client (`uid()`) |
| `name` | string | `"Orthodontie du Parc"` | Nom de l'entreprise — clé de regroupement de la vue Entreprises |
| `contact` | string | `"Dr Sarah Petit"` | Contact principal |
| `email`, `phone` | string | | |
| `stage` | enum | `"demo"` | `lead`, `contact`, `demo`, `propal`, `won`, `lost` |
| `priority` | enum | `"urgent"` | `urgent`, `high`, `normal`, `low` |
| `value` | number | `9600` | Valeur **annuelle** en euros |
| `product` | string | `"Relais"` | Une valeur de `settings.products` |
| `owner` | string | `"Val"` | Une valeur de `settings.team` |
| `source` | string | `"Recommandation"` | Voir `SOURCES` |
| `next` | string | `"Démo en visio"` | Prochaine action |
| `date` | `AAAA-MM-JJ` | `"2026-12-16"` | Échéance de la prochaine action (date locale) |
| `tasks` | array | `[{ id, x, due, done }]` | Sous-tâches |
| `notes` | array | `[{ t, x }]` | Fil d'activité ; `t` = timestamp ms |
| `created`, `updated` | number | | Timestamps ms |
| `closed` | `AAAA-MM-JJ` | | Date de passage à Gagné |

### `costs/{id}`
`label`, `amount` (€), `month` (`AAAA-MM`), `cat`.

### `settings/main`
`products: string[]`, `team: string[]`.

**Limites :** une entreprise = un nom (pas de fiche entreprise), un seul contact, commercial identifié par son prénom, aucun contrôle d'accès réel.

## Cible (Supabase / Postgres)

Schéma complet : [`supabase/schema.sql`](../supabase/schema.sql).

```
profiles ─┐ (rôle : associe | commercial)
          ├─< deals >── companies ──< people
products ─┘     │
                ├──< tasks       (aussi liables à une entreprise, ou libres)
                └──< activities  (notes, changements de statut, appels…)
costs            (associés uniquement)
saved_views      (vues enregistrées par utilisateur)
```

| Table | Rôle |
|---|---|
| `profiles` | Un par utilisateur Supabase Auth : nom, rôle, couleur d'avatar |
| `companies` | Vraie fiche entreprise : nom, secteur, ville, site |
| `people` | Contacts, liés à une entreprise ; plusieurs par entreprise |
| `products` | Les 4 produits de l'agence (Relais…) |
| `deals` | Opportunités, liées à une entreprise, un contact, un produit, un responsable |
| `tasks` | Tâches avec responsable, échéance, état ; liées à un deal, une entreprise, ou libres |
| `activities` | Fil d'activité : `note`, `stage_change`, `call`, `email`, `meeting` ; avec auteur |
| `costs` | Coûts mensuels par catégorie |
| `saved_views` | Vue + filtres + tri enregistrés |

### Règles d'accès (RLS)

| | Associé | Commercial |
|---|---|---|
| `deals` | tout | les siens + leads non attribués ; modifie les siens |
| `companies`, `people` | tout | tout (lecture), création |
| `tasks` | tout | les siennes + celles de ses deals |
| `activities` | tout | celles de ses deals |
| `costs` | tout | **aucun accès** |
| `products`, `profiles` | lecture + écriture | lecture |
| Vue `kpi_global` (CA, marge) | oui | **aucun accès** |

C'est ce qui remplace le sélecteur « Vue » d'aujourd'hui : un commercial ne peut plus lire le CA global, même en ouvrant la console du navigateur.

## Migration

1. Créer le projet Supabase, exécuter `supabase/schema.sql`.
2. Exporter les données actuelles (collection `deals`, `costs`, `settings/main`) en JSON.
3. Pour chaque deal : créer ou retrouver l'entreprise par nom, créer la personne si `contact` est rempli, mapper `owner` vers un `profiles.id`, `product` vers `products.id`.
4. `notes[]` → `activities` (kind `note`, ou `stage_change` si le texte commence par « Statut : »).
5. `tasks[]` → `tasks` avec `deal_id`.
6. Dans `index.html`, remplacer `save`, `drop`, `saveSet` et les trois `onSnapshot` par le client Supabase (`supabase.from("deals").upsert(...)`, `.channel(...).on("postgres_changes", ...)` pour le temps réel).
