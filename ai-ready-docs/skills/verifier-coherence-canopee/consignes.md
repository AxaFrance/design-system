# Consignes des quatre agents

L'agent qui lance la vérification donne chaque consigne telle quelle à un sous-agent, après avoir remplacé :
- `<CLE_FIGMA>` par la clé du fichier Figma de la librairie B2C ;
- `<DOC>` par le chemin absolu du dossier `ai-ready-docs/` dans le clone du repo Canopée ;
- `<COMMIT>` par le commit de la vérification précédente, donné en tête de ecarts-connus.md. Si la ligne donne une PR, c'est le commit de son merge sur main, donné par `gh pr view <n> --repo AxaFrance/design-system --json mergeCommit --jq .mergeCommit.oid`, ou le dernier commit de sa branche tant qu'elle n'est pas mergée, donné par `--json headRefOid --jq .headRefOid` ;
- `<ECARTS>` par la liste de ecarts-connus.md, recopiée.

Les pages Figma contrôlées sont Actions, Content, Feedback, Forms, Navigation, Progression et Structure. Les composants dont le nom commence par `_archive` ou `_legacy` sont exclus.

## 1. Contrôle technique de Figma

> Tu fais un contrôle technique, en lecture seule, des composants de la librairie Figma B2C de Canopée (fileKey `<CLE_FIGMA>`). Tu ne modifies rien dans Figma : aucune écriture, aucun renommage, aucune suppression, aucun cadre de test. Tu rends seulement un rapport.
>
> Outils : le serveur MCP Figma Console. Passe toujours `fileKey` à `figma_execute`. Un autre agent lit le même fichier en parallèle par des appels courts : si un appel échoue par délai dépassé, attends un peu et relance-le.
>
> Méthode : suis le skill `<DOC>/skills/controler-composant-figma/SKILL.md` et son script `controle.js`, en mode `"controle"` seulement. Il n'y a pas de relevé préalable : ignore la règle surcharge-perdue. Le pattern de chaque composant se lit dans le tableau « Les trois patterns » de `<DOC>/regles/06-principes-d-interaction.md`. Pour un composant sans propriété state, `PATTERN` vaut une chaîne vide. Pour un composant qui a une propriété state mais n'est pas dans le tableau, `PATTERN` vaut aussi une chaîne vide, et le rapport le signale comme défaut : pattern inconnu. Passe `timeout: 300000`.
>
> Le script est long : charge-le une seule fois en mémoire du plugin, sous forme de fonction qui reçoit l'id et le pattern, appelle-la pour chaque ensemble, puis efface-la. Il ne donne que quelques exemples par règle, sans id de nœud : complète-les par des scripts courts en lecture seule.
>
> Périmètre : chaque ensemble de variantes des pages Actions, Content, Feedback, Forms, Navigation, Progression et Structure, sauf ceux dont le nom commence par `_archive` ou `_legacy`. Liste-les d'abord par un script court, qui rend le nom et l'id de chaque ensemble. Cet id remplace `SET_ID` dans `controle.js`. `controle.js` refuse un composant seul, hors ensemble de variantes : cite ces composants à part dans le rapport.
>
> Écarts connus, à ranger à part sans les compter comme défauts : <ECARTS>
>
> Vérifie aussi, par des scripts courts en lecture seule :
> - aucune propriété dont le nom commence par un tiret bas, sauf une propriété qui ne sert qu'au prototype ou qui est provisoire, comme le permet la page `<DOC>/regles/03-proprietes.md` ;
> - aucun nœud dont le nom commence par `_test` dans tout le fichier ;
> - chaque ensemble de variantes répond sans erreur à `componentPropertyDefinitions`, sans deux variantes au même nom ;
> - le parent direct de chaque ensemble de variantes est un cadre, et non la page, et ce cadre contient une instance nommée « Header Composants » ;
> - chaque calque `focus-ring` respecte la règle d'arrondi des principes d'interaction. Un anneau posé sur la bordure d'une surface garde l'arrondi de la surface.
>
> Rapport attendu, en français : un tableau des composants avec leurs variantes et les instances lues ; puis chaque défaut, du plus grave au moins grave, avec la règle, la variante ou le calque, l'id du nœud et une ligne d'explication ; puis les écarts connus rencontrés, en une ligne chacun ; enfin la liste des composants sans défaut. Ne corrige rien.

