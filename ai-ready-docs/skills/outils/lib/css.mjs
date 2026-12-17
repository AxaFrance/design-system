// Outils CSS : couleurs, dimensions, découpage des raccourcis et des var().

// Découpe sur les espaces (ou le séparateur donné) hors parenthèses.
export function decouper(texte, separateur = " ") {
  const morceaux = [];
  let profondeur = 0;
  let courant = "";
  for (const c of String(texte).trim()) {
    if (c === "(") profondeur++;
    if (c === ")") profondeur--;
    const coupe = profondeur === 0 && (separateur === " " ? /\s/.test(c) : c === separateur);
    if (coupe) {
      if (courant !== "" || separateur !== " ") morceaux.push(courant.trim());
      courant = "";
    } else courant += c;
  }
  if (courant.trim() !== "" || (separateur !== " " && morceaux.length)) morceaux.push(courant.trim());
  return morceaux;
}

// Raccourci à 1 à 4 valeurs (padding, border-radius…) -> 4 valeurs [haut, droite, bas, gauche].
export function etendreRaccourci(valeurs) {
  const [a, b = a, c = a, d = b] = valeurs;
  return valeurs.length === 3 ? [a, b, c, b] : [a, b, c, d];
}

// « a b » -> [a, b] ; « a » -> [a, a] (gap, padding-block…).
export function etendrePaire(valeurs) {
  return [valeurs[0], valeurs[1] ?? valeurs[0]];
}

// Première var() d'un texte : { nom, repli } ou null.
export function lireVar(texte) {
  const m = /var\(\s*(--[\w-]+)\s*(?:,([\s\S]*))?\)/.exec(texte);
  if (!m) return null;
  return { nom: m[1], repli: m[2]?.trim() ?? null };
}

// Le texte est-il exactement un var() ?
export function estVarSeule(texte) {
  const t = String(texte).trim();
  if (!t.startsWith("var(") || !t.endsWith(")")) return false;
  let p = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "(") p++;
    if (t[i] === ")") {
      p--;
      if (p === 0 && i < t.length - 1) return false;
    }
  }
  return true;
}

const NOMMEES = { transparent: { r: 0, g: 0, b: 0, a: 0 }, white: { r: 255, g: 255, b: 255, a: 1 }, black: { r: 0, g: 0, b: 0, a: 1 } };

// Couleur CSS -> { r, g, b, a } (r, g, b sur 255). null si le texte n'est pas une couleur reconnue.
export function lireCouleur(texte) {
  const t = String(texte ?? "").trim().toLowerCase();
  if (t in NOMMEES) return { ...NOMMEES[t] };
  let m = /^#([0-9a-f]{3,8})$/.exec(t);
  if (m && [3, 4, 6, 8].includes(m[1].length)) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(t);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  m = /^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/.exec(t);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1] * 255, g: +m[2] * 255, b: +m[3] * 255, a };
  }
  return null;
}

export function couleursProches(a, b) {
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.g - b.g) <= 1 && Math.abs(a.b - b.b) <= 1 && Math.abs(a.a - b.a) <= 0.01;
}

export function formaterCouleur(c) {
  const h = (n) => Math.round(n).toString(16).padStart(2, "0");
  const base = `#${h(c.r)}${h(c.g)}${h(c.b)}`.toUpperCase();
  return c.a < 0.995 ? `${base} (alpha ${Math.round(c.a * 100) / 100})` : base;
}

// « 12px » -> 12 ; « 0 » -> 0 ; « 1.5rem » -> 24 ; null sinon.
export function lirePx(texte) {
  const t = String(texte ?? "").trim();
  const m = /^(-?[\d.]+)(px|rem)?$/.exec(t);
  if (!m) return null;
  return m[2] === "rem" ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
}

export const dimensionsProches = (a, b, tol = 0.5) => Math.abs(a - b) <= tol;
export const arrondi = (n) => Math.round(n * 100) / 100;
