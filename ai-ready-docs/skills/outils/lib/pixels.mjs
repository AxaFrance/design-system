// Comparaison de deux images PNG : fond blanc, alignement au centre, pixelmatch.
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

// Pose une image sur un fond blanc de la taille voulue, centrée.
export function surFondBlanc(png, largeur, hauteur) {
  const res = new PNG({ width: largeur, height: hauteur });
  res.data.fill(255);
  const dx = Math.floor((largeur - png.width) / 2);
  const dy = Math.floor((hauteur - png.height) / 2);
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4;
      const j = ((y + dy) * largeur + x + dx) * 4;
      const a = png.data[i + 3] / 255;
      for (let k = 0; k < 3; k++) res.data[j + k] = Math.round(png.data[i + k] * a + 255 * (1 - a));
      res.data[j + 3] = 255;
    }
  }
  return res;
}

// Les captures sont à l'échelle 2 : les écarts de taille se lisent en pixels CSS.
export const ECHELLE_CAPTURES = 2;

export function comparerImages(bufFigma, bufStorybook, seuil = 0.1) {
  const f = PNG.sync.read(bufFigma);
  const s = PNG.sync.read(bufStorybook);
  const largeur = Math.max(f.width, s.width);
  const hauteur = Math.max(f.height, s.height);
  const a = surFondBlanc(f, largeur, hauteur);
  const b = surFondBlanc(s, largeur, hauteur);
  const diff = new PNG({ width: largeur, height: hauteur });
  const nb = pixelmatch(a.data, b.data, diff.data, largeur, hauteur, { threshold: seuil, includeAA: false });
  return { nb, total: largeur * hauteur, pourcentage: (nb / (largeur * hauteur)) * 100, tailleFigma: [f.width, f.height], tailleStorybook: [s.width, s.height], ecartLargeur: (s.width - f.width) / ECHELLE_CAPTURES, ecartHauteur: (s.height - f.height) / ECHELLE_CAPTURES, diff: PNG.sync.write(diff) };
}

// Les variantes dont la taille diffère d'abord, puis le pourcentage de pixels différents, du plus grand au plus petit.
export function trierEcarts(lignes) {
  const aEcartDeTaille = (l) => (l.ecartLargeur !== 0 || l.ecartHauteur !== 0 ? 1 : 0);
  return [...lignes].sort((a, b) => aEcartDeTaille(b) - aEcartDeTaille(a) || b.pourcentage - a.pourcentage);
}
