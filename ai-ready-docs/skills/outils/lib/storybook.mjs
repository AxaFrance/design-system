// Storybook public : index des stories, lecture des argTypes, changement des args dans une page réutilisée.
import { encoderArgs } from "./correspondance.mjs";

export const STORYBOOK_DEFAUT = "https://axafrance.github.io/design-system/prospect/react/next";

export async function chargerIndex(base) {
  const url = `${base.replace(/\/$/, "")}/index.json`;
  let rep;
  try {
    rep = await fetch(url);
  } catch (e) {
    throw new Error(`Impossible de joindre le Storybook (${url}) : ${e.message}`);
  }
  if (!rep.ok) throw new Error(`Le Storybook ne répond pas (${url}) : HTTP ${rep.status}.`);
  const json = await rep.json();
  return Object.values(json.entries || json.stories || {});
}

export function storiesDuTitre(entrees, titre) {
  const t = titre.trim().toLowerCase();
  return entrees.filter((e) => e.type !== "docs" && String(e.title).toLowerCase() === t);
}

// Titre de l'index qui correspond à celui demandé : exact, sinon une fois retirés les caractères non alphanumériques de fin
// (« Components/Link 🚧 » pour « Components/Link »). Rend { titre, approche } ou null.
export function resoudreTitre(entrees, titre) {
  const t = titre.trim().toLowerCase();
  const titres = [...new Set(entrees.map((e) => String(e.title)))];
  const exact = titres.find((x) => x.toLowerCase() === t);
  if (exact) return { titre: exact, approche: false };
  const nettoye = (x) => x.trim().toLowerCase().replace(/[^\p{L}\p{N}]+$/u, "");
  const approche = titres.find((x) => nettoye(x) === nettoye(t));
  return approche ? { titre: approche, approche: true } : null;
}

// Identifiant de la page Docs d'un titre, pour le lien ?path=/docs/<id>, ou null.
export function pageDocsDuTitre(entrees, titre) {
  const t = titre.trim().toLowerCase();
  return entrees.find((e) => e.type === "docs" && String(e.title).toLowerCase() === t)?.id ?? null;
}

export const urlIframe = (base, id, args) =>
  `${base.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story${args ? `&args=${args}` : ""}`;

export const memesArgs = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

// Les args à envoyer à Storybook : ceux qui diffèrent des args initiaux de la story.
export const argsADifferer = (voulus, initiaux) => Object.fromEntries(Object.entries(voulus).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(initiaux[k])));

// Une page Playwright réutilisée pour toutes les stories et tous les args.
export class SessionStorybook {
  constructor(navigateur, base, { echelle = 1, largeur = 1280 } = {}) {
    this.navigateur = navigateur;
    this.base = base;
    this.echelle = echelle;
    this.largeur = largeur;
    this.storyId = null;
    this.initialArgs = {};
    this.argTypes = {};
    this.argsPoses = {};
    this.page = null;
    this.contexte = null;
    this.cdp = null;
  }

  async demarrer() {
    this.contexte = await this.navigateur.newContext({ viewport: { width: this.largeur, height: 900 }, deviceScaleFactor: this.echelle });
    this.page = await this.contexte.newPage();
    this.cdp = await this.contexte.newCDPSession(this.page);
    await this.cdp.send("DOM.enable");
    await this.cdp.send("CSS.enable");
  }

  async fermer() {
    await this.contexte?.close();
  }

