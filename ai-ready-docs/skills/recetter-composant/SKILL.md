---
name: recetter-composant
description: Recetter un composant de Canopée développé par les développeurs, en comparant son Storybook à sa fiche et à Figma. L'agent contrôle les noms des propriétés, la couverture des variantes, les valeurs et les design tokens du CSS, le rendu au pixel près et le comportement au clavier. Il rend un tableau des écarts à coller en commentaire de la PR, avec pour chacun ce qui doit être corrigé : le code, Figma ou la fiche. À lancer quand une PR livre un composant.
---

# Recetter un composant

Quand les développeurs livrent un composant, le designer vérifie que le code suit Figma et la fiche. Ce skill fait cette recette. L'agent IA qui le suit compare le composant tel que Figma le décrit, dans le JSON de sa fiche, au composant tel que Storybook l'affiche. Il contrôle cinq points, puis range chaque écart selon ce qui doit être corrigé.

| Contrôle | Ce que l'agent vérifie |
|---|---|
| Noms | Chaque propriété de Figma a son équivalent dans le code, d'après le tableau des écarts de la fiche, et chaque valeur existe des deux côtés. |
| Couverture | Chaque combinaison de variantes de Figma peut s'afficher dans Storybook. Une variante oubliée ressort tout de suite. |
| Valeurs et design tokens | Pour chaque variante, chaque couleur, marge, arrondi, bordure et typo a la valeur de Figma. Le CSS appelle aussi le même design token, car deux tokens peuvent avoir la même valeur. |
| Rendu | Un diff de pixels compare chaque variante de Figma à sa capture Storybook, et colore les zones qui diffèrent. |
| Comportement | Le clavier, le focus, les clics et les attributs d'accessibilité suivent les rubriques Comportement et Accessibilité de la fiche. |

Ce skill demande :
- un clone du repo AxaFrance/design-system, sur la branche où l'équipe fait évoluer la documentation, aujourd'hui `ai-ready-docs` ;
- Node.js et Chrome, avec `npm ci` lancé une fois dans le dossier [outils](../outils/) ;
- Figma Desktop, avec le fichier de la librairie B2C ouvert, et le serveur MCP Figma Console avec son plugin Desktop Bridge, pour exporter les variantes. Les deux s'installent depuis https://github.com/southleft/figma-console-mcp ;
- l'adresse du Storybook à recetter : celui de la PR, dont le lien figure dans la PR. À défaut, les scripts prennent `https://axafrance.github.io/design-system/prospect/react/latest`.

Toutes les commandes se lancent depuis le dossier de ce skill. L'agent travaille dans un dossier hors du repo, le dossier de travail. Le dossier de la fiche s'écrit à partir de ce skill, par exemple `../../b2c/composants/button`.

## Préparer

1. L'agent lit la fiche du composant, en entier, et son JSON.
2. Il lit l'API du composant dans le Storybook à recetter : `node ../outils/lire-storybook.mjs --titre "Components/<Nom>" --storybook <adresse> --sortie <dossier de travail>/api.json`. Storybook ne liste souvent qu'une partie des props. L'agent lit donc aussi le plugin Copilot de Canopée : `node ../outils/lire-plugin-copilot.mjs --ref origin/main --sortie <dossier de travail>/api-plugin.json`.
3. Il écrit ou met à jour la correspondance du composant dans `correspondances/<nom>.json`, au format décrit dans le [README des outils](../outils/README.md). Il la tire de la rubrique Code de la fiche, de son tableau des écarts et de l'API lue à l'étape 2. Pour trouver les sélecteurs CSS des calques, il affiche le HTML de la story avec `node ../outils/lire-storybook.mjs --html <story> --args '<json>'`. Une correspondance déjà écrite se reprend, et se corrige seulement si l'API a changé.
4. Quand le code découpe le composant de Figma en deux composants, comme Button et ClickIcon pour iconOnly=true, l'agent écrit une correspondance par composant du code, par exemple `button.json` et `button-icononly.json`. Chacune déclare dans `sansEquivalent` les variantes que l'autre couvre.
5. Il écrit ou met à jour les contrôles de comportement dans `controles/<nom>.json`, d'après les rubriques Comportement et Accessibilité de la fiche : un contrôle par règle vérifiable dans le navigateur, comme le focus au clavier, un attribut ARIA ou un bouton désactivé qui ne réagit pas au clic.

