---
name: verifier-coherence-canopee
description: Vérifier que Canopée est cohérent d'un bout à l'autre, dans la librairie Figma B2C comme dans sa documentation : composants et instances, fiches Markdown et JSON, règles et fondations. Quatre agents en lecture seule contrôlent Figma, comparent Figma aux fiches, vérifient la doc et relisent les textes récents. À lancer après une série de modifications, avant d'exporter les JSON et de publier.
---

# Vérifier la cohérence de Canopée

Une modification de Canopée touche souvent plusieurs endroits à la fois : un composant dans Figma, ses instances, sa fiche, son JSON, les règles communes et les fiches qui le citent. Ce skill vérifie que tous ces endroits disent la même chose. L'agent IA qui le suit lance quatre agents en parallèle, qui lisent sans rien modifier. Il trie ensuite ce qu'ils signalent, et le corrige avec le designer qui a demandé la vérification. Après la modification d'un seul composant, le skill [verifier-coherence-composant](../verifier-coherence-composant/SKILL.md) vérifie ce composant et tout ce qui le cite, plus vite.

Ce skill demande :
- Figma Desktop, avec le fichier de la librairie B2C au premier plan ;
- le serveur MCP Figma Console, branché sur l'agent IA, qui lui permet de lire Figma, et son plugin Desktop Bridge, ouvert dans le fichier, qui exécute le code que l'agent envoie. Les deux s'installent depuis https://github.com/southleft/figma-console-mcp ;
- un clone du repo AxaFrance/design-system, sur la branche où l'équipe fait évoluer la documentation, aujourd'hui `ai-ready-docs` ;
- un agent IA qui sait lancer des sous-agents, comme Claude Code.

## Lancer la vérification

1. L'agent note la clé du fichier Figma de la librairie B2C, la suite de caractères qui suit `/design/` dans son URL.
2. Il note aussi le commit de la vérification précédente, en tête de [ecarts-connus.md](ecarts-connus.md), et le commit actuel, donné par `git rev-parse --short HEAD`.
3. Il lit ecarts-connus.md. Ces écarts sont voulus, ou déjà notés en point ouvert : les agents ne les signalent pas.
4. Il lance en parallèle les quatre agents de [consignes.md](consignes.md), en remplaçant les quatre valeurs listées en tête de consignes.md. Chaque agent reçoit sa consigne seule, sans le contexte de la conversation.
5. Il attend les quatre rapports. Le contrôle technique de Figma prend le plus de temps, souvent une dizaine de minutes.

## Les quatre agents

| Agent | Ce qu'il vérifie |
|---|---|
| Contrôle technique de Figma | Chaque composant et ses instances, avec le skill [controler-composant-figma](../controler-composant-figma/SKILL.md), puis quelques points sur tout le fichier. |
| Figma face aux fiches | Les propriétés, valeurs, couleurs, tailles et icônes citées dans les fiches, le JSON et la description de chaque composant. |
| Cohérence de la doc | L'index, les liens, les anciens noms, les contradictions entre fiches et règles, les renvois d'une décision vers celle qu'elle remplace, le format JSON et les citations du code. |
| Relecture des textes | Les lignes écrites depuis la vérification précédente. |

Figma n'exécute qu'un script à la fois. Le contrôle technique lance des scripts longs : l'agent qui compare Figma aux fiches garde donc ses appels courts, et relance un appel qui échoue par délai dépassé.

## Trier les résultats

L'agent range chaque point signalé dans une de ces trois catégories.
- Une correction sans choix de conception, comme une phrase fausse, un lien cassé, un calque dont le nom ne suit pas la nomenclature ou un JSON en retard. L'agent la fait, puis la signale en une ligne.
- Un écart que le designer confirme comme voulu. L'agent l'ajoute à ecarts-connus.md, avec la raison donnée par le designer.
- Un choix de conception, comme une couleur, une icône, une taille, un nom de composant ou de propriété, ou une règle. L'agent le présente au designer, un point à la fois, avec une recommandation, et attend son accord pour l'appliquer.

Une correction dans Figma suit la [nomenclature](../../regles/) et les [principes d'interaction](../../regles/06-principes-d-interaction.md). Une correction de fiche suit la [trame des fiches](../../b2c/composants/trame-fiche-composant.md). L'agent écrit chaque choix de conception dans la rubrique Décisions de la fiche, avec la version du composant, la date et la raison donnée par le designer.

## Terminer

1. L'agent réexporte le JSON de chaque composant modifié, avec l'export groupé décrit dans le [README du plugin « Canopée, composants »](../../plugins-figma/plugin-export-components/README.md).
2. Dans `plugins-figma/plugin-export-components/`, il lance `node scripts/check-sheet.mjs <fiche.md> <fiche.json>` pour chaque fiche touchée, et corrige jusqu'à zéro erreur. Si la vérification a touché `regles/` ou `fondations/`, il lance aussi `npm ci` puis `npm test` dans le dossier de chaque plugin, car les deux plugins lisent ces pages.
3. Il remplace la ligne « Dernière vérification » de ecarts-connus.md par la date du jour et le commit noté à l'étape 2 du lancement. La vérification suivante relira donc aussi les corrections de celle-ci. Quand la branche de travail part vers main dans une PR mergée en squash, ce commit disparaîtra : la ligne donne alors le numéro de la PR à sa place.
4. Il committe. Le designer colle ensuite chaque fiche et chaque JSON modifiés dans le bloc de spec du composant : les cartes Markdown et JSON posées à côté du composant, dans sa page Figma.
