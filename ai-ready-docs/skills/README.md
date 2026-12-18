# Skills

Un skill est une consigne qu'un agent IA suit pour faire une tâche de l'équipe design system. Chaque dossier contient un fichier `SKILL.md`, que Claude Code et GitHub Copilot savent lire, et les fichiers dont il a besoin. Les skills sont listés dans l'ordre où un composant passe par eux. Pour lancer un skill, la personne donne à l'agent le chemin de son fichier `SKILL.md`, par exemple « Suis ai-ready-docs/skills/tester-fiche/SKILL.md sur la fiche Button ».

| Skill | Ce que fait l'agent | Quand le lancer |
|---|---|---|
| [controler-composant-figma](controler-composant-figma/SKILL.md) | Il contrôle un composant Figma et toutes ses instances : calques, liens aux propriétés, couleurs, surcharges. | Après chaque modification d'un composant dans Figma |
| [brouillon-fiche](brouillon-fiche/SKILL.md) | Il prépare la fiche d'un nouveau composant ou template, et pose au designer les questions de conception une par une. | Quand le composant est prêt dans Figma |
| [tester-fiche](tester-fiche/SKILL.md) | Il pose des demandes de développeurs à des IA qui ne voient que la fiche, et relève ce que la fiche ne dit pas. | Après l'écriture ou la modification d'une fiche |
| [verifier-coherence-composant](verifier-coherence-composant/SKILL.md) | Il vérifie que la documentation d'un composant est cohérente : Figma, fiche, JSON, règles, autres fiches et code. | Après chaque modification d'un composant ou de sa fiche |
| [verifier-coherence-canopee](verifier-coherence-canopee/SKILL.md) | Il vérifie que la librairie Figma, les fiches et les règles disent la même chose. | Après une série de modifications, avant de publier |
| [rediger-issue-composant](rediger-issue-composant/SKILL.md) | Il compare Figma au code actuel, et rédige l'issue qui demande aux développeurs de faire évoluer le composant. | Quand la fiche est sur main et la librairie publiée |
| [recetter-composant](recetter-composant/SKILL.md) | Il compare le composant développé à Figma et à la fiche : noms, variantes, valeurs, design tokens, rendu, clavier. | Quand une PR livre un composant |

Le dossier [outils](outils/) contient les scripts communs à plusieurs skills, et leur mode d'emploi.

Les skills ont été testés avec Claude Code. GitHub Copilot lit le même format, mais les résultats n'y ont pas encore été vérifiés.
