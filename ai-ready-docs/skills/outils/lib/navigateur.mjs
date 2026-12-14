// Lancement du navigateur : Chrome installé sur le poste, sinon le Chromium de Playwright.
import { chromium } from "playwright";

export async function lancerNavigateur() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch (e1) {
    try {
      const nav = await chromium.launch();
      console.warn("Chrome n'est pas installé sur ce poste : repli sur le Chromium de Playwright.");
      return nav;
    } catch {
      throw new Error(
        "Aucun navigateur utilisable. Installe Google Chrome, ou lance « npx playwright install chromium » " +
          `(sur le réseau d'entreprise, le téléchargement peut être bloqué). Détail : ${e1.message.split("\n")[0]}`,
      );
    }
  }
}
