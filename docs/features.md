# Fonctionnalités et mécanismes (façon ClickUp)

Ce document décrit **chaque mécanisme** du CRM : comment il marche, où il est dans le code, et ce qui reste à construire pour le CRM d'agence.
Légende : ✅ en place dans `index.html` · 🟡 partiel · ⬜ à construire.

---

## 1. Objets

| Objet | État | Description |
|---|---|---|
| Opportunité | ✅ | L'objet central (`deals`). Une entreprise + un contact + un produit + une valeur + un statut. |
| Entreprise | 🟡 | Dérivée des opportunités, regroupées par nom (`companies()`). Pas encore de fiche propre. |
| Personne | 🟡 | Dérivée du champ `contact` de chaque opportunité. Un seul contact par opportunité. |
| Tâche | ✅ | Sous-tâches stockées dans l'opportunité (`deal.tasks[]`) + la « prochaine action ». |
| Note / activité | ✅ | Fil d'activité dans l'opportunité (`deal.notes[]`). |
| Coût | ✅ | Collection `costs`, pour la marge. |
| Réglages | ✅ | Document `settings/main` : produits et équipe. |

Cible : Entreprises et Personnes en vrais objets liés (voir `docs/data-model.md`).

## 2. Statuts et workflow

Six statuts, dans l'ordre (`STAGES` dans `config.js`) :

`Nouveau lead → Contacté → Démo → Proposition → Gagné | Perdu`

- Chaque statut a une **couleur**, un **libellé** et une **probabilité de closing** (10 %, 20 %, 40 %, 60 %, 100 %, 0 %).
- **Gagné** et **Perdu** sont des statuts *fermés* : ils sortent des compteurs « ouverts », des relances et du pipeline pondéré.
- **Changer de statut** : menu de la fiche, ou glisser la carte dans le Tableau.
- **Journalisation automatique** : chaque changement ajoute « Statut : A → B » au fil d'activité, horodaté.
- **Passage à Gagné** : la date de signature (`closed`) est enregistrée.

⬜ À construire : statuts personnalisables depuis Réglages ; motif de perte obligatoire quand on passe à Perdu.

## 3. Vues (ClickUp)

Les vues sont des onglets au-dessus des Opportunités. Chaque vue a son URL : `#opps-liste`, `#opps-tableau`, `#opps-calendrier`, `#opps-table`.

### 3.1 Liste ✅
- Un **groupe par statut**, avec pastille de couleur, nombre d'éléments et total en euros.
- **Groupes repliables** ; l'état est mémorisé par navigateur.
- Colonnes : Nom (+ contact + avancement des sous-tâches « ☑ 1/3 »), Commercial, Échéance, Priorité, Produit, Valeur.
- **« + Ajouter une opportunité »** sous chaque groupe : crée directement dans ce statut.
- Tri dans un groupe : dernière modification d'abord.

### 3.2 Tableau (kanban) ✅
- Une colonne par statut avec nombre et total.
- **Glisser-déposer** entre colonnes = changement de statut (journalisé).
- Carte : logo, nom, valeur, commercial, priorité, prochaine action + échéance.
- « + Nouveau » en bas de chaque colonne.

