# EditoLayout 1.0.0

Version des design tokens : Non documenté.

## Description
Template de page. EditoLayout présente les contenus généraux de l'espace client qui ne relèvent pas d'un autre template de page.

## Quand l'utiliser

### À utiliser pour
Mettre en page du contenu éditorial, des informations, une FAQ ou d'autres données dans l'espace client.

### À ne pas utiliser pour
- La page d'accueil de l'espace client : prendre [DashboardLayout](./dashboardlayout.md).
- Un formulaire dans une étape de parcours : prendre [FormLayout](./formlayout.md).
- Le résultat d'un parcours terminé ou interrompu : prendre [ExitLayout](./exitlayout.md).

## Règles selon les propriétés
Le nom de la propriété qui distingue les variantes est non documenté.

### Full
Sur desktop, la zone de contenu occupe les 12 colonnes de la grille.

### Light
Sur desktop, la zone de contenu occupe 8 colonnes, avec 2 colonnes de chaque côté.

## Exemples
- Page d'informations avec la variante Full.
- FAQ avec la variante Light.

## Interdits
Non documenté.

## Composition
La page suit cet ordre :

| Élément | Présence | Nombre maximal |
|---|---|---|
| Header de type default | Requis | 1 |
| Button tertiary de taille medium « Retour », avec une flèche à gauche | Facultatif, sous le Header | 1 |
| Heading de niveau H1 | Requis, en début de contenu | 1 |
| Blocs de contenu | Libres | Non documenté |
| Footer | Requis | 1 |

La variante du Footer est libre.

## Rédaction
Le Button de retour porte le libellé « Retour ». Il n'y a pas de règle de rédaction spécifique au Heading.

## Comportement
Sur mobile et tablette, les variantes Full et Light occupent toute la largeur de la grille. Les blocs s'empilent de haut en bas. Les breakpoints existants de Canopée s'appliquent.

Espacements :
- Entre le Header et le Button de retour : 24 px.
- Entre le Button de retour et le Heading : 16 px. Sans Button de retour, l'espacement entre le Header et le Heading est de 24 px.
- Entre les blocs : 48 px sur desktop et tablette, 40 px sur mobile.
- Entre les sous-blocs d'un même bloc : 24 px.
- Entre les éléments d'un même sous-bloc : 16 px.
- Entre le contenu et le Footer : au minimum 80 px.

Le Footer reste en bas de l'écran lorsque le contenu est court. Si le contenu dépasse la hauteur de l'écran, le Footer se place après celui-ci, sans le recouvrir.

## Accessibilité
Le Heading en début de contenu est de niveau H1. Respecter la hiérarchie des titres H1, H2 et H3 ; plusieurs H2 ou H3 sont possibles. Les autres règles d'accessibilité propres à ce template sont non documentées.

## Code
EditoLayout n'a pas encore d'implémentation. Les composants à assembler, les imports et un exemple d'assemblage restent à documenter.

Référence : [Maquette Figma EditoLayout](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9e?node-id=41779-191305&t=PPGI7SmOQPvBqhdk-11).

## Noms à ne pas employer
Aucun.

## Décisions
Aucun.

## Points ouverts
- La version de la fiche et la version des design tokens restent à confirmer en l'absence de JSON du template. En attendant : signaler.
- Le nom de la propriété des variantes reste à définir. En attendant : utiliser les noms Full et Light sans inventer de nom technique pour la propriété.
- Le JSON du template reste à documenter. En attendant : signaler.
- Les types de blocs, leur nombre maximal et les éventuels interdits restent à préciser. En attendant : signaler.
- La destination, l'alignement et les conditions de présence du Button de retour restent à préciser. En attendant : signaler.
- Les règles d'accessibilité autres que la hiérarchie des titres restent à préciser. En attendant : signaler.
- L'implémentation et l'exemple d'assemblage restent à documenter. En attendant : signaler.

## Pour l'IA qui lit cette fiche
Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
