# Stepper 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le Stepper informe l'utilisateur de l'avancement de son parcours, pour qu'il estime le temps restant. Il affiche le titre de l'étape en cours, sa position dans le parcours, une ProgressBar par étape et un HelperText facultatif.

## Quand l'utiliser

### À utiliser pour

- Découper un parcours long en étapes distinctes, comme une souscription, un devis ou une déclaration.
- Montrer à l'utilisateur où il en est, en haut de chaque étape du parcours.

### À ne pas utiliser pour

- Un parcours qui ne se découpe pas en étapes distinctes : ne rien ajouter.
- Suivre une seule tâche, comme l'envoi d'un fichier : prendre ProgressBar.
- Naviguer d'une étape à l'autre : Non documenté.

## Règles selon les propriétés

### titleLevel=1

Le titre de l'étape est le titre principal de la page.

### titleLevel=2

Le titre de l'étape est un titre de niveau 2, sous le titre de la page.

### showMessage=true

Un HelperText sous les barres, neutre et sans icône par défaut. Il donne une aide qui vaut pour toute l'étape, comme « Sauf mention du contraire, tous les champs sont obligatoires. » Il peut aussi confirmer l'étape précédente.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Les textes utilisent la version mobile de leur style, et les blocs se resserrent.

## Exemples

- Deuxième étape d'un devis en quatre étapes, à moitié remplie : quatre barres, réglées avec stepsCount, et dans le Heading, le titre « Vos coordonnées » et le sous-titre « Étape 2 sur 4 ».
- Première étape d'une souscription, quand le titre de l'étape est le titre de la page : titleLevel=1, et dans le Heading, le titre « Votre besoin » et le sous-titre « Étape 1 sur 3 ».
- Étape avec des champs obligatoires : showMessage=true, message « Sauf mention du contraire, tous les champs sont obligatoires. »

## Interdits

- Faire démarrer le Stepper ailleurs qu'à l'étape 1.
- Afficher une barre de l'étape en cours à moins de 10 %.
- Afficher le pourcentage d'une barre.
- Déplacer le Stepper ailleurs que sous le Header, au-dessus du contenu de l'étape.
- Modifier localement la taille, l'espacement ou les couleurs du Stepper, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.
- Une erreur ou un avertissement sur le formulaire de l'étape, dans le message du Stepper : prendre une Alert, au-dessus du formulaire.

## Contenu

- Un Heading, qui porte le titre de l'étape, obligatoire, et sa position dans le parcours, dans son sous-titre. Le designer règle ses textes dans le panneau des propriétés du Stepper, et le Stepper règle son niveau avec titleLevel. Le Tag, l'icône et la description du Heading sont masqués par défaut.
- Masquer le sous-titre du Heading est à éviter, sauf quand un autre texte de la page donne la position dans le parcours : aucun lecteur d'écran ne la lirait.
- Un HelperText, facultatif, affiché par showMessage.
- Une ProgressBar par étape. stepsCount règle leur nombre, de 2 à 8, et un _StepperProgress les réunit ([_stepperprogress.json](_stepperprogress.json)).

## Rédaction

- **Titre.** Court, il dit la tâche de l'étape. Exemple : « Informations personnelles », « Mode de paiement ».
- **Sous-titre.** La position de l'étape, sous la forme « Étape X sur Y ».

## Comportement

- Les barres des étapes passées sont pleines, et les suivantes sont vides. La page fait avancer la barre de l'étape en cours à mesure que l'utilisateur la remplit.
- Quand l'étape change, les barres se remplissent ou se vident l'une après l'autre, avec une animation.
- Le Stepper ne réagit ni au clic ni au clavier.
- Dans une maquette, le Stepper se pose en Fill container, car il prend la largeur de son conteneur dans le code.

## Accessibilité

Un élément `<div>`. Le titre est une balise de titre HTML, `<h1>` ou `<h2>` selon titleLevel, et le Heading suit l'accessibilité de sa fiche.

