# Versionner un composant

Chaque composant de Canopée a son propre numéro de version, sous la forme X.Y.Z. Ce numéro est purement design. Il porte sur le composant dans Figma et sur sa fiche, sans lien avec le versionnement du code de Canopée. Il monte seulement quand le composant lui-même change. Une nouvelle version de Canopée ou d'un autre composant ne le modifie pas, sauf celle d'un sous-composant qui n'a pas de Markdown à lui. Il indique à tout le monde l'ampleur de chaque changement.

Un template est un assemblage de composants de Canopée. Son numéro de version suit les mêmes règles que celui d'un composant, et il a sa propre fiche et son propre changelog. Ce numéro monte quand l'assemblage change, pas quand un composant assemblé change.

## Où lire la version

Chaque composant a une fiche en deux parties : un Markdown qui dit quand et comment l'utiliser, et un JSON généré depuis Figma qui décrit ses propriétés et son rendu. La version figure en tête des deux fichiers, à côté du nom du composant, par exemple « Button 1.0.0 ». Un sous-composant qui ne sert qu'à un seul composant n'a pas de Markdown à lui. Son JSON est rangé dans le dossier de ce composant, et le Markdown de ce composant porte ses règles. Ses évolutions comptent comme celles de ce composant.

## Majeure, mineure, patch

| Niveau | Ce qui le déclenche | Exemple |
|---|---|---|
| Majeure : X.0.0 | La création d'un composant, ou sa refonte complète | Un nouveau composant en 1.0.0, ou un composant repensé de zéro en 2.0.0 |
| Mineure : 1.0.0 devient 1.1.0 | Un changement de propriétés, de calques ou de variantes | Une nouvelle valeur de taille |
| Patch : 1.0.0 devient 1.0.1 | Un design token du composant qui change, ou un texte modifié dans sa fiche Markdown | Une autre couleur au survol |

À chaque export, le plugin de Canopée compare le composant à sa version précédente et propose une mineure ou un patch. Pour une refonte complète, le designer coche lui-même la case « Refonte complète ».

Dans le détail, ces changements donnent une version mineure :

- une propriété ou une valeur ajoutée ;
- une propriété ou une valeur retirée ou renommée ;
- une valeur par défaut qui change ;
- un nouvel ordre des propriétés ;
- un calque ajouté, retiré, renommé ou déplacé dans le composant ;
- une combinaison de variantes ajoutée ou retirée ;
- un calque masqué ou affiché par défaut ;
- un réglage d'un composant imbriqué qui change, comme sa variante ou son texte.

Dans le détail, ces changements donnent un patch :

- une couleur, une marge, un style de texte ou un design token qui change ;
- un Markdown modifié sans changement dans Figma…

Ces changements ne modifient pas la version :

- des variantes déplacées dans la page Figma ;
- le nom du fichier Figma et les clés internes de Figma, par exemple après un export depuis une autre librairie ;
- les numéros de version reportés dans le Markdown ;
- une nouvelle version de Canopée, qui change seulement la version du code et la version requise des design tokens ;
- la version du plugin ou du format du JSON ;
- les défauts signalés dans le JSON.

## La version de Canopée requise

En tête du Markdown, une ligne indique la version minimale de Canopée dont le composant a besoin. Exemple : « Utilise les design tokens de Canopée 2.0.0 ou d'une version plus récente. » Quand le composant utilise un design token absent de toutes les versions publiées, la ligne devient « Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée. » Le plugin la calcule à chaque export, à partir des versions publiées sur GitHub. Dans un projet qui utilise une version plus ancienne de Canopée, certains design tokens du composant risquent de manquer.

## La version du code

Le JSON donne aussi la version de Canopée en production au moment de l'export, dans le champ codeVersion. Dans le code, tous les composants portent la version globale de Canopée : si Canopée publie la 3.0.0, tous les composants passent en 3.0.0 côté code. Les deux numéros se lisent côte à côte. Par exemple, le JSON de Button peut porter la version 1.0.0 et la version du code 3.0.0 : Button 1.0.0 a été exporté quand Canopée 3.0.0 était en production.

La version du code ne dit pas si le code suit déjà la version design du composant. Le tableau des écarts entre Figma et le code, dans la fiche, le dit.

Après chaque version publiée de Canopée, l'équipe design system réexporte tous les JSON. La version du code et la version requise des design tokens restent ainsi à jour.

## Exporter un composant modifié

Un designer de l'équipe design system qui modifie un composant suit ces étapes.

1. Il modifie le composant dans la librairie Figma de Canopée.
2. Il génère le JSON avec le plugin « Canopée, composants ». Le plugin compare le composant à la dernière version enregistrée, et indique si le changement donne une version mineure ou un patch.
3. Si le composant a changé depuis le dernier export, le plugin demande si la dernière version a déjà été publiée dans la librairie Figma.
   - Version déjà publiée : le designer répond « Oui », et le composant passe à la version suivante.
   - Version pas encore publiée : il répond « Non », et le composant garde son numéro.

   Une version est publiée quand la librairie Figma de Canopée a été publiée avec cette version du composant.
4. Pour deux cas spécifiques, que le plugin ne détecte pas seul, le designer coche une case.
   - « Refonte complète » : le composant passe à la version majeure suivante.
   - « Fiche md modifiée » : si seul le Markdown a changé, le composant passe au patch suivant.
5. Le designer télécharge ou copie le JSON, puis télécharge le changelog depuis l'onglet « Changelog ».
6. Le plugin écrit la version dans le JSON. Le designer la reporte lui-même dans le titre du Markdown, avec la version de Canopée requise dans la ligne d'en-tête.

## Le changelog

Chaque composant a un fichier de changelog à son nom, par exemple button-changelog.md, dans le même dossier que son Markdown et son JSON. Ce fichier liste toutes les versions du composant, de la plus récente à la plus ancienne. Le plugin le génère à chaque export : personne ne le rédige à la main. Un sous-composant sans Markdown à lui n'a pas de changelog : ses changements entrent dans celui du composant qui l'utilise. Quand le designer exporte un sous-composant seul, le plugin propose aussi un changelog. Le designer ne le publie pas dans le repo Canopée.

Chaque version y a une entrée, datée du jour de son premier export. Ses changements sont rangés en trois rubriques : Ajouté, Modifié et Retiré. Exemple :

```
## 1.1.0 - 04/11/26

### Ajouté
- Propriété size, valeurs ajoutées : medium, small
```

Quand seul le Markdown a changé, l'entrée tient en une ligne : « Fiche Markdown modifiée ». Si la dernière version n'a pas encore été publiée dans la librairie Figma, le composant garde son numéro. Le plugin réécrit alors l'entrée de cette version, au lieu d'en créer une nouvelle, et garde sa date.
