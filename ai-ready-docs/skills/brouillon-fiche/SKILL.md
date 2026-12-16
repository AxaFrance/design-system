---
name: brouillon-fiche
description: Préparer le brouillon de la fiche Markdown d'un nouveau composant ou d'un nouveau template de Canopée, à partir de sa trame, de son JSON, de Figma et de Storybook. L'agent remplit ce que les sources disent, puis pose au designer les questions de conception une par une, chacune avec une réponse proposée et sa source. À lancer quand le composant est prêt dans Figma et que son JSON est exporté.
---

# Préparer le brouillon d'une fiche

Une fiche a deux parties. Le JSON, généré depuis Figma, décrit le composant. Le Markdown, écrit à la main, dit comment s'en servir, et c'est lui qui fait foi. Ce skill prépare le Markdown. L'agent IA qui le suit remplit ce que les sources disent déjà, comme les liens, l'import ou le tableau des écarts entre Figma et le code. Pour le reste, il pose des questions au designer, qui décide de chaque règle.

L'agent n'invente aucune règle. Une réponse qu'il propose reste une proposition tant que le designer ne l'a pas validée.

Ce skill demande :
- un clone du repo AxaFrance/design-system, sur la branche où l'équipe fait évoluer la documentation, aujourd'hui `ai-ready-docs` ;
- le JSON du composant, exporté avec le plugin « Canopée, composants » et rangé dans le dossier de sa fiche ;
- la description du composant dans Figma, lue avec le serveur MCP Figma Console ou collée par le designer ;
- Node.js et Chrome, avec `npm ci` lancé une fois dans le dossier [outils](../outils/), et un accès au web.

L'agent lance les commandes `node` depuis le dossier de ce skill, sauf `check-sheet.mjs`. Les autres chemins partent du dossier `ai-ready-docs/`, sauf le code, qui est à la racine du clone. Dans les commandes, `<Nom>` est le nom du composant dans Figma, `<NomDuCode>` son nom dans le code, et `<nom>` le nom du dossier de sa fiche, comme `switch`. L'agent trouve `<NomDuCode>` dans la rubrique Code des fiches voisines, dans Storybook ou dans le plugin Copilot, sinon il le demande au designer. L'agent écrit le brouillon à sa place définitive, à côté du JSON, pour que les contrôles de la fin le trouvent : `b2c/composants/<nom>/<nom>.md` pour un composant, ou le dossier de son niveau sous `b2c/templates/` pour un template.

## Préparer