  // Charge une story (une seule navigation par story) et lit ses argTypes.
  async ouvrirStory(storyId, { force = false, args } = {}) {
    if (this.storyId === storyId && !force) return;
    const { chaine } = args ? encoderArgs(args) : { chaine: "" };
    await this.page.goto(urlIframe(this.base, storyId, chaine), { waitUntil: "load" });
    try {
      await this.page.waitForFunction(
        () => window.__STORYBOOK_PREVIEW__?.storyStore && (document.querySelector("#storybook-root > *, #root > *") || document.body.classList.contains("sb-show-errordisplay")),
        null,
        { timeout: 30000 },
      );
    } catch {
      throw new Error(`La story « ${storyId} » ne s'affiche pas dans le Storybook ${this.base}. Vérifie son identifiant avec lire-storybook.mjs.`);
    }
    if (await this.page.evaluate(() => document.body.classList.contains("sb-show-errordisplay"))) {
      const msg = await this.page.evaluate(() => document.querySelector(".sb-errordisplay")?.innerText?.slice(0, 300) || "");
      throw new Error(`La story « ${storyId} » est en erreur : ${msg}`);
    }
    await this.page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}" });
    const info = await this.page.evaluate(async (id) => {
      const s = await window.__STORYBOOK_PREVIEW__.storyStore.loadStory({ storyId: id });
      return JSON.parse(JSON.stringify({ argTypes: s.argTypes, initialArgs: s.initialArgs }, (_k, v) => (typeof v === "function" ? undefined : v)));
    }, storyId);
    this.storyId = storyId;
    this.argTypes = info.argTypes || {};
    this.initialArgs = info.initialArgs || {};
    this.argsPoses = args ? { ...args } : {};
    await this.attendrePret();
  }

  async attendrePret() {
    await this.page.evaluate(() => (document.fonts ? document.fonts.ready.then(() => 0) : 0));
    await this.page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    await this.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  }

  // Émet un événement du canal Storybook et attend le rendu qui suit. Retourne false si aucun rendu n'a eu lieu.
  async emettre(evenement, charge, delai) {
    return this.page.evaluate(
      ([ev, ch, d]) =>
        new Promise((resolve) => {
          const canal = window.__STORYBOOK_PREVIEW__.channel;
          const fin = setTimeout(() => {
            canal.off("storyRendered", sur);
            resolve(false);
          }, d);
          const sur = () => {
            clearTimeout(fin);
            canal.off("storyRendered", sur);
            resolve(true);
          };
          canal.on("storyRendered", sur);
          canal.emit(ev, ch);
        }),
      [evenement, charge, delai],
    );
  }

  // Pose les args voulus (en plus des args initiaux de la story).
  // Les args d'une variante précédente ne doivent pas rester : un composant non contrôlé garde son état quand un arg disparaît,
  // et resetStoryArgs ne le remet pas à zéro. La story est donc rechargée avant de poser de nouveaux args.
  async poserArgs(voulus) {
    if (memesArgs(voulus, this.argsPoses)) return;
    if (Object.keys(this.argsPoses).length) await this.ouvrirStory(this.storyId, { force: true });
    const diff = argsADifferer(voulus, this.initialArgs);
    if (Object.keys(diff).length) {
      const rendu = await this.emettre("updateStoryArgs", { storyId: this.storyId, updatedArgs: diff }, 8000);
      if (!rendu) {
        // Repli : les args passent par l'URL.
        await this.ouvrirStory(this.storyId, { force: true, args: diff });
      }
    }
    this.argsPoses = { ...voulus };
    await this.attendrePret();
  }

  async poserLargeur(largeur) {
    const v = this.page.viewportSize();
    if (v.width === largeur) return;
    await this.page.setViewportSize({ width: largeur, height: v.height });
    await this.attendrePret();
  }

  // HTML de la racine de la story (tous les enfants du conteneur), une fois les args posés par le canal Storybook.
  async html(storyId, args = {}) {
    await this.ouvrirStory(storyId, { force: true });
    await this.poserArgs(args);
    const racine = await this.racine();
    return this.page.evaluate((sel) => [...document.querySelector(sel).children].map((e) => e.outerHTML).join("\n"), racine);
  }

  // Sélecteur du conteneur de la story.
  async racine() {
    return (await this.page.$("#storybook-root")) ? "#storybook-root" : "#root";
  }
}

// Description d'une story pour lire-storybook.
export function decrireArgTypes(argTypes, initialArgs) {
  const sortie = {};
  for (const [nom, a] of Object.entries(argTypes || {})) {
    const type = a.type ? (typeof a.type === "string" ? a.type : a.type.name) : (a.table?.type?.summary ?? null);
    const ctrl = a.control ? (typeof a.control === "string" ? a.control : a.control.type) : null;
    sortie[nom] = {
      type,
      control: ctrl ?? null,
      options: a.options ?? a.control?.options ?? null,
      defaut: a.table?.defaultValue?.summary ?? a.defaultValue ?? initialArgs?.[nom] ?? null,
      description: a.description ? String(a.description).slice(0, 200) : null,
    };
  }
  return sortie;
}
