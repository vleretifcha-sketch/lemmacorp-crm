# Design system

Le CRM reprend le langage visuel de [Twenty](https://github.com/twentyhq/twenty) (le CRM open source) et les mécaniques de vues de ClickUp.

| Fichier | Rôle |
|---|---|
| `design-system/tokens.css` | Variables CSS : couleurs claires et sombres, typo, espacements, rayons, ombres, mouvement |
| `design-system/tokens.json` | Les mêmes tokens en JSON (Figma Tokens, Style Dictionary, Tailwind) |
| `design-system/components.css` | Styles de tous les composants |
| `design-system/components.js` | Fonctions de rendu (ES module) |
| `design-system/config.js` | Configuration métier : étapes, priorités, sources, rôles |
| `design-system/index.html` | Guide de style vivant : chaque composant rendu, avec son appel |

> Le guide de style charge des modules ES : il faut l'ouvrir via un serveur (`npx serve .` puis `/design-system/`), pas en double-cliquant le fichier.

## Principes

1. **L'info avant la décoration.** Fond blanc, gris neutres, un seul accent bleu. La couleur est réservée au sens : statut, priorité, retard.
2. **Dense mais lisible.** Base 13px, lignes de 32px, comme Twenty. On voit 20 opportunités sans scroller sur un écran portable.
3. **Tout s'édite sur place.** Pas de mode « édition » : les champs de la fiche ressemblent à du texte et deviennent des champs au survol.
4. **Une vue = une question.** Liste : « où en est chaque deal ? » ; Tableau : « qu'est-ce qui avance ? » ; Calendrier : « qu'est-ce que je dois faire quand ? » ; Table : « je veux tout voir et trier ».
5. **Aucune donnée n'est du HTML.** Toute valeur saisie passe par `esc()` avant affichage.

## Couleurs

Chaque couleur a deux valeurs via `light-dark()`. Le thème suit le système ; on le force avec `<html data-theme="dark">`.

### Neutres (Twenty)

| Token | Clair | Sombre | Usage |
|---|---|---|---|
| `--bg` | `#ffffff` | `#171717` | Panneau, carte, champ |
| `--bg2` | `#fcfcfc` | `#1b1b1b` | Survol de ligne, en-tête de groupe, colonne kanban |
| `--bg3` | `#f1f1f1` | `#232323` | Fond de l'app, tag neutre, survol de bouton |
| `--bg4` | `#ebebeb` | `#2b2b2b` | Nav active |
| `--line` | `#ebebeb` | `#2b2b2b` | Contours, séparateurs |
| `--line2` | `#f1f1f1` | `#222222` | Grille de table |
| `--strong` | `#d6d6d6` | `#3a3a3a` | Survol de carte, case à cocher |
| `--t1` | `#333333` | `#ebebeb` | Titres, valeurs |
| `--t2` | `#666666` | `#b3b3b3` | Texte secondaire, icônes |
| `--t3` | `#999999` | `#818181` | Libellés, méta |
| `--t4` | `#b3b3b3` | `#5e5e5e` | Placeholders |

### Accent

| Token | Clair | Sombre | Usage |
|---|---|---|---|
| `--acc` | `#4763d6` | `#7b93f0` | Bouton principal, focus, case cochée, aujourd'hui |
| `--accbg` | `#eef2fd` | `#1d2442` | Fond sélectionné, tag produit, colonne survolée |
| `--accl` | `#d4deff` | `#2c3a74` | Halo de focus |
| `--dang` | `#d4534f` | `#f07a76` | Retard, suppression |

### Statuts du pipeline

Pastilles pleines, texte blanc (en-têtes de groupe), ou tags doux (tables, kanban).

| Statut | Token | Couleur | Tag doux |
|---|---|---|---|
| Nouveau lead | `--st-lead` | `#8f97a6` | gris |
| Contacté | `--st-contact` | `#0ea5e9` | `.s` sky |
| Démo | `--st-demo` | `#8b5cf6` | `.p` purple |
| Proposition | `--st-propal` | `#f97316` | `.o` orange |
| Gagné | `--st-won` | `#22c55e` | `.gr` green |
| Perdu | `--st-lost` | `#ef4444` | `.r` red |

### Priorités (ClickUp)

| Priorité | Token | Couleur |
|---|---|---|
| Urgente | `--pr-urgent` | `#ef4444` |
| Haute | `--pr-high` | `#f59e0b` |
| Normale | `--pr-normal` | `#4763d6` |
| Basse | `--pr-low` | `#a3a3a3` |

## Typographie

Inter, trois graisses (400, 500, 600). Interligne 1,5. Chiffres en `tabular-nums` dans les tables et les KPI.

| Token | Taille | Usage |
|---|---|---|
| `--fs-xs` | 11px | Sections de nav, compteurs, jours du calendrier |
| `--fs-sm` | 12px | Tags, en-têtes de table, méta, dates |
| `--fs-md` | 13px | **Base** : texte, champs, boutons, nav |
| `--fs-lg` | 15px | Titre d'état vide |
| `--fs-xl` | 18px | Nom d'une fiche |
| `--fs-2xl` | 24px | Chiffres clés |

Sous 600px, les champs passent à 16px pour éviter le zoom automatique d'iOS.

## Espacement, rayons, ombres

- **Espacement** : grille de 4px (`--sp-1` à `--sp-6` = 4 → 24px).
- **Rayons** : `--r-sm` 4px pour les contrôles (bouton, champ, tag, carte kanban), `--r-md` 8px pour les conteneurs (panneau, groupe, fiche), `--r-pill` pour avatars et points.
- **Ombres** : `--sh-light` sur les cartes kanban, `--sh-strong` sur le panneau latéral. Rien d'autre n'a d'ombre.
- **Hauteurs** : 32px contrôles et lignes, 30px nav et onglets, 40px en-têtes de groupe, 48px barre de titre.

## Mouvement

- 150 ms pour les survols et la rotation des chevrons.
- 200 ms pour l'ouverture du panneau latéral.
- Tout est coupé si `prefers-reduced-motion: reduce`.

## Accessibilité

- Focus visible partout : halo `--accl` de 2px.
- Cibles cliquables d'au moins 32px de haut ; contrôles du calendrier et du panneau avec `aria-label`.
- Statut jamais porté par la couleur seule : la pastille a toujours son libellé.
- Retard signalé par la couleur et par la position (groupe « En retard » dans Tâches).