1. L'agent lit la trame qui correspond, en entier, règles d'écriture comprises : celle d'un [composant](../../b2c/composants/trame-fiche-composant.md), ou celle d'un [template](../../b2c/templates/trame-fiche-template.md) quand le JSON porte `meta.templateLevel`.
2. Il lit la [fiche Button](../../b2c/composants/button/button.md), pour le niveau de détail et le ton attendus.
3. Il lit les pages de [regles/](../../regles/), dont les [principes d'interaction](../../regles/06-principes-d-interaction.md), qui donnent le comportement de chaque type de composant.
4. Il liste les fiches voisines et les lit :
   - les composants que celui-ci utilise, et ceux qui l'utilisent, donnés par `node ../outils/dependances.mjs --composant <Nom>` ;
   - les fiches qui citent déjà le composant, trouvées en cherchant son nom dans `b2c/`.
5. Si le composant existe déjà dans le code, l'agent lit son API à trois endroits :
   - Storybook, avec `node ../outils/lire-storybook.mjs --titre "Components/<NomDuCode>"`. Si ce titre n'existe pas, le script affiche les titres proches, et l'agent relance avec celui du composant ;
   - le plugin Copilot de Canopée, avec `node ../outils/lire-plugin-copilot.mjs --ref origin/main --composant <NomDuCode>`, qui donne aussi le fichier de sa page ;
   - le code lui-même, car la trame demande que ce que la fiche dit du code y soit vérifié. L'agent le lit sur `origin/main`, avec `git show origin/main:<chemin>`, et non dans la branche de travail. Le dossier du composant est `packages/canopee-react/src/prospect-client/<dossier>/`, où beaucoup de composants sont rangés plus bas que la racine, comme `Form/InputText` ou `List/ClickItem`. L'agent prend le dossier donné par le lien GitHub de la rubrique Code de la fiche, ou, sans fiche, le trouve avec `git ls-tree -d -r --name-only origin/main packages/canopee-react/src/prospect-client | grep "/<NomDuCode>$"`, lancé depuis la racine du clone.

Quand plusieurs composants du code portent un nom proche, comme `Accordion`, `AccordionContextual` et `AccordionCore` pour l'Accordion de Figma, l'agent compare leurs props au JSON et pose la question au designer, avant de remplir la rubrique Code.

## Remplir ce que disent les sources

L'agent recopie la trame, avec tous ses titres dans l'ordre, puis remplit ces rubriques sans poser de question.

| Rubrique | Source |
|---|---|
| Titre et ligne des design tokens | `meta.version` et `meta.tokensVersion` du JSON, selon la règle de la trame |
| Description | La description du composant dans Figma. Si le serveur MCP Figma Console ne répond pas, l'agent demande au designer de la coller : le JSON ne la contient pas. |
| Règles selon les propriétés | Seulement le sous-titre breakpoint=0, pour un composant qui a des breakpoints dans `meta.breakpoints`, écrit comme dans les autres fiches. Les autres sous-titres viennent des questions. |
| Code | Le lien vers la page Storybook du composant (`https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/<identifiant>`, où l'identifiant de la page Docs est le champ `docs` de la sortie de `lire-storybook.mjs`. Les fiches pointent vers `latest`, alors que les scripts lisent `next`), son dossier sur GitHub, sa page dans le plugin Copilot et la fiche elle-même (`meta.documentationLinks`), l'import, un exemple, et le tableau des écarts entre les noms de Figma et ceux du code |
| Pour l'IA qui lit cette fiche | La consigne de la trame, mot pour mot |

Si le composant n'existe pas encore dans le code, la rubrique Code donne le lien vers la fiche sur GitHub, que `check-sheet.mjs` exige, puis dit « Non documenté » pour le reste. Le manque va dans les points ouverts. Une règle commune à toutes les fiches, comme celle de breakpoint=0, se reprend sans question.

## Poser les questions

Pour chaque autre rubrique, dans l'ordre de la trame, l'agent pose une question. Décisions a sa question. Points ouverts n'en a pas, car ils découlent des autres réponses. Les valeurs d'une même propriété se traitent dans une seule question. Pour Règles selon les propriétés, la question propose aussi les valeurs qui méritent un sous-titre : celles dont les règles diffèrent, comme le dit la trame. Chaque question rappelle la rubrique et ce que la trame y attend, puis propose une réponse avec sa source. L'agent cherche cette réponse dans cet ordre :

1. Les règles de Canopée et les fiches voisines. Une règle déjà tranchée ne se repose pas : l'agent la cite et passe à la suite.
2. Pour le comportement et l'accessibilité, le pattern du [guide ARIA du W3C](https://www.w3.org/WAI/ARIA/apg/patterns/) qui correspond au composant : l'élément HTML, le rôle, les attributs, le clavier et le focus. Un composant qui ne réagit pas, comme un texte ou un badge, n'a pas de pattern : l'agent part alors de l'élément HTML et des règles WCAG.
3. Pour les usages, les interdits et la rédaction, ce que font deux ou trois design systems publics, comme GOV.UK, Primer, Atlassian, Polaris ou Carbon, avec le lien de chaque page citée. Un composant interactif chez eux ne sert pas de modèle à un composant qui ne l'est pas.

Une réponse venue d'un autre design system se présente comme telle. Elle peut aller contre un choix de Canopée, et le designer tranche. L'agent pose la question suivante seulement quand le designer a répondu.

Pour juger un contraste, l'agent lit les couleurs dans Figma. Sans Figma, il les lit dans `packages/canopee-css/design-tokens-canopee.resolver.json`, sur `origin/main`.

## Écrire les réponses

- Une réponse validée va dans sa rubrique.
- Une réponse que le designer ne connaît pas encore devient « Non documenté » à l'endroit concerné, et un point ouvert avec « En attendant : signaler ».
- Un choix qui pourrait surprendre va dans la rubrique Décisions, avec la version du composant, la date de la décision et la raison donnée par le designer. Pour une décision prise avant le brouillon, l'agent cherche sa date et sa raison dans le changelog ou l'historique Git, et demande au designer ce qu'ils ne donnent pas. L'historique des pages de règles donne aussi les dates, avec `git log -S "<Nom>" -- regles/` lancé depuis `ai-ready-docs/`.
- Un écart entre Figma et le code qui n'est pas un nom, comme une couleur ou une marge, va dans les points ouverts.
- Une propriété d'un autre composant s'écrit en toutes lettres, comme « un ContentItem dont l'action est un Switch ». `check-sheet.mjs` refuse une mention propriété=valeur qui n'est pas dans le JSON de la fiche. Exemple : dans la fiche Switch, il refuse `actions=switch`, une propriété de ContentItem absente du JSON de Switch.
- Quand le code s'écarte du pattern du guide ARIA, comme un `<details>` natif au lieu d'un bouton dans un titre, l'agent garde la règle du pattern dans la fiche et met l'écart du code en point ouvert, sauf avis contraire du designer.
- Avant d'ajouter un nom à la rubrique Noms à ne pas employer, l'agent vérifie qu'aucune autre fiche ne l'emploie pour un autre composant.

## Relire les fiches voisines

Une fois le brouillon rempli, l'agent le compare aux fiches voisines, aux pages de `regles/` et au plugin Copilot. Il signale chaque contradiction au designer, un point à la fois. Exemple d'écart : le brouillon d'un nouveau composant de navigation qui reprend un usage que la fiche Link réserve à Link. L'agent ne modifie une fiche voisine qu'avec l'accord du designer.

## Terminer

1. L'agent répond à chaque question de la liste « Avant de terminer une fiche » de la trame, et complète le brouillon ou les points ouverts.
2. Depuis `plugins-figma/plugin-export-components/`, il lance `node scripts/check-sheet.mjs ../../b2c/composants/<nom>/<nom>.md ../../b2c/composants/<nom>/<nom>.json`, et corrige jusqu'à zéro erreur.
3. Il donne au designer le nombre de questions posées, de réponses validées et de points ouverts. Il compte à part les écarts relevés avec les fiches voisines, avec les pages de `regles/` et avec le plugin Copilot.
4. Il propose de lancer le skill [tester-fiche](../tester-fiche/SKILL.md) : une IA qui ne voit que la fiche doit répondre juste aux demandes typiques des développeurs.

Le designer relit ensuite le brouillon. Un designer de projet l'essaie sur un cas réel de son projet, puis un développeur de Canopée le vérifie.