### 3.3 Calendrier ✅
- Mois complet, lundi en premier, navigation mois précédent / aujourd'hui / suivant.
- Affiche les **prochaines actions** (à leur date d'échéance) et les **sous-tâches** datées.
- Chaque événement prend la couleur du statut de son opportunité ; les tâches faites sont barrées.
- Clic = ouvre la fiche.

⬜ À construire : glisser un événement pour changer sa date ; vue semaine.

### 3.4 Table ✅
- Tous les champs sur une ligne : nom, statut, contact, e-mail, téléphone, produit, valeur, commercial, priorité, source, date de création.
- Tri : création la plus récente d'abord.

⬜ À construire : tri par clic sur l'en-tête ; colonnes masquables ; édition directe dans la cellule.

### 3.5 Vues enregistrées ⬜
Combinaison vue + filtres + tri sauvegardée sous un nom (« Mes deals chauds », « Dentaire à relancer »).

## 4. Recherche, filtres, regroupement

| Mécanisme | État | Détail |
|---|---|---|
| Recherche | ✅ | Plein texte sur entreprise, contact, e-mail, prochaine action. Instantanée. |
| Filtre produit | ✅ | Un produit ou tous. |
| Filtre commercial | ✅ | Une personne ou toute l'équipe. Le filtre devient le commercial par défaut des nouvelles opportunités. |
| Filtres combinés (ET/OU) | ⬜ | Statut, priorité, source, plage de dates, valeur min/max. |
| Regrouper par… | ⬜ | Aujourd'hui fixé sur le statut. Cible : commercial, produit, priorité, source. |
| « Moi » | ⬜ | Bascule qui ne montre que mes opportunités et tâches (nécessite l'identité de l'utilisateur). |

Les filtres s'appliquent à toutes les vues et à Entreprises, Personnes, Tâches.

## 5. Priorités ✅

Quatre niveaux à drapeau : **Urgente** (rouge), **Haute** (orange), **Normale** (bleu, par défaut), **Basse** (gris). Visibles dans Liste, Tableau, Table ; modifiables dans la fiche.

## 6. Responsables (assignees) ✅

Chaque opportunité a **un commercial**. Avatar rond, couleur fixe selon sa place dans la liste de l'équipe (Réglages).

⬜ À construire : plusieurs responsables ; responsable par sous-tâche.

## 7. Échéances et retards ✅

- **Prochaine action** + **échéance** sur chaque opportunité.
- **Retard** : échéance passée et statut non fermé → date en rouge partout.
- Compteur de la nav « Tâches » = nombre de tâches dues aujourd'hui ou en retard.

## 8. Tâches et sous-tâches ✅

- Dans la fiche : liste de sous-tâches avec case, texte éditable, date, suppression. Ajout : taper puis Entrée.
- Avancement affiché dans la Liste (« ☑ 1/3 »).
- **Vue Tâches** : toutes les tâches de toutes les opportunités, regroupées en **En retard / Aujourd'hui / À venir / Sans date / Terminées** (repliées par défaut).
- Cocher dans la vue Tâches enregistre directement.
- La « prochaine action » d'une opportunité apparaît aussi comme tâche ; la cocher l'efface et écrit « Action faite : … » dans l'activité.

⬜ À construire : tâches indépendantes (non liées à un deal) ; récurrence ; rappels.

## 9. Fiche (record page) ✅

Panneau latéral façon Twenty :
- **En-tête** : logo de l'entreprise + nom éditable.
- **Champs** éditables sur place : statut, priorité, valeur annuelle, produit, commercial, contact, e-mail, téléphone, source, prochaine action, échéance.
- **Enregistrement automatique** à la sortie de chaque champ (événement `change`), sans bouton.
- Une nouvelle opportunité n'est **créée qu'une fois le nom saisi** : ouvrir puis fermer une fiche vide ne crée rien.
- **Suppression** en deux clics (« Supprimer » → « Confirmer ? »).
- Fermeture : croix, clic sur le voile, ou Échap.

## 10. Fil d'activité ✅

Notes libres + événements automatiques (création, changement de statut, action faite), horodatés, du plus récent au plus ancien.

⬜ À construire : auteur de chaque note ; e-mails et appels synchronisés.

## 11. Champs personnalisés 🟡

Champs actuels : voir `docs/data-model.md`. Produits et équipe sont éditables dans Réglages.

⬜ À construire : ajouter des champs depuis Réglages (texte, nombre, date, liste, case) comme les *Custom Fields* de ClickUp.

## 12. Pilotage (Business) ✅

| Indicateur | Calcul |
|---|---|
| CA signé (annuel) | Somme des valeurs des opportunités **Gagné** |
| Pipeline pondéré | Σ (valeur × probabilité du statut) sur les opportunités ouvertes |
| Taux de closing | Gagné ÷ (Gagné + Perdu) |
| Coûts | Somme de la collection `costs`, dont mois en cours |
| Marge | CA signé − coûts |
| Répartitions | CA signé par produit, par commercial, par source ; valeur du pipeline par statut |

⬜ À construire : CA par mois (courbe), objectif mensuel, prévision.

## 13. Coûts ✅

Libellé, montant, mois, catégorie (Tech, Commercial, Marketing, Salaires, Autre). Même panneau latéral, même enregistrement automatique.

## 14. Rôles et visibilité 🟡

| | Associé | Commercial |
|---|---|---|
| Opportunités, Entreprises, Personnes, Tâches | ✅ | ✅ |
| CA signé dans Entreprises | ✅ | masqué |
| Business, Coûts, Réglages | ✅ | masqué |

⚠️ Aujourd'hui c'est un **sélecteur d'affichage**, pas un contrôle d'accès : les données restent lisibles. La vraie sécurité passe par la base (politiques RLS dans `supabase/schema.sql`).

## 15. Automatisations ⬜

Équivalent des *Automations* ClickUp, à construire côté base (triggers Supabase ou n8n) :

| Quand… | Alors… |
|---|---|
| Statut passe à **Démo** | Créer la tâche « Préparer la démo » à J-1 |
| Statut passe à **Proposition** | Créer « Relancer la proposition » à J+3 |
| Statut passe à **Gagné** | Notifier les associés, créer l'onboarding client |
| Échéance dépassée de 2 jours | Passer la priorité à Haute |
| Aucune activité depuis 14 jours | Tag « À réveiller » |

## 16. Données et synchronisation

- Version Claude : base partagée (`claude.use("db")`), mise à jour en temps réel (`onSnapshot`) pour toute l'équipe.
- Hors Claude : **mode démo** (données d'exemple, rien n'est enregistré).
- Préférences par navigateur (`localStorage`) : rôle affiché, groupes repliés.
- URL par vue (`#opps-liste`, `#taches`…) : on peut envoyer le lien d'une vue.
