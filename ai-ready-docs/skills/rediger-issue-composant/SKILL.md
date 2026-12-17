---
name: rediger-issue-composant
description: Rédiger l'issue GitHub qui demande aux développeurs de Canopée de faire évoluer un composant, d'après sa fiche, son JSON et le Storybook actuel. L'agent compare Figma au code, liste ce qui change, signale ce qui casse l'existant, les dépendances et les critères de recette. À lancer quand la fiche est sur main et la librairie Figma publiée. Le designer ouvre l'issue lui-même.
---

# Rédiger l'issue d'un composant

Chaque nouvelle version d'un composant passe aux développeurs de Canopée par une issue GitHub. L'issue renvoie à la fiche du composant, faite d'un Markdown et d'un JSON, et décrit ce qui doit changer dans le code. Ce skill prépare cette issue. L'agent IA qui le suit compare le composant tel que Figma le décrit au composant tel que Storybook l'affiche. Il en tire la liste des changements, puis rédige l'issue. Le designer la relit et l'ouvre lui-même.

L'issue décrit le résultat attendu : propriétés, valeurs, design tokens, attributs d'accessibilité, comportement. Elle ne contient aucun code React et ne dit pas comment l'écrire. L'implémentation, le nommage des classes CSS et le découpage du travail reviennent aux développeurs.

Ce skill demande :
- un clone du repo AxaFrance/design-system, sur la branche où l'équipe fait évoluer la documentation, aujourd'hui `ai-ready-docs` ;
- Node.js et Chrome, avec `npm ci` lancé une fois dans le dossier [outils](../outils/) ;
- la ligne de commande `gh`, connectée à GitHub.

L'agent lance les commandes `node` depuis le dossier de ce skill, et les commandes `git` depuis la racine du clone. Il travaille dans un dossier hors du repo, le dossier de travail. Dans les commandes, `<Nom>` est le nom du composant dans Figma, `<NomDuCode>` son nom dans le code, donné par la rubrique Code de la fiche, et `<nom>` le nom du dossier de sa fiche, comme `switch`.

## Vérifier avant de commencer

L'agent s'arrête si l'un de ces points manque, et dit au designer lequel.

1. La fiche Markdown et le JSON de `main` sont identiques à ceux de la branche de travail. Après un `git fetch`, l'agent compare les commits de `main` et de la branche de travail, et non la copie de travail : `git diff origin/main @{upstream} -- ai-ready-docs/b2c/composants/<nom>/`, où `@{upstream}` désigne la branche de travail que suit le clone. La commande ne doit rien afficher, y compris pour le changelog du dossier. L'issue renvoie aux fichiers de `main`, qui doivent donc dire la même chose.
2. La librairie Figma est publiée avec cette version du composant. L'agent demande au designer de le confirmer.
3. Aucune issue ni PR ouverte ne traite déjà ce composant. L'agent cherche avec le nom de Figma, puis avec le nom du code : `gh issue list --repo AxaFrance/design-system --state open --search "<Nom> in:title" --json number,title,labels --jq '.[] | select(any(.labels[]; .name == "theme-distributeur") | not) | "#\(.number) \(.title)"'`. Le `--jq` écarte les issues du B2B, qui portent le label `theme-distributeur`. La même recherche avec `gh pr list` donne les PR. L'agent regarde aussi les fichiers des PR ouvertes, car une PR peut toucher au composant sans le citer dans son titre : `gh pr list --repo AxaFrance/design-system --state open --limit 200 --json number,title,files --jq '.[] | select(any(.files[]; .path | startswith("packages/canopee-react/src/prospect-client/<dossier>/"))) | "#\(.number) \(.title)"'`. Beaucoup de composants sont rangés plus bas que la racine de `prospect-client`, comme `Form/InputText` ou `List/ClickItem` : `<dossier>` est le dossier du composant dans le code. L'agent prend le dossier donné par le lien GitHub de la rubrique Code de la fiche, ou, si ce lien manque, le trouve avec `git ls-tree -d -r --name-only origin/main packages/canopee-react/src/prospect-client | grep "/<NomDuCode>$"`. Si une issue ou une PR existe, l'agent la lit et le dit au designer. L'issue ne reprend pas ce qu'une PR ouverte fait déjà, elle la cite.

## Lister ce qui change

Les changements viennent de deux sources : la comparaison entre Figma et Storybook, et la fiche elle-même. Certaines règles ne se voient pas dans une comparaison, comme un attribut d'accessibilité ou un comportement. Pour une évolution comme pour une création, l'issue liste tout l'écart actuel entre Figma et le code, et pas seulement ce que dit le changelog.