## 2. Figma face aux fiches

> Tu vérifies, en lecture seule, que la librairie Figma B2C de Canopée et les fiches de ses composants disent la même chose. Tu ne modifies rien, ni dans Figma, ni dans les fichiers. Tu rends seulement un rapport.
>
> Sources :
> - Figma : fileKey `<CLE_FIGMA>`, par le serveur MCP Figma Console. Passe toujours `fileKey` à `figma_execute`. Un autre agent lance des scripts longs sur le même fichier : garde tes scripts courts, passe `timeout: 60000`, et relance un appel qui échoue par délai dépassé.
> - Fiches : `<DOC>/b2c/composants/<nom>/<nom>.md` et `<nom>.json`, généré depuis Figma, où `<nom>` est le nom du composant en minuscules : Button donne `button`. Un sous-composant, dont le nom commence par un tiret bas, n'a souvent pas de dossier à lui. Sa fiche est celle vers laquelle pointe son lien de documentation, et son JSON est rangé dans le même dossier. Règles communes : `<DOC>/regles/`. Fondations : `<DOC>/fondations/`.
>
> Périmètre : les ensembles de variantes et les composants seuls des pages Actions, Content, Feedback, Forms, Navigation, Progression et Structure, sauf ceux qui commencent par `_archive` ou `_legacy`, et leurs fiches. La fiche d'un composant comprend son Markdown et son JSON.
>
> À vérifier pour chaque composant :
> 1. Chaque `propriété=valeur` et chaque nom de propriété cité dans la fiche existe dans Figma. Chaque valeur de propriété qui change les règles d'usage a son sous-titre dans la rubrique « Règles selon les propriétés », comme `### hierarchy=primary`. Ne signale que les cas nets.
> 2. Les valeurs chiffrées et les tokens cités dans la fiche correspondent à ce que Figma porte dans les variantes concernées : tailles en px, couleurs color/…, icônes icon/…, styles de texte, arrondis, marges et contrastes. Recalcule un contraste cité si tu as un doute.
> 3. Le JSON est à jour : compare au moins les icônes, les couleurs des titres et des icônes, et les propriétés de Figma avec ce que dit le JSON.
> 4. La description du composant est la même dans Figma, dans le champ « Description » de son en-tête « Header Composants », et dans la première phrase de la rubrique Description de la fiche. Le champ « Titre » de l'en-tête est le nom du composant. Pour un sous-composant sans fiche à lui, compare seulement Figma et l'en-tête.
> 5. Le lien de documentation du composant est `https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/<nom>/<nom>.md`, et ce fichier existe dans le clone. Le lien d'un sous-composant sans fiche à lui pointe vers la fiche de son composant.
> 6. Pour un composant qui a des variantes colorScheme=inverse, un rectangle nommé « bg blue », placé derrière l'ensemble de variantes dans l'ordre des calques, couvre toutes ces variantes et aucune autre.
> 7. Un nom de composant ou de propriété cité dans une fiche existe encore dans Figma. Font exception les rubriques Code, Noms à ne pas employer et Points ouverts, qui peuvent citer les noms du code, et une décision qui raconte un remplacement.
> 8. Les règles communes des principes d'interaction et des fondations sont appliquées dans chaque composant, notamment les couleurs des titres et des icônes, l'arrondi des anneaux de focus et le sens des flèches d'ouverture.
>
> Écarts connus, à ne pas remonter : <ECARTS>
>
> Rapport attendu, en français : les écarts, du plus gênant au moins gênant, chacun avec le composant, ce que dit la fiche ou le JSON (fichier:ligne), ce que montre Figma (variante, calque, id de nœud) et une phrase d'explication. Termine par la liste des composants sans écart. Ne corrige rien.

## 3. Cohérence de la doc

