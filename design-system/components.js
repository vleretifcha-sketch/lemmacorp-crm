/**
 * Lemmacorp CRM — Composants (fonctions de rendu)
 *
 * Chaque composant est une fonction pure qui renvoie une chaîne HTML.
 * Toute donnée venant de l'utilisateur ou de la base passe par esc().
 * Les classes CSS sont dans components.css ; la fiche de chaque composant dans docs/components.md.
 *
 * import { statusPill, priorityFlag, avatar } from "./design-system/components.js";
 */
import { STAGES, PRIORITIES, stage, priority } from "./config.js";

/* ── Utilitaires ─────────────────────────────────── */

/** Échappe & < > " ' — obligatoire pour toute valeur injectée en HTML. */
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** 12000 → « 12 000 € » */
export const eur = n => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n || 0);

/** Date locale au format AAAA-MM-JJ (jamais toISOString, qui passe en UTC). */
export const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const today = () => ymd(new Date());

/** « 2026-12-13 » → « 13 déc. » */
export const fdate = s => { if (!s) return ""; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };

/** Couleur stable dérivée d'un nom (logos d'entreprise, contacts). */
export const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 55% 52%)`; };

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ── Atomes ──────────────────────────────────────── */

/** Bouton. variant : "" | "pri" | "dng" */
export const button = (label, { variant = "", attrs = "" } = {}) =>
  `<button type="button" class="btn ${variant}" ${attrs}>${esc(label)}</button>`;

/** Tag doux. tone : "" (gris) | "s" | "p" | "o" | "gr" | "r" | "b" */
export const tag = (text, tone = "") => `<span class="tg ${tone}">${esc(text)}</span>`;

/** Statut en tag doux (tables, kanban). */
export const statusTag = key => { const s = stage(key); return tag(s.label, s.tag); };

/** Statut en pastille pleine (en-têtes de groupe, façon ClickUp). */
export const statusPill = key => { const s = stage(key); return `<span class="st" style="--c:${s.color}">${esc(s.label)}</span>`; };

/** Point de couleur du statut, devant un nom. */
export const statusDot = key => `<span class="dot" style="background:${stage(key).color}"></span>`;

/** Drapeau de priorité + libellé. */
export const priorityFlag = key => {
  const p = priority(key);
  return `<span class="flag"><svg viewBox="0 0 24 24" fill="${p.color}" stroke="${p.color}" stroke-width="2" aria-hidden="true"><path d="M5 21V4h12l-2 4 2 4H5"/></svg>${esc(p.label)}</span>`;
};

/** Avatar de personne. team : liste des membres, pour une couleur stable par membre. */
export const avatar = (name, team = []) => {
  const i = Math.max(0, team.indexOf(name));
  return `<span class="av" style="background:var(--av-${(i % 6) + 1})" title="${esc(name)}">${esc((name || "?").trim().charAt(0).toUpperCase())}</span>`;
};

/** Logo d'entreprise (carré, couleur dérivée du nom). size : "" | "lg" */
export const companyLogo = (name, size = "") =>
  `<span class="av sq ${size}" style="background:${hue(name || "?")}">${esc((name || "?").charAt(0).toUpperCase())}</span>`;

/** Case à cocher. */
export const checkbox = (checked, attrs = "") => `<input type="checkbox" class="ck" ${checked ? "checked" : ""} ${attrs}>`;

/** Échéance, en rouge si dépassée. */
export const dueDate = (date, { closed = false } = {}) =>
  date ? `<span class="${!closed && date < today() ? "late" : ""}">${fdate(date)}</span>` : "";

/* ── Molécules ───────────────────────────────────── */

/** Tuile de chiffre clé. */
export const kpi = (label, value, hint = "") =>
  `<div class="kpi"><small>${esc(label)}</small><b>${esc(value)}</b><span>${esc(hint)}</span></div>`;

/** Barres horizontales. rows : [libellé, valeur, couleur?][] */
export const barRows = (rows, format = eur) => {
  const max = Math.max(0, ...rows.map(r => r[1]));
  return rows.map(([n, v, c]) => `<div class="row"><span>${esc(n)}</span><div class="track"><div class="fill" style="width:${max && v ? Math.max(2, v / max * 100) : 0}%;${c ? "background:" + c : ""}"></div></div><b>${esc(format(v))}</b></div>`).join("");
};

/**
 * Table Twenty.
 * cols : { label, cell: row => html, num?: bool }[] ; rows : objets ; rowAttrs : row => attributs du <tr>
 */
export const table = (cols, rows, rowAttrs = () => "") =>
  `<div class="scroll"><table class="t stack"><thead><tr>${cols.map(c => `<th class="${c.num ? "n" : ""}">${esc(c.label)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr ${rowAttrs(r)}>${cols.map(c => `<td class="${c.num ? "n" : ""}" data-l="${esc(c.label)}">${c.cell(r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

/** En-tête de groupe repliable (vue Liste). */
export const groupHeader = ({ key, title, count, sum = "", shut = false }) =>
  `<button type="button" class="gh ${shut ? "shut" : ""}" data-tog="${esc(key)}" aria-expanded="${!shut}"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>${title}<span class="cnt">${count}</span><span class="sum">${esc(sum)}</span></button>`;

/** Ligne « + Ajouter » sous un groupe ou une colonne. */
export const addRow = (label, attrs = "") => `<button type="button" class="addrow" ${attrs}>+ ${esc(label)}</button>`;

/** Carte kanban. fields : [libellé, html][] */
export const kanbanCard = ({ id, title, fields = [] }) =>
  `<button type="button" class="kc" draggable="true" data-id="${esc(id)}"><h3>${companyLogo(title)}${esc(title)}</h3><dl>${fields.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${v}</dd>`).join("")}</dl></button>`;

/** Ligne de champ éditable de la fiche (libellé / valeur). control : html du champ (.v) */
export const fieldRow = (label, control) => `<div class="fd"><label>${esc(label)}</label>${control}</div>`;

/** Sous-tâche. */
export const subtaskRow = (t, i) =>
  `<div class="sk ${t.done ? "done" : ""}">${checkbox(t.done, `data-st="${i}" aria-label="Terminer"`)}<input type="text" data-sx="${i}" value="${esc(t.x)}" aria-label="Tâche"><input type="date" data-sd="${i}" value="${esc(t.due)}" aria-label="Échéance"><button type="button" class="ic" data-sr="${i}" aria-label="Supprimer la tâche">×</button></div>`;

/** Fil d'activité, du plus récent au plus ancien. notes : { t: timestamp, x: texte }[] */
export const timeline = notes => notes.length
  ? `<div class="tl">${[...notes].reverse().map(n => `<p><time>${esc(new Date(n.t).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }))}</time>${esc(n.x)}</p>`).join("")}</div>`
  : "";

/** État vide. actions : html de boutons */
export const emptyState = (title, text, actions = "") =>
  `<div class="empty"><b style="font-size:var(--fs-lg);color:var(--t1)">${esc(title)}</b><span>${esc(text)}</span>${actions ? `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${actions}</div>` : ""}</div>`;

/* ── Organismes ──────────────────────────────────── */

/**
 * Calendrier mensuel (lundi en premier, 6 semaines).
 * events : { date: "AAAA-MM-JJ", label, color, id, done? }[]
 */
export const monthCalendar = (year, month, events = []) => {
  const first = new Date(year, month, 1), start = new Date(year, month, 1 - ((first.getDay() + 6) % 7)), td = today();
  const by = {}; events.forEach(e => (by[e.date] = by[e.date] || []).push(e));
  let cells = "";
  for (let i = 0; i < 42; i++) {
    const x = new Date(start); x.setDate(start.getDate() + i); const k = ymd(x);
    cells += `<div class="cd ${x.getMonth() !== month ? "out" : ""} ${k === td ? "today" : ""}"><span class="num">${x.getDate()}</span>${(by[k] || []).map(e => `<button type="button" class="ev ${e.done ? "done" : ""}" style="--c:${e.color}" data-id="${esc(e.id)}" title="${esc(e.label)}">${esc(e.label)}</button>`).join("")}</div>`;
  }
  return `<div class="cal"><div class="calh"><b style="text-transform:capitalize;min-width:9em">${esc(first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }))}</b><button class="btn" type="button" data-cal="-1" aria-label="Mois précédent">‹</button><button class="btn" type="button" data-cal="0">Aujourd'hui</button><button class="btn" type="button" data-cal="1" aria-label="Mois suivant">›</button></div><div class="cg">${["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."].map(d => `<div class="dn">${d}</div>`).join("")}${cells}</div></div>`;
};

export { STAGES, PRIORITIES };