## Lancer les contrôles

1. L'agent lance `node ../outils/comparer.mjs --fiche <dossier de la fiche> --correspondance correspondances/<nom>.json --api <dossier de travail>/api-plugin.json --storybook <adresse> --ecarts-connus ecarts-connus/<nom>.json --sortie <dossier de travail>`. Le script contrôle les noms, la couverture, les valeurs et les design tokens, puis capture chaque variante dans Storybook. Pour un gros composant, `--filtre "hierarchy=primary"` limite le contrôle à une partie des variantes. Un fichier d'écarts connus absent compte comme une liste vide.
2. Il exporte les variantes de Figma par le bridge, comme le décrit la partie « Exporter les variantes de Figma » du [README des outils](../outils/README.md), avec le même filtre qu'à l'étape 1.
3. Il lance `node ../outils/diff-pixels.mjs --figma <dossier de travail>/figma --storybook <dossier de travail>/storybook --sortie <dossier de travail>`.
4. Il lance `node ../outils/comportement.mjs --controles controles/<nom>.json --storybook <adresse> --sortie <dossier de travail>`.

Avec deux correspondances, l'agent lance les étapes 1 à 3 une fois pour chacune, avec un filtre qui sépare leurs variantes, comme `--filtre "iconOnly=false"`.

## Lire le diff de pixels

Le fichier `diff.md` classe les variantes : d'abord celles dont la taille diffère, puis par pourcentage de pixels différents. Une taille différente signale presque toujours un vrai écart, comme une marge, un élément en trop ou un texte qui passe à la ligne.

Un pourcentage faible ne prouve rien. Figma et le navigateur ne lissent pas les polices de la même façon, ce qui crée de faux écarts. À l'inverse, un gris clair sur fond blanc peut cacher un vrai écart sous 1 %. L'agent ouvre donc les images de diff de chaque variante qui a un écart de taille ou plus de 0,5 % de pixels différents. Pour moins de vingt variantes, il les ouvre toutes. Il dit ce que montrent les zones colorées : une marge, une couleur, une taille, un élément en trop. Le designer juge ensuite le rendu, en regardant seulement ces zones.

## Trier les écarts

L'agent range chaque écart selon ce qui doit être corrigé.

| À corriger dans | Quand |
|---|---|
| Le code | Le code s'écarte de Figma et de la fiche, qui sont d'accord entre eux. |
| Figma | Le code suit la fiche, mais Figma s'en écarte. |
| La fiche | La fiche se trompe, ou ne dit pas ce que le code et Figma font tous les deux. |

Un trait que Figma trace par un fond peut être tracé par une bordure dans le code. Le rapport signale alors un écart de fond. Avant de conclure sur un écart de fond ou de bordure, l'agent lit le CSS de la story.

Un écart que le designer confirme comme voulu va dans `ecarts-connus/<nom>.json`, avec sa raison. Il ne ressortira plus aux recettes suivantes. L'agent ne décide jamais seul qu'un écart est voulu.

## Rendre compte

L'agent écrit un tableau des écarts prêt à coller en commentaire de la PR, du plus visible au moins visible, avec ces colonnes : variante, élément, attendu, obtenu, à corriger dans. Il ajoute en tête le nombre de variantes contrôlées et le nombre d'écarts par contrôle. Les écarts de design token qui gardent la même valeur se regroupent en une ligne. Le designer relit le tableau et le publie lui-même.

## Ce que la recette ne contrôle pas

- Les variantes et les propriétés sans équivalent dans le code, listées dans la correspondance avec leur raison.
- Les valeurs brutes de Figma, sans design token, et les ombres.
- Le comportement que le navigateur ne montre pas, comme une annonce de lecteur d'écran.
- Le code React lui-même : la recette regarde le rendu dans Storybook, pas la façon dont le composant est écrit.
