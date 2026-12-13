/**
 * Lemmacorp CRM — Configuration métier
 * C'est ici qu'on adapte le CRM à l'agence : étapes du pipeline, priorités,
 * sources, catégories de coûts. Les composants lisent ces listes, rien n'est codé en dur ailleurs.
 */

/** Étapes du pipeline, dans l'ordre. [clé, libellé, classe de tag, couleur pleine, probabilité de closing] */
export const STAGES = [
  { key: "lead",    label: "Nouveau lead", tag: "",   color: "var(--st-lead)",    prob: 0.1, closed: false },
  { key: "contact", label: "Contacté",     tag: "s",  color: "var(--st-contact)", prob: 0.2, closed: false },
  { key: "demo",    label: "Démo",         tag: "p",  color: "var(--st-demo)",    prob: 0.4, closed: false },
  { key: "propal",  label: "Proposition",  tag: "o",  color: "var(--st-propal)",  prob: 0.6, closed: false },
  { key: "won",     label: "Gagné",        tag: "gr", color: "var(--st-won)",     prob: 1,   closed: true, won: true },
  { key: "lost",    label: "Perdu",        tag: "r",  color: "var(--st-lost)",    prob: 0,   closed: true },
];

/** Priorités façon ClickUp, de la plus haute à la plus basse. */
export const PRIORITIES = [
  { key: "urgent", label: "Urgente", color: "var(--pr-urgent)" },
  { key: "high",   label: "Haute",   color: "var(--pr-high)" },
  { key: "normal", label: "Normale", color: "var(--pr-normal)" },
  { key: "low",    label: "Basse",   color: "var(--pr-low)" },
];

/** Origine d'un lead : sert au rapport « CA signé par source ». */
export const SOURCES = ["Prospection", "Recommandation", "Site web", "Réseaux sociaux", "Salon", "Autre"];

/** Catégories de coûts. */
export const COST_CATEGORIES = ["Tech", "Commercial", "Marketing", "Salaires", "Autre"];

/** Valeurs par défaut, remplacées par le document settings/main (Réglages). */
export const DEFAULT_SETTINGS = {
  products: ["Relais", "Produit 2", "Produit 3", "Produit 4"],
  team: ["Val", "Associé 2", "Associé 3", "Associé 4"],
};

/** Rôles. « associe » voit tout ; « commercial » ne voit ni CA global, ni coûts, ni réglages. */
export const ROLES = {
  associe:    { label: "Associé",    finance: true,  settings: true },
  commercial: { label: "Commercial", finance: false, settings: false },
};

export const stage = key => STAGES.find(s => s.key === key) || STAGES[0];
export const priority = key => PRIORITIES.find(p => p.key === key) || PRIORITIES[2];
