# Lemmacorp CRM

CRM interne : opportunités, entreprises, personnes, tâches, CA et coûts.
Design inspiré de [Twenty](https://github.com/twentyhq/twenty), mécaniques de vues de ClickUp : liste groupée par statut, tableau kanban, calendrier, table.

## Contenu du dépôt

```
index.html                    L'application (une page, sans build)
design-system/
  tokens.css · tokens.json    Couleurs (clair/sombre), typo, espacements, rayons, ombres
  components.css              Styles de tous les composants
  components.js               Fonctions de rendu (ES module)
  config.js                   Étapes, priorités, sources, rôles — à adapter à l'agence
  index.html                  Guide de style vivant
docs/
  design-system.md            Principes et tokens
  components.md               Fiche de chaque composant
  features.md                 Tous les mécanismes façon ClickUp : en place / à construire
  data-model.md               Modèle actuel, modèle cible, migration
  adapter-crm-agence.md       Réglages, feuille de route, structure cible
supabase/
  schema.sql                  Schéma Postgres + automatisations + droits par rôle (RLS)
```

## Lancer

```bash
npx serve .
```

- App : http://localhost:3000
- Guide de style : http://localhost:3000/design-system/

## Fonctionnalités

- Pipeline en 6 étapes, avec probabilité de closing par étape
- 4 vues : Liste groupée repliable, Tableau glisser-déposer, Calendrier, Table
- Priorités à drapeau, échéances, retards, sous-tâches, fil d'activité automatique
- Fiche latérale éditable sur place, enregistrement automatique
- Vue Tâches : en retard, aujourd'hui, à venir, terminées
- Pilotage : CA signé, pipeline pondéré, taux de closing, coûts, marge, répartitions par produit, commercial, source

Détail et état de chaque mécanisme : [`docs/features.md`](docs/features.md).

## Données

La version publiée sur Claude utilise la base partagée de Claude (`claude.use("db")`).
Ouverte ailleurs (GitHub Pages, Vercel, en local), la page passe en **mode démo** : données d'exemple, rien n'est enregistré.

Pour la version autonome : [`supabase/schema.sql`](supabase/schema.sql) et la procédure de migration dans [`docs/data-model.md`](docs/data-model.md).

⚠️ Le sélecteur « Vue Associé / Commercial » ne fait que masquer le CA à l'écran. Les vrais droits par rôle sont dans les politiques RLS du schéma Supabase.
