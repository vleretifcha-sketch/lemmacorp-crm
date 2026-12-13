# Adapter au CRM de l'agence

Guide pour passer de ce prototype au CRM interne : leads, avancement clients, CA, coûts, équipes, visibilité par rôle.

## 1. Ce qui se règle sans coder

| Quoi | Où |
|---|---|
| Les 4 produits (Relais + 3) | Réglages → Produits vendus |
| Les associés et commerciaux | Réglages → Équipe commerciale |
| Étapes, couleurs, probabilités | `design-system/config.js` → `STAGES` (et `stage_settings` en base) |
| Priorités | `config.js` → `PRIORITIES` |
| Sources de leads | `config.js` → `SOURCES` |
| Catégories de coûts | `config.js` → `COST_CATEGORIES` |
| Logo | `index.html`, bloc `.ws` (SVG en ligne) et favicon |
| Couleurs, typo | `design-system/tokens.css` |

**Étapes à valider avec les associés** : le pipeline actuel (Nouveau lead → Contacté → Démo → Proposition → Gagné/Perdu) correspond à une vente de produit SaaS. Si la vente aux cabinets dentaires passe par une démo sur place puis un essai, ajouter une étape « Essai » entre Démo et Proposition.

## 2. Feuille de route

### Phase 1 — Fondations (1 à 2 semaines)
- [ ] Projet Supabase + `supabase/schema.sql`
- [ ] Connexion (Supabase Auth, lien magique par e-mail)
- [ ] Brancher `index.html` sur Supabase (voir `docs/data-model.md` → Migration)
- [ ] Rôles réels : un commercial ne voit que ses deals et jamais le CA global
- [ ] Migrer les données existantes

### Phase 2 — Objets complets
- [ ] Fiches Entreprise et Personne (plusieurs contacts par entreprise)
- [ ] Fil d'activité avec auteur
- [ ] Motif de perte obligatoire
- [ ] Tâches libres (non liées à un deal) et vue « Mes tâches »

### Phase 3 — Vues avancées (ClickUp)
- [ ] Filtres combinés, « Regrouper par » (commercial, produit, priorité)
- [ ] Tri par en-tête de colonne, colonnes masquables
- [ ] Vues enregistrées
- [ ] Glisser un événement dans le calendrier pour changer la date
- [ ] Champs personnalisés

### Phase 4 — Pilotage et automatisations
- [ ] CA mensuel, objectifs par commercial, commissions
- [ ] Automatisations (déjà prêtes en SQL : tâches auto à Démo et Proposition)
- [ ] Relances automatiques via n8n (e-mail ou Slack quand une échéance passe)
- [ ] Import CSV des leads (prospection)

## 3. Structure cible du code

Quand l'app dépasse un fichier :

```
src/
  main.js          routing (#hash), état, abonnements temps réel
  api.js           client Supabase : deals, tasks, activities, costs
  views/
    list.js        Liste groupée
    board.js       Kanban + glisser-déposer
    calendar.js    Calendrier
    table.js       Table
    companies.js   Entreprises
    people.js      Personnes
    tasks.js       Tâches
    business.js    Pilotage
  panel/
    deal.js        Fiche opportunité
    cost.js        Fiche coût
design-system/     (inchangé : tokens, composants, config)
```

Chaque vue reçoit la liste filtrée et renvoie du HTML via les fonctions de `components.js`.

## 4. Alternative : partir de Twenty

[Twenty](https://github.com/twentyhq/twenty) est open source et s'auto-héberge (Docker Compose). Il gère déjà objets personnalisés, vues table/kanban/calendrier, droits par rôle jusqu'au champ, workflows et API.

| | Ce prototype + Supabase | Twenty auto-hébergé |
|---|---|---|
| Contrôle du design et du parcours | Total | Limité au thème |
| Effort pour les bases | Phases 1-2 à construire | Prêt |
| Mécaniques ClickUp (liste groupée, sous-tâches, priorités) | En place | Partiellement |
| Hébergement | Supabase + statique | Serveur Docker à maintenir |
| Revendable comme produit de l'agence | Oui | Licence AGPL à respecter |
