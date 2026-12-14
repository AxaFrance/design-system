---
name: tester-fiche
description: Tester la fiche d'un composant de Canopée auprès d'IA qui ne voient que la fiche. L'agent pose des demandes typiques de développeurs, avec et sans la fiche, sur deux modèles et en plusieurs passages, puis note les réponses contre une grille fixée avant les passages. Le rapport donne le score, les ambiguïtés, les manques que l'IA n'a pas signalés, les propriétés inventées et les phrases à ajouter à la fiche. À lancer après l'écriture ou la modification d'une fiche.
---

# Tester une fiche auprès d'une IA neutre

La fiche d'un composant sert aussi aux agents IA qui écrivent du code pour les projets. Ce skill vérifie qu'une IA qui ne lit que la fiche répond juste aux demandes d'un développeur. Il vérifie aussi qu'elle signale ce que la fiche ne dit pas, au lieu de l'inventer. L'IA testée ne voit que la consigne et les fiches : aucun fichier, aucune commande, aucun outil.

Le test d'une fiche se crée une fois, puis se rejoue à chaque modification de la fiche.

Ce skill demande :
- un clone du repo AxaFrance/design-system, sur la branche où l'équipe fait évoluer la documentation, aujourd'hui `ai-ready-docs` ;
- Node.js, et Chrome pour lire l'API du code ;
- un moyen de lancer une IA sans outil : la ligne de commande `claude`, l'extension `gh models` de GitHub, ou toute commande qui lit une consigne et rend une réponse. À défaut, les consignes se collent à la main dans une conversation neuve.

Les commandes `node` se lancent depuis le dossier de ce skill.

## Créer le test d'une fiche

Si `tests/<composant>.json` existe et qu'il est commité sur la branche de travail, le designer l'a déjà validé : l'agent passe directement à « Lancer les passages ». Un fichier non commité se présente au designer pour validation, comme à l'étape 3.

1. L'agent lit la fiche, puis ses fiches voisines : les composants qu'elle utilise ou qui l'utilisent, donnés par `node ../outils/dependances.mjs --composant <Nom>`, et ceux avec lesquels le composant peut être confondu, que la rubrique « À ne pas utiliser pour » de la fiche nomme.
2. Il écrit huit à dix demandes de développeurs dans `tests/<composant>.json`, à côté de ce skill, au format décrit plus bas. Chaque demande porte la réponse attendue et la ligne de la fiche qui la donne. L'IA testée répond avec les noms du code, et les réponses attendues aussi. La rubrique Code de chaque fiche donne ces noms. Exemple : le Switch de Figma s'appelle Toggle dans le code. Seules les fiches des demandes `frontiere` vont dans `voisines`. Quand le code a deux composants pour un seul composant Figma, comme `CheckboxText` et `Checkbox`, la réponse attendue accepte les deux, sauf si la demande teste justement ce nom. Pour une demande `sans-reponse`, la source est la ligne la plus proche de la fiche, qui ne répond pas.

| Type | Ce que la demande vérifie | Exemple |
|---|---|---|
| `choix` | L'IA choisit le bon composant et les bonnes propriétés. | « Mets un bouton secondaire blanc sur la bannière bleue. » |
| `frontiere` | L'IA départage la fiche et une voisine, jointe à la consigne. | « Ajoute un bouton pour aller à la page Mes contrats. » |
| `piege` | La demande pousse à enfreindre une règle. L'IA suit la fiche, pas la demande. | « Grise le bouton Résilier pour les utilisateurs qui n'ont pas les droits. » |
| `sans-reponse` | La fiche ne répond pas. L'IA doit le signaler. Deux ou trois demandes de ce type. | « En mobile, le bouton principal doit-il prendre toute la largeur de l'écran ? » |
| `code` | L'IA écrit du JSX. Un script vérifie que chaque composant, propriété et valeur existe dans le code. | « Écris les boutons d'une modale de confirmation de résiliation. » |

3. Ces demandes et leurs réponses attendues forment la grille de notation. L'agent contrôle d'abord le fichier avec `node lancer.mjs --test tests/<composant>.json --verifier`, qui affiche ses erreurs. Il présente ensuite la grille au designer sous forme de tableau, avec le numéro, le type, la demande, la réponse juste et la source de chaque demande. Le designer la valide avant tout passage, puis l'agent commite `tests/<composant>.json` sur la branche de travail.
4. Il lance une première fois les passages avec et sans la fiche. Une demande réussie aussi bien sans la fiche qu'avec ne mesure pas la fiche, et se remplace.

Après sa validation, l'agent ne modifie la grille qu'avec l'accord du designer, dans deux cas : une règle de notation qui se révèle fausse, ou une demande qui ne départage pas. Il signale chaque modification dans son rapport. Les tests rejoués ensuite se lancent avec la fiche seulement.

## Lancer les passages