1. L'agent lit l'API du composant dans le code. Storybook la donne avec `node ../outils/lire-storybook.mjs --titre "Components/<NomDuCode>" --sortie <dossier de travail>/api.json`. Si ce titre n'existe pas, le script affiche les titres proches, et l'agent relance avec celui du composant. Storybook ne liste souvent qu'une partie des props : l'agent lit aussi le plugin Copilot de Canopée, sur `main`, avec `node ../outils/lire-plugin-copilot.mjs --ref origin/main --composant <NomDuCode> --sortie <dossier de travail>/api-plugin.json`. L'option `--composant` limite l'avertissement « aucune prop lue » au composant de l'issue. Quand le script avertit qu'il n'a lu aucune prop de ce composant, l'agent lit à la main la page du plugin que l'avertissement cite.
2. Il écrit le fichier de correspondance entre Figma et Storybook, au format décrit dans le [README des outils](../outils/README.md), d'après la rubrique Code de la fiche et le tableau de ses écarts. Si `../recetter-composant/correspondances/<nom>.json` existe, il le copie dans le dossier de travail et met la copie à jour. La clé `composant` est obligatoire quand le nom de Figma diffère de celui du code, comme Switch pour Toggle : sans elle, `--api` ne trouve pas le composant. Quand le CSS réagit à un élément intérieur, comme l'`input` caché d'un Toggle qui reçoit le focus, la clé `cibleEtat` donne le sélecteur de cet élément, pour que l'état forcé (hover, focus-visible, active) lui soit appliqué. Une propriété de Figma qui n'existe pas encore dans le code va dans `sansEquivalent`, avec la raison « Pas encore dans le code ». Ses valeurs autres que la valeur par défaut vont aussi dans `regles`, avec `absent`, comme `{ "quand": { "disabled": "true" }, "absent": "Pas encore dans le code : le composant n'a pas de prop disabled." }`. Sans cette règle, leurs variantes passent pour couvertes et sont mesurées sur un rendu par défaut.
3. Il lance la comparaison : `node ../outils/comparer.mjs --fiche <dossier de la fiche> --correspondance <fichier> --api <dossier de travail>/api-plugin.json --sortie <dossier de travail> --sans-captures`.
4. Il lit dans la fiche les rubriques Règles selon les propriétés, Comportement, Accessibilité, Décisions et Points ouverts. Il compare chaque règle au comportement de la story dans Storybook. Pour les règles que le navigateur peut vérifier (clavier, focus, attributs, rôles), il écrit des contrôles au format décrit dans le [README des outils](../outils/README.md) et les rejoue avec `node ../outils/comportement.mjs --controles <fichier> --sortie <dossier de travail>`. Un point ouvert de la fiche entre dans l'issue quand il décrit un écart entre Figma et le code. Un point encore à trancher n'y entre pas : l'agent le signale au designer.

Le Storybook par défaut est celui de `main`, le Storybook `next`. Il est publié à chaque push sur `main` (`.github/workflows/publish.yml`), alors que `latest` ne l'est qu'à une version stable. Il ne voit pas le travail des PR encore ouvertes : un écart déjà corrigé dans une PR ouverte n'entre pas dans l'issue.

Un trait peut être un fond dans Figma et une bordure dans le code. Le rapport signale alors un écart de fond. Une taille peut aussi différer à tort. Un alignement de texte (`textAlign`) peut différer sans effet visible, comme sur un texte d'une ligne dans un composant qui s'ajuste à son contenu. Avant de conclure sur un écart de fond, de bordure, de taille ou d'alignement, l'agent lit le CSS de la story et vérifie le rendu dans le navigateur.

## Ranger les changements

L'agent range chaque écart du rapport et chaque règle de la fiche dans une de ces catégories.

| Catégorie | Lignes du rapport | Ce que l'issue en fait |
|---|---|---|
| Ce qui n'existe que dans Figma ou dans la fiche : une propriété, une valeur, une variante, une règle | `sans-equivalent` avec la raison « Pas encore dans le code », `absent-du-code`, variantes sans équivalent | Un changement à développer |
| Une valeur ou un design token qui diffère | `valeur`, `token`, `valeur-en-dur` | Un changement à développer, regroupé par design token, ou par rôle (fonds, textes) quand chaque variante a son propre design token |
| Un nom qui diffère entre Figma et le code | `ok` avec un nom différent dans `props` | Une question au designer : demander le renommage dans le code, ou garder la correspondance de la fiche. Un libellé qui s'appelle `children` dans le code suit la convention de React : ce n'est pas une question de nom |
| Ce qui n'existe que dans le code | Arguments du code sans équivalent dans Figma | Une question au designer : demander le retrait, ou le garder hors de Figma |