- Les barres forment une liste ordonnée `<ol>`, avec une barre `<progress>` dans chaque `<li>`. Toute la liste est masquée aux lecteurs d'écran avec `aria-hidden`, et ne s'atteint pas avec la touche Tab.
- Le titre et le sous-titre annoncent la progression. Exemple : « Étape 2 sur 4 ».
- Le texte contraste avec le fond à 4,5:1 au moins (WCAG).
- Le message suit les règles de HelperText : seul un message d'erreur apparu après une action de l'utilisateur porte `role="alert"`.
- L'annonce d'un changement d'étape aux lecteurs d'écran : Non documenté.

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-stepper--stepper).

Code source : [dossier Stepper sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Stepper).

Les barres viennent de ProgressBarGroup : [dossier ProgressBarGroup sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/ProgressBarGroup), et [page ProgressBarGroup du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/11-progress.md#progressbargroup).

Détail de l'implémentation : [page Stepper du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/10-navigation.md#stepper).

Cette fiche sur GitHub : [stepper.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/stepper/stepper.md).

Import :

```tsx
import { Stepper } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<Stepper
  nbSteps={4}
  currentStep={1}
  currentStepProgress={50}
  currentTitle="Vos coordonnées"
  currentSubtitle="Étape 2 sur 4"
  helper="Sauf mention du contraire, tous les champs sont obligatoires."
/>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| Le titre du Heading | `currentTitle` |
| Le sous-titre du Heading | `currentSubtitle` |
| L'icône du Heading | `icon` et `iconProps` |
| Le HelperText, affiché par showMessage | `helper` pour une aide, ou `message` et `messageType` |
| Les barres, un _StepperProgress | `ProgressBarGroup`, affiché par Stepper |
| Le nombre de barres, réglé dans le _StepperProgress | `nbSteps`, transmis à `stepsCount` de `ProgressBarGroup` |
| La valeur de chaque barre | `currentStep` et `currentStepProgress` |
| titleLevel | `titleLevel`, de 1 à 4 dans le code |

Dans le code, `currentStep` compte les étapes à partir de 0. Utilisé seul, `ProgressBarGroup` a 4 barres par défaut (`ProgressBarGroupCommon.tsx:21`), contre 2 dans Figma, et un `max` que Stepper ne transmet pas. `currentStepProgress` va de 0 à 100 et vaut 0 par défaut : sans lui, la barre de l'étape en cours reste vide. `messageType` vaut `success` par défaut, et `titleLevel` vaut 2.

breakpoint n'a pas d'équivalent dans le code. Une media query change les textes et les espacements à partir de 1024 px.

Sans équivalent dans Figma : les attributs de `<div>`, sauf `role`, `title` et `tabIndex`. `className` s'applique à la liste des barres, pas au `<div>` du Stepper.

## Noms à ne pas employer

Barre d'étapes, fil d'étapes, progression du parcours.

Ces noms désignent Stepper. Le seul nom à employer est Stepper.

## Décisions

- **1.0.0 - 16/11/26.** Les barres sont un sous-composant, _StepperProgress, qui suit la règle des sous-composants : le composant construit, puis l'élément. Il s'appelait _Progress_Bar_Group, et sa propriété Step est devenue stepsCount. Dans le code, c'est ProgressBarGroup.
- **1.0.0 - 16/11/26.** Dans Figma, les thèmes prospect et client partagent un seul _StepperProgress, celui du thème prospect, car leurs deux versions avaient le même rendu.
- **1.0.0 - 17/11/26.** Remplacée le 10/12/26. Le Stepper garde ses deux thèmes, prospect et client, car leurs espacements diffèrent, comme dans le code.
- **1.0.0 - 17/11/26.** Le Stepper n'a qu'un texte sous les barres, un HelperText neutre et sans icône par défaut, qui porte l'aide comme le message. L'ancien texte d'aide gris disparaît.
- **1.0.0 - 17/11/26.** Remplacée le 15/12/26. Le Stepper n'a pas d'icône devant son titre. Le code retirera la sienne quand il suivra ce composant.
- **1.0.0 - 01/12/26.** Remplacée le 15/12/26. Le sous-titre est en color/gray/900. Le titre est en color/gray/900 en titleLevel=1, et en color/blue/700 en titleLevel=2, comme tout titre en heading/h2, par exception à la règle des couleurs.
- **1.0.0 - 01/12/26.** Toute la liste des barres est masquée aux lecteurs d'écran, et non chaque barre. Une liste nommée mais vide ferait entendre « liste » sans contenu, puis le titre une seconde fois.
- **1.0.0 - 02/12/26.** Le sous-titre affiche « Étape 1 sur 8 » par défaut, un exemple de son format, comme « Page 1 sur 7 » dans la Pagination.
- **1.0.0 - 02/12/26.** Remplacée en partie le 15/12/26, pour la place et le style du sous-titre. Le sous-titre garde le nom subtitle, proche de `currentSubtitle` dans le code. Il dit pourtant la position dans le parcours, comme « Étape 2 sur 4 », et ne complète pas le titre. Il se place donc au-dessus du titre, en label/2/regular, le style des textes courts d'interface.
- **1.0.0 - 10/12/26.** Canopée ne garde que le thème prospect. La propriété _theme et les variantes client sont supprimées, et les instances passent sur les variantes prospect. Cette décision remplace celle du 17/11/26 sur les deux thèmes.
- **1.0.0 - 11/12/26.** En titleLevel=2, le titre passe de color/blue/700 à color/gray/900, comme en titleLevel=1. color/blue/700 est réservé aux éléments qui se cliquent, et seul le site vitrine axa.fr le garde pour ses titres en heading/h2. Pour la couleur du titre, cette décision remplace celle du 01/12/26.
- **1.0.0 - 15/12/26.** Le titre et la position de l'étape passent par un Heading, comme dans le code (`StepperCommon.tsx:55`). Le sous-titre se place donc sous le titre, en color/gray/600, au lieu d'être au-dessus, en label/2/regular et color/gray/900. Le Heading permet aussi une icône, que le code accepte (`StepperCommon.tsx:19`). Cette décision remplace celles du 17/11/26 sur l'icône, du 01/12/26 sur la couleur du sous-titre et du 02/12/26 sur sa place. Le sous-titre garde « Étape 1 sur 8 » par défaut.

## Points ouverts

- **Niveaux de titre.** Le code accepte titleLevel de 1 à 4, Figma seulement 1 et 2. En attendant : 1 ou 2.
- **Niveau de titre par défaut.** titleLevel vaut 1 par défaut dans Figma et 2 dans le code. En attendant : régler titleLevel sur chaque Stepper.
- **Changement d'étape non annoncé.** Quand l'étape change, rien ne l'annonce aux lecteurs d'écran. La position n'est lue que dans le sous-titre, s'il est affiché. En attendant : signaler.
- **Navigation entre les étapes.** Le composant qui permet de passer d'une étape à l'autre n'est pas désigné. En attendant : signaler.
- **Aide et message dans le code.** Le code affiche l'aide (`helper`) et le message (`message`) dans deux éléments séparés, l'un sous l'autre, et le message y est un succès par défaut. Figma n'en garde qu'un, le HelperText, neutre par défaut. En attendant : un seul des deux à la fois.
- **Plugin Copilot.** Ses pages Stepper et ProgressBarGroup comptent les étapes à partir de 1, alors que le code compte à partir de 0. La page ProgressBarGroup et son Storybook le présentent aussi comme utilisable seul, sans Stepper. En attendant : la fiche fait foi.
- **Ancienne documentation.** Une page de l'ancienne documentation du B2C décrit une navigation au clavier d'étape en étape, alors que le Stepper n'est pas interactif. En attendant : la fiche fait foi.
- **Couleur du titre dans le code.** Le Heading du code met les titres de niveau 1 et 2 en `--blue-1000` (`HeadingApollo.css:11`, `HeadingApollo.css:19`), alors que Figma les met en color/gray/900. En attendant : signaler.
- **Tag dans le Stepper.** Figma permet d'afficher le Tag du Heading dans un Stepper, alors que le code ne lui passe pas de Tag (`StepperCommon.tsx:55`). En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