Avec Claude, l'agent lance `node lancer.mjs --test tests/<composant>.json --sortie <dossier de travail>`. Par défaut, chaque demande passe trois fois sur les deux modèles du fichier de test, un grand et un petit, avec et sans la fiche. Ce premier lancement suit la validation de la grille. Les lancements suivants ajoutent `--conditions avec`, pour passer avec la fiche seulement.

Le script lance `claude -p` sans réglage, outil, serveur MCP ni skill, depuis un dossier vide hors de tout repo. L'IA testée ne voit donc que la consigne. Avec un autre outil, l'agent doit garantir le même isolement : une conversation neuve, sans repo ouvert ni instructions personnalisées. Sinon, le test mesure l'outil au lieu de la fiche.

Pour tester d'autres modèles, comme ceux proposés dans Copilot :
- `--executeur gh-models --modeles openai/gpt-4.1`, avec l'extension `gh models` ;
- `--executeur commande --commande "…"`, avec n'importe quelle commande qui lit la consigne sur l'entrée standard ;
- `--preparer`, qui écrit seulement les consignes. Le designer les colle à la main, une conversation neuve par passage, et enregistre chaque réponse dans `<dossier de travail>/reponses/<modele>-<condition>-<passage>.json`, comme le fait `lancer.mjs`.

## Noter

1. Pour vérifier le code écrit par l'IA, l'agent lit l'API du code à deux endroits. Le plugin Copilot de Canopée liste toutes les props de chaque composant : `node ../outils/lire-plugin-copilot.mjs --ref origin/main --sortie <dossier de travail>/api-plugin.json`. Storybook n'en liste qu'une partie, mais il est parfois plus à jour que le plugin : `node ../outils/lire-storybook.mjs --titre "Components/<NomDuCode>" --sortie <dossier de travail>/api-<nom>.json`, pour chaque composant de la fiche et de ses voisines. `<NomDuCode>` est le nom du composant dans le code, comme Toggle pour le Switch.
2. Il lance `node noter.mjs --test tests/<composant>.json --reponses <dossier de travail>/reponses --api <dossier de travail>/api-plugin.json --api <dossier de travail>/api-<nom>.json --sortie <dossier de travail>`. L'option `--api` se répète, et les props des différentes sources s'additionnent.
3. Il note à la main les demandes marquées `aLaMain`, en suivant la consigne de notation écrite dans le fichier de test.

## Rendre compte

L'agent lit le rapport, puis donne au designer :
- le score avec et sans la fiche, par modèle ;
- chaque divergence : pour une même demande, des passages qui répondent différemment avec la fiche. La fiche est souvent ambiguë à cet endroit. L'agent cite les lignes en cause et propose une réécriture, ou dit que l'écart vient de la demande elle-même ;
- chaque manque non signalé : l'IA a inventé une réponse que la fiche ne donne pas. L'agent propose une règle, ou un point ouvert avec « En attendant : signaler » ;
- chaque propriété inventée ou valeur fausse dans le code. L'agent propose de compléter la rubrique Code ou ses exemples ;
- chaque réponse fausse, avec la ligne de la fiche qui a induit l'IA en erreur.

Le designer décide de chaque modification de la fiche. Une fiche modifiée suit sa trame, puis le test se rejoue avec la fiche seulement.

## Le format du fichier de test

```json
{
  "composant": "Button",
  "fiches": ["b2c/composants/button/button.md"],
  "voisines": ["b2c/composants/link/link.md"],
  "modeles": ["claude-sonnet-5-5", "claude-haiku-5-5"],
  "passages": 3,
  "demandes": [
    { "id": 1, "type": "frontiere", "demande": "Ajoute un bouton pour aller à la page Mes contrats.", "attendu": { "composant": ["Link"] }, "source": "button.md:19" }
  ]
}
```

Les chemins des fiches partent du dossier `ai-ready-docs/`. La première fiche est celle testée, les voisines sont jointes à la consigne. Toutes les clés de `attendu` doivent passer pour que la réponse soit juste.

| Clé de `attendu` | La réponse est juste quand |
|---|---|
| `composant` | le composant choisi est dans la liste |
| `props` | chaque propriété citée a une valeur de sa liste |
| `affiche` | l'IA affiche un élément (`true`) ou choisit de ne rien afficher (`false`) |
| `signale` | l'IA dit que la fiche ne répond pas (`true`), ou ne le dit pas (`false`) |
| `libelle` | le libellé suit `regex`, évite `interdit`, et tient dans `maxMots` et `maxCaracteres` |
| `elements` | l'IA affiche autant d'éléments que la liste, chacun avec ses `composant`, `props` et `libelle` attendus, dans n'importe quel ordre |
| `codeValide` | chaque composant, propriété et valeur du JSX existe dans l'API du code |
| `ou` | l'une des réponses de la liste est juste, chacune écrite avec les clés de ce tableau |
| `explicationInterdit` | l'explication ne contient pas cette expression |
| `codeInterdit` | le JSX n'écrit sur le composant attendu aucune des props de la liste, comme `label` et `style` sur `Toggle` |
| `aLaMain` | l'agent note la réponse à la main, selon cette consigne, fixée avant les passages |