Une prop citée par le plugin Copilot, mais absente de Storybook et du code, ne concerne pas le composant : l'agent la signale au designer comme une correction du plugin. Les lignes `non-controle` ne sont pas comparées au code. L'agent vérifie leurs valeurs dans le navigateur avant d'en tirer un changement. Une valeur brute en pixels pour une marge, un espacement entre éléments (`gap`) ou un arrondi est comparée au CSS, et ne tombe pas dans cette catégorie.

L'agent pose les questions au designer une par une, avec une recommandation. Il ne décide pas à sa place d'un renommage ou d'un retrait.

## Signaler ce qui casse l'existant

Un changement casse l'existant quand un projet qui utilise le composant doit modifier son code : une propriété ou une valeur retirée ou renommée, une valeur par défaut qui change, un rôle ARIA qui change. Les tests des projets cherchent souvent un composant par son rôle, et un rôle différent les fait échouer. Une couleur ou une marge alignée sur Figma change le rendu, mais ne demande rien aux projets : elle ne casse pas l'existant. L'issue regroupe les changements qui cassent l'existant dans une partie à part, et reçoit alors le label `breaking-change`. Ces changements ne comptent pas dans la liste « Le composant évolue sur N points » : ils figurent seulement dans leur partie. Le guide de migration de la prochaine version majeure de Canopée les reprendra.

## Lister les dépendances

1. L'agent lance `node ../outils/dependances.mjs --composant <Nom>`. Les noms sont ceux de Figma. Un nom qui commence par `_` désigne un sous-composant. Quand le composant de l'issue utilise un sous-composant, ce n'est pas une dépendance. Quand un sous-composant utilise le composant de l'issue, l'agent relance le script sur ce sous-composant pour trouver son parent, puis l'issue cite ce parent avec son nom dans le code.
2. Il cherche aussi le nom du composant dans le code : `git grep -lw "<NomDuCode>" origin/main -- packages/canopee-react/src/prospect-client`. Le code peut l'utiliser ailleurs que Figma. Un asset, comme une icône, n'a ni fiche ni issue : il ne compte pas comme dépendance.
3. Pour chaque composant que celui-ci utilise, il cherche son issue avec `gh issue list --repo AxaFrance/design-system --state all --search "<Nom> in:title"`. Si cette issue est encore ouverte, l'issue du composant le dit dans sa partie Dépendances, avec la phrase du modèle.
4. Il liste les composants qui utilisent celui-ci, avec leur nom dans le code. Les développeurs les vérifient après le changement.

## Rédiger l'issue

L'agent suit le [modèle d'issue](modele-issue.md) et l'écrit dans `<dossier de travail>/issue.md`. Le fichier commence par le titre, le type, les labels et les assignés, puis donne le corps de l'issue, à copier tel quel. L'agent suit ces règles :
- le titre est `<Nom> <version>`, par exemple « Divider 1.0.0 », sans autre détail ;
- l'issue a le type Task ;
- elle porte les labels `theme-client` et `theme-prospect` tant que le code garde les deux thèmes B2C, ce que l'agent vérifie en cherchant les fichiers `<NomDuCode>LF` et `<NomDuCode>Apollo` dans le dossier du composant du code, et `breaking-change` si un changement casse l'existant ;
- l'identifiant GitHub du designer est celui du compte connecté à `gh`, donné par `gh api user --jq .login`, sauf avis contraire du designer ;
- le designer donne l'identifiant GitHub du développeur référent de Canopée, pour l'assigner avec lui et le mentionner ;
- elle renvoie à la fiche et au JSON sur `main`, et à chaque PR ouverte qui traite déjà une partie du composant ;
- chaque changement tient en une ou deux phrases, avec la propriété, la valeur ou le nom CSS du design token, comme `--color-gray-200`. Ce nom reprend celui de la variable Figma, avec des tirets à la place des « / » et `--` devant : `color/gray/200` donne `--color-gray-200`. Un style de texte se cite par son nom Figma, comme `label/2/semibold`, sans nom CSS inventé. L'issue ne renvoie à aucune branche du code pour les design tokens ;
- elle reprend tels quels les critères de recette du modèle, puis mentionne le développeur référent.

L'agent présente l'issue au designer. Il lui propose aussi de remplacer le fichier de correspondance du repo par la copie mise à jour. Le designer relit l'issue et l'ouvre lui-même.
