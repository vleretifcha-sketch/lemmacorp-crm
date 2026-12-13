# Composants

Chaque composant a une classe CSS (`design-system/components.css`) et, quand il porte des données, une fonction de rendu (`design-system/components.js`). Voir le rendu dans `design-system/index.html`.

## Atomes

### Button — `.btn`
| Variante | Classe | Usage |
|---|---|---|
| Secondaire | `.btn` | Actions courantes, navigation du calendrier |
| Principale | `.btn.pri` | Une seule par écran : « + Nouveau » |
| Destructive | `.btn.dng` | « Supprimer », avec confirmation en deux clics (« Confirmer ? ») |

`button(label, { variant, attrs })` · hauteur 32px · rayon 4px.

### Icon button — `.ic`
32×32, sans bordure, fond au survol. Toujours avec `aria-label`.

### Champ — `.in`
Champ texte, select ou textarea. Bordure `--line`, focus accent + halo. 16px sur mobile.

### Tag — `.tg`
`tag(text, tone)`. Tons : `""` gris, `s` sky, `p` purple, `o` orange, `gr` green, `r` red, `b` blue (produits).

### Statut
- `statusPill(key)` — pastille pleine `.st`, en-têtes de groupe.
- `statusTag(key)` — tag doux, tables et kanban.
- `statusDot(key)` — point de 8px devant un nom.

### Priorité — `.flag`
`priorityFlag(key)` : drapeau coloré + libellé. Clés : `urgent`, `high`, `normal`, `low`.

### Avatar — `.av`
- `avatar(name, team)` — rond, couleur fixe par membre (ordre de l'équipe dans Réglages).
- `companyLogo(name, size)` — carré, couleur dérivée du nom ; `size: "lg"` = 40px pour l'en-tête de fiche.

### Case à cocher — `.ck`
`checkbox(checked, attrs)`. 16px, coche blanche sur accent.

### Échéance
`dueDate(date, { closed })` : date courte, rouge si dépassée et non clôturée.

## Molécules

### Ligne de nav — `.nv`
Icône 16px + libellé + compteur optionnel `<em>`. Active : `.on`.

### Onglet de vue — `.tab`
Icône 14px + libellé. Actif : texte `--t1` et trait de 1px sous l'onglet.

### En-tête de groupe — `.gh`
`groupHeader({ key, title, count, sum, shut })`. Chevron qui pivote, pastille de statut, compteur, total à droite. L'état replié est mémorisé par navigateur (`localStorage`, clé `crm-shut`).

### Ligne d'ajout — `.addrow`
`addRow(label, attrs)`. Sous chaque groupe et chaque colonne ; crée l'élément dans ce statut.

### Carte kanban — `.kc`
`kanbanCard({ id, title, fields })`. Logo + nom, puis une liste libellé/valeur. `draggable="true"`.

### Ligne de champ — `.fd`
`fieldRow(label, control)`. Le contrôle porte la classe `.v` : transparent, fond au survol, bordure accent au focus.

### Sous-tâche — `.sk`
`subtaskRow(task, index)`. Case, texte éditable, date, suppression au survol.

### Ligne de tâche — `.tk`
Vue Tâches : case, titre + opportunité, avatar, échéance.

### Tuile KPI — `.kpi`
`kpi(label, value, hint)`.

### Barres — `.row` / `.track` / `.fill`
`barRows(rows, format)`. Largeur en % de la plus grande valeur ; minimum 2 % pour qu'une valeur non nulle reste visible.

### État vide — `.empty` · Bandeau — `.banner`

## Organismes

### App shell — `.app` / `aside` / `.pane`
Sidebar de 224px sur fond `--bg3`, contenu dans un panneau blanc arrondi. Sous 820px, la sidebar devient une barre horizontale défilante.

### Barre de titre — `.hd` · Barre de vues — `.vb`
Titre + compteur + bouton principal ; puis onglets de vue à gauche, recherche et filtres à droite.

### Table — `table.t`
`table(cols, rows, rowAttrs)`. Grille fine, lignes de 32px, chiffres alignés à droite. Avec `.stack`, chaque ligne devient une fiche étiquetée sous 600px (attribut `data-l`).

### Groupe — `.grp`
En-tête + table + ligne d'ajout. Vue Liste et vue Tâches.

### Kanban — `.board` / `.col`
Colonnes de 250px minimum, défilement horizontal. Colonne survolée pendant un glisser : `.over`.

### Calendrier — `.cal`
`monthCalendar(year, month, events)`. 6 semaines, lundi en premier, aujourd'hui en pastille accent, jours hors mois grisés. Événements : bordure gauche à la couleur du statut, barrés si faits.

### Panneau latéral — `.side`
Fiche d'un enregistrement, 520px, ancré à droite avec 8px de marge. Ouvert par `.open` sur le conteneur. Échap ou clic sur le voile ferme. Contenu : en-tête (logo + nom), champs, sous-tâches, fil d'activité.

### Fil d'activité — `.tl`
`timeline(notes)`. Du plus récent au plus ancien ; les changements de statut y sont écrits automatiquement.

## Correspondance avec l'app

L'app (`index.html`) utilise les mêmes classes. Les fonctions de rendu y sont écrites en ligne, avec les mêmes noms courts (`tag`, `stTag`, `flag`, `av`, `due`…) ; `components.js` en est la version propre et documentée, à utiliser pour la version modulaire.