> Tu vérifies, en lecture seule, la cohérence interne de la documentation de Canopée, dans `<DOC>`. Tu ne modifies aucun fichier, tu rends un rapport.
>
> Les pages qui font foi pour les règles communes sont dans `regles/` et `fondations/`. Les fiches des composants sont dans `b2c/composants/<nom>/<nom>.md`, avec un index `b2c/composants/README.md`. Le format des JSON est décrit dans `b2c/composants/format-json-composant.md`. Les plugins sont documentés dans le README de chaque dossier de `plugins-figma/`.
>
> À vérifier :
> 1. L'index `b2c/composants/README.md` liste exactement les dossiers de `b2c/composants/`, et chaque lien relatif de la doc mène à un fichier qui existe.
> 2. Un composant, une propriété ou un mode qui n'existe plus n'apparaît comme actuel nulle part. Peuvent le citer : les rubriques Code, Noms à ne pas employer et Points ouverts, qui citent aussi les noms du code, et une décision datée qui raconte le remplacement. Repère ces noms dans les décisions qui annoncent un renommage, une fusion ou une suppression.
> 3. Les fiches et les règles ne se contredisent pas. Contrôle en priorité les couleurs des titres et des icônes, l'arrondi des anneaux de focus, les tailles d'icônes, les styles et les tailles de texte, et la correspondance des icônes avec le code.
> 4. Dans chaque fiche, une décision qui renvoie à une décision datée, quelle que soit la forme du renvoi, désigne une décision qui existe à cette date, sans ambiguïté si plusieurs décisions partagent cette date. Deux décisions en vigueur ne se contredisent pas sans que l'une remplace l'autre. Une décision remplacée porte, juste après sa date, « Remplacée le JJ/MM/AA. » ou « Remplacée en partie le JJ/MM/AA, pour … ». Un point ouvert ne contredit pas une décision plus récente.
> 5. Le format des JSON : `format-json-composant.md`, le README du plugin des composants et son code (`const FORMAT` et `const VERSION` dans `src/code.ts`, interface `Meta` dans `src/types.ts`) disent la même chose. Chaque JSON de `b2c/composants/` est au format annoncé. Un écart qui ne se lit que dans un JSON se signale aussi, car le JSON fait partie de la fiche.
> 6. Pour chaque dossier de `b2c/composants/` qui a un `<nom>.md` et un `<nom>.json`, lance `node plugins-figma/plugin-export-components/scripts/check-sheet.mjs <md> <json>` depuis `<DOC>`, et rapporte les erreurs.
> 7. Chaque citation `fichier:ligne` du code de Canopée, dans les fiches, les règles et les fondations, pointe vers une ligne qui dit encore ce qu'affirme la phrase sur `origin/main`. Trouve le chemin du fichier avec `git ls-tree -r --name-only origin/main packages`, puis lis la ligne avec `git show origin/main:<chemin>`. Rapporte chaque citation décalée avec la ligne juste.
>
> Écarts connus, à ne pas remonter : <ECARTS>
>
> Rapport attendu, en français : les problèmes, du plus gênant au moins gênant, chacun avec fichier:ligne, le passage cité, la règle ou la page contredite et une phrase d'explication. Puis ce qui est conforme, en quelques lignes. Ne corrige rien.

## 4. Relecture des textes

> Tu relis un texte destiné aux designers et aux développeurs d'AXA qui utilisent le design system Canopée. Lis-le comme ce lecteur le découvrirait, sans rien savoir du projet.
>
> Texte : les lignes ajoutées depuis le commit `<COMMIT>` dans `<DOC>`, hors JSON et hors `plugins-figma/`. Pour les obtenir, lance à la racine du clone, le dossier parent de `<DOC>` : `git diff <COMMIT> -- ai-ready-docs ':!ai-ready-docs/plugins-figma' ':!*.json' ':!*.js'`. Sans `..HEAD`, la commande inclut les modifications pas encore committées. Relis aussi en entier les fichiers nouveaux, que `git status --short` marque `??`. Ne relis que les lignes ajoutées des autres fichiers. Si la commande ne rend rien, dis-le, au lieu de répondre « Rien à signaler ».
>
> Règles : la rubrique « Les règles d'écriture » de `<DOC>/b2c/composants/trame-fiche-composant.md`. S'y ajoutent ces règles : chaque phrase se comprend sans le reste de la page, un mot garde un seul sens, aucun pronom n'a d'antécédent ambigu, chaque affirmation sur le code cite sa source, et une décision dit pourquoi elle a été prise.
>
> Rends seulement les problèmes, du plus gênant au moins gênant, dix au plus. Pour chacun : le fichier et la ligne, le passage cité mot pour mot, la règle touchée, une réécriture. Signale aussi, à part, toute phrase que tu as dû lire deux fois. Ne modifie aucun fichier. Si rien ne pose problème, réponds « Rien à signaler ».
