# Lemmacorp CRM

CRM interne : opportunités, entreprises, personnes, tâches, CA et coûts.
Interface inspirée de [Twenty](https://github.com/twentyhq/twenty), avec des vues façon ClickUp : liste groupée par statut, tableau kanban, calendrier et table.

## Fonctionnalités

- Pipeline en 6 étapes : nouveau lead, contacté, démo, proposition, gagné, perdu
- Priorités, échéances, sous-tâches et fil d'activité par opportunité
- Vue Tâches : en retard, aujourd'hui, à venir, terminées
- Pilotage : CA signé, pipeline pondéré, taux de closing, coûts, marge
- Vue « Commercial » qui masque le CA à l'écran (ce n'est pas un contrôle d'accès)

## Lancer en local

Une seule page, sans build :

```bash
npx serve .
```

## Données

La version publiée sur Claude utilise la base partagée de Claude (`claude.use("db")`).
Ouverte ailleurs (GitHub Pages, Vercel, en local), la page passe en **mode démo** :
elle affiche des données d'exemple et n'enregistre rien.

Pour un vrai déploiement autonome, il faut remplacer les fonctions `save`, `drop`,
`saveSet` et les abonnements `onSnapshot` en bas du script par une base comme Supabase.
