# Dialog 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le Dialog affiche un contenu ou une question dans une fenêtre qui s'ouvre par-dessus l'écran. En type=default, un en-tête porte le titre et la croix, un slot reçoit le contenu, et jusqu'à trois Button portent les actions. En type=confirmation, le titre pose une question, la description en donne la conséquence, et deux Button portent les réponses.

## Quand l'utiliser

### À utiliser pour

- Un contenu qui demande l'attention de l'utilisateur avant qu'il reprenne sa tâche, sans quitter la page : type=default. Exemple : le détail d'une garantie, ou un court formulaire pour modifier une adresse.
- Faire confirmer une action difficile ou impossible à annuler, avant de la lancer : type=confirmation. Exemple : supprimer un document, ou quitter un parcours sans enregistrer.

### À ne pas utiliser pour

- Un message qui ne bloque pas l'utilisateur : prendre Alert.
- Un contenu qui reste dans la page, que l'utilisateur affiche ou masque : prendre Accordion.
- Un parcours en plusieurs étapes : prendre une page, avec Stepper.
- Une action facile à annuler : pas de type=confirmation, l'action se fait directement.

## Règles selon les propriétés

### scrollable=true

Le contenu dépasse la hauteur de la fenêtre. Le slot défile, une barre de défilement s'affiche, et un trait sépare le contenu des Button. Le header et les Button restent visibles. Cette valeur n'existe qu'en type=default.

### type=default

La fenêtre à contenu libre, et la valeur par défaut. L'en-tête porte le titre, la croix, et au besoin un sous-titre et une icône. Le slot children reçoit le contenu, et jusqu'à trois Button portent les actions.

### type=confirmation

Une question courte, avec deux réponses. La fenêtre n'a ni croix, ni icône, ni sous-titre, ni slot : un titre, une description et deux Button. En desktop, ses marges sont plus serrées qu'en type=default. Elle reste centrée en mobile.

### breakpoint=0

Sur un écran de moins de 1024 px de large. En type=default, la fenêtre prend toute la largeur de l'écran et se pose en bas. En type=confirmation, elle reste centrée, à 24 px des bords de l'écran. Dans les deux types, les Button restent sur une ligne et se partagent la largeur, comme dans le code.

### showTertiaryButton=true

Une troisième action, moins importante que les deux autres, placée à leur gauche. Cette propriété n'existe qu'en type=default.

### showSecondaryButton=false

Le Button secondary est masqué. Pour un Dialog qui ne fait que donner une information : un seul Button primary « Fermer ». En type=confirmation, les deux Button sont toujours affichés.

### showPrimaryButton=false

Le Button primary est masqué. Un Dialog sans Button primary : Non documenté. En type=confirmation, les deux Button sont toujours affichés.

## Exemples

- Détail d'une garantie : type=default, un Heading avec le titre « Assistance 0 km », le sous-titre « Incluse dans votre formule » et une icône de Fondations, un texte dans children, showSecondaryButton=false, Button primary « Fermer ».
- Modification d'une adresse : type=default, un Heading avec le titre « Modifier votre adresse », sans sous-titre ni icône, un TextInput dans children, Button secondary « Annuler » et Button primary « Enregistrer ».
- Conditions à lire : type=default, un Heading avec le titre « Conditions générales », sans sous-titre ni icône, scrollable=true, le texte des conditions dans children, showSecondaryButton=false, Button primary « Fermer ». L'utilisateur accepte ensuite les conditions en cochant une Checkbox posée dans la page.
- Suppression d'un document : type=confirmation, le titre « Supprimer ce document ? », description « Le document sera supprimé de votre espace, sans retour possible. », Button secondary « Annuler » et Button primary « Supprimer le document ».
- Sortie d'un parcours : type=confirmation, le titre « Quitter la souscription ? », description « Les informations saisies ne seront pas enregistrées. », Button secondary « Rester » et Button primary « Quitter la souscription ».

## Interdits

- Un Dialog ouvert par-dessus un autre Dialog du même type.
- Des Button posés dans children pour remplacer ceux du bas.
- Changer la hierarchy, le colorScheme ou la size des Button du Dialog.
- Modifier localement la taille, l'espacement ou les couleurs du Dialog, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- type=default : un Heading de niveau 2, qui porte le titre, obligatoire, et au besoin un sous-titre et une icône de Fondations. Le designer les règle dans le panneau des propriétés du Dialog, où le Heading est exposé. Son Tag et sa description restent masqués.
- type=default : une croix, toujours présente, un Button à icône seule.
- type=default : un Divider entre l'en-tête et le corps.
- type=default : un slot children, pour n'importe quel contenu, comme un texte, des champs ou une liste.
- type=default : trois Button au plus, du moins important au plus important de gauche à droite, tertiary, secondary, puis primary.
- type=confirmation : un titre, dans le Heading, et une description d'une ou deux phrases, obligatoires. Le Heading n'y affiche ni sous-titre ni icône.
- type=confirmation : deux Button, obligatoires. À gauche, le Button secondary renonce. À droite, le Button primary confirme.

## Rédaction

- Le titre dit le sujet ou l'action en quelques mots, sans point final. Exemple : « Modifier votre adresse ».
- En type=confirmation, le titre pose la question en quelques mots, et finit par un point d'interrogation. Exemple : « Supprimer ce document ? ».
- En type=confirmation, la description dit ce qui se passe si l'utilisateur confirme, surtout ce qui ne pourra pas être annulé.
- Les libellés des Button suivent la rubrique Rédaction de la fiche Button, qui a une règle pour les Dialog. En type=confirmation, le Button primary répond au titre par un verbe : « Supprimer le document » pour « Supprimer ce document ? », jamais « Oui » ni « OK ».

## Comportement

- Le Dialog s'ouvre après une action de l'utilisateur, comme un clic sur un Button. En type=confirmation, il s'ouvre avant que l'action soit faite.
- Il assombrit l'écran et bloque le reste de l'interface jusqu'à sa fermeture.
- En type=default, la croix, la touche Échap et un clic hors de la fenêtre le ferment. Un Button primary ou secondary le ferme une fois son action faite.
- En type=confirmation, le Button secondary et la touche Échap le ferment sans faire l'action. Le Button primary fait l'action, puis le ferme. Un clic hors de la fenêtre ne le ferme pas, pour éviter une réponse par erreur.
- L'effet du Button tertiary, et ce que fait le Dialog quand l'action du Button primary charge ou échoue : Non documenté.
- Un clic hors de la fenêtre pendant une saisie dans un formulaire : Non documenté.

## Accessibilité

Un élément `<dialog>` natif, ouvert avec `showModal()`, qui porte `aria-modal` et prend le titre pour nom accessible. Le titre est un titre de niveau 2. En type=confirmation, le `<dialog>` porte aussi `role="alertdialog"`, et la description lui est reliée avec `aria-describedby`.

- À l'ouverture, en type=default, le focus va sur le premier élément qu'il peut atteindre, la croix.
- À l'ouverture, en type=confirmation, le focus va sur le Button secondary, la réponse qui ne lance pas l'action.
- Tant que le Dialog est ouvert, le focus et la touche Tab restent dans la fenêtre, et le reste de l'écran n'est ni atteignable ni lu.
- La croix a pour nom accessible « Fermer la fenêtre ».
- À la fermeture, le focus revient sur l'élément qui l'avait avant l'ouverture, en général le Button qui a ouvert le Dialog.
- Si l'action a fait disparaître cet élément, comme le Button d'un document supprimé : Non documenté.
- Le Button qui ouvre le Dialog porte `aria-haspopup="dialog"`.
- L'icône est décorative et n'est pas annoncée.

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-modal--docs).

Code source : [dossier Modal sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Modal).

Détail de l'implémentation : [page Modal du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/07-modal.md#modal-haut-niveau).

Cette fiche sur GitHub : [dialog.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/dialog/dialog.md).

Import :

```tsx
import { Modal, Button } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple en type=default :

```tsx
import { useRef } from "react";

const modalRef = useRef<HTMLDialogElement>(null);

<Button aria-haspopup="dialog" onClick={() => modalRef.current?.showModal()}>
  Modifier l'adresse
</Button>

<Modal
  ref={modalRef}
  title="Modifier votre adresse"
  closeButtonAriaLabel="Fermer la fenêtre"
  onClose={() => modalRef.current?.close()}
  secondaryButtonProps={{
    children: "Annuler",
    onClick: () => modalRef.current?.close(),
  }}
  primaryButtonProps={{
    children: "Enregistrer",
    onClick: () => {
      enregistrerAdresse();
      modalRef.current?.close();
    },
  }}
>
  <FormulaireAdresse />
</Modal>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| Dialog | `Modal` |
| type=default | `Modal` |
| type=confirmation | Sans équivalent |
| Le titre du Heading | `title`, qui sert aussi de nom accessible |
| Le sous-titre du Heading | `headingProps.firstSubtitle` |
| L'icône du Heading | `headingProps.icon`, avec `headingProps.iconProps` |
| children | `children` |
| description | Sans équivalent |
| Les Button primary, secondary et tertiary | `primaryButtonProps`, `secondaryButtonProps` et `tertiaryButtonProps` |
| La croix, un Button à icône seule | `ClickIcon`, nommé par `closeButtonAriaLabel` |
| scrollable | Sans équivalent, le code détecte que le contenu défile |
| breakpoint | Sans équivalent, une media query change l'affichage à partir de 1024 px |

Le Dialog s'ouvre avec `showModal()` et se ferme avec `close()`, sur la référence de l'élément `<dialog>`, jamais avec `open` ni en le retirant de la page. La croix et un clic hors de la fenêtre appellent `onClose` sans fermer le Dialog : `onClose` doit donc appeler `close()`. `onClose` est aussi appelé à chaque fermeture, par Échap ou par `close()`. `headingProps.level` change le niveau du titre, 2 par défaut. Sans équivalent dans Figma : `ModalCore`, `ModalCoreHeader`, `ModalCoreBody` et `ModalCoreFooter`, qui composent une fenêtre sur mesure, et `headingProps.tag`.

## Noms à ne pas employer

Modal, modale, popin, pop-up, boîte de dialogue, AlertDialog, ConfirmDialog, popin de confirmation, modale de confirmation, boîte de confirmation.

Ces noms désignent Dialog. Le seul nom à employer est Dialog, sauf dans le code, où le composant s'appelle `Modal`.

## Décisions

- **1.0.0 - 24/11/26.** Remplacée le 15/12/26. Le titre, le sous-titre et l'icône appartiennent au Dialog. Ils ne viennent plus du template Heading, car un composant ne contient pas de template. Dans le code, l'en-tête affiche un Heading de niveau 2.
- **1.0.0 - 24/11/26.** En type=default, le contenu passe par un slot children, à la place de l'ancien composant Slot, supprimé. La description fixe de l'ancienne Modal est retirée : le texte va dans le slot.
- **1.0.0 - 24/11/26.** La croix est un Button tertiary à icône seule, avec l'icône icon/cross, et les actions sont des Button. Ils remplacent les anciens ClickIcon, ButtonPrimary et ButtonSecondary de Figma, archivés.
- **1.0.0 - 24/11/26.** En type=default, les trois Button suivent le code : tertiary, secondary et primary, chacun affiché par son booléen, en size large, la taille que la fiche Button prévoit pour un Dialog. Le sous-titre et l'icône sont affichés par défaut, et le Button tertiary masqué.
- **1.0.0 - 24/11/26.** L'icône est un asset de Fondations Canopée, posé dans un rond. L'ancien composant Icon de Figma, qui l'entourait, n'existe plus.
- **1.0.0 - 24/11/26.** scrollable remplace l'ancienne propriété _scrollable, qui ne servait qu'au prototype. En scrollable=true, le corps de la fenêtre a une hauteur fixe qui défile dans un prototype, avec une barre native/Scrollbar et un trait au-dessus des Button. Les marges autour des Button se resserrent comme dans le code.
- **1.0.0 - 24/11/26.** Dans Figma, la fenêtre a une largeur d'exemple de 720 px en type=default et de 480 px en type=confirmation, en desktop. Dans une maquette, sa hauteur suit son contenu.
- **1.0.0 - 24/11/26.** En mobile, les Button du Dialog restent sur une ligne et se partagent la largeur, comme dans le code. Dans une page hors d'un parcours, les Button s'empilent au contraire en colonne.
- **1.0.0 - 24/11/26.** En type=confirmation, la fenêtre reprend l'en-tête du type=default, avec le même style de titre. Elle n'a ni sous-titre ni croix : l'utilisateur répond avec un des deux Button, ou ferme avec Échap.
- **1.0.0 - 24/11/26.** En type=confirmation, la fenêtre n'a pas d'icône, comme l'AlertDialog de Radix. Une icône ajouterait un choix sans règle pour le designer.
- **1.0.0 - 24/11/26.** Remplacée en partie le 15/12/26, pour le mobile. En type=confirmation, les marges sont plus serrées, car la fenêtre est plus petite et son texte plus court : 24 px autour du contenu et avant les Button, et 8 px entre le titre et la description, en desktop comme en mobile.
- **1.0.0 - 24/11/26.** En mobile, la fenêtre reste centrée en type=confirmation, alors qu'elle se pose en bas de l'écran en type=default. Une question courte n'a pas besoin de toute la largeur.
- **1.0.0 - 27/11/26.** Remplacée en partie le 10/12/26, pour le _theme. Le Dialog a une propriété _theme, car ses Button changent de forme et de typographie d'un thème à l'autre. La croix reste ronde dans les deux thèmes, comme dans le code (`ClickIconCommon.css:7`). Le designer règle les Button dans le panneau du Dialog, où ils sont exposés. La croix y est exposée aussi, mais sa forme ronde ne change pas d'un thème à l'autre.
- **1.0.0 - 27/11/26.** Le voile est un calque overlay en color/gray/800, à 48 % d'opacité, comme le voile du thème client dans le code (`ModalLF.css:9`). L'opacité est portée par le calque, pour que les instances la gardent.
- **1.0.0 - 27/11/26.** Le slot children a un auto layout vertical et suit la hauteur de son contenu, avec 100 px au minimum pour qu'un slot vide reste visible.
- **1.0.0 - 27/11/26.** Remplacée le 15/12/26. Le titre et la croix sont centrés verticalement dans l'en-tête, pour que le titre seul, sans icône ni subtitle, reste aligné sur la croix.
- **1.0.0 - 01/12/26.** Remplacée le 15/12/26. Le rond de l'icône et son icône sont un sous-composant, _LeadingIcon, partagé par le Dialog et ContentItem. Il ne se modifie qu'à un seul endroit. Le designer choisit l'icône dans le panneau du _LeadingIcon, exposé dans celui du composant.
- **1.0.0 - 01/12/26.** Le titre prend le style heading/h2, car le code donne à la fenêtre un titre de niveau 2 (`ModalCoreHeaderCommon.tsx:37`), qui devient un `<h2>` (`HeadingCommon.tsx:73`).
- **1.0.0 - 01/12/26.** Remplacée le 11/12/26. Le titre est en color/blue/700, comme tout titre en heading/h2, par exception à la règle des couleurs. Le code le met aussi en bleu (`HeadingApollo.css:19`).
- **1.0.0 - 02/12/26.** La description passe en color/gray/600, comme celles du ContentItem et du Heading.
- **1.0.0 - 10/12/26.** L'icône est en color/gray/900, sur un rond color/gray/050, comme tout rond de décor. Elle y atteint 17,2:1.
- **1.0.0 - 10/12/26.** Modal et Dialog deviennent un seul composant, Dialog, avec une propriété type : default pour un contenu libre, confirmation pour une question courte. Le code n'a qu'un composant, et Fluent, Carbon, MUI ou Atlassian font de même. Cette décision remplace la séparation en deux composants, Modal et Dialog, quand Modal avait encore sa propre fiche.
- **1.0.0 - 10/12/26.** Le composant s'appelle Dialog, comme l'élément HTML `<dialog>` sur lequel le code le construit, et comme dans MUI et Fluent. Le code l'appelle encore `Modal`.
- **1.0.0 - 10/12/26.** Chaque élément existe dans les deux types, masqué là où il ne s'affiche pas, comme le veut la règle des calques. Une instance garde ainsi son titre, sa description et son sous-titre quand le designer change de type.
- **1.0.0 - 10/12/26.** Canopée ne garde que le thème prospect. La propriété _theme et les variantes client sont supprimées, et les instances passent sur les variantes prospect. Pour le _theme, cette décision remplace celle du 27/11/26.
- **1.0.0 - 11/12/26.** Le titre passe de color/blue/700 à color/gray/900, dans les deux types. color/blue/700 est réservé aux éléments qui se cliquent, et seul le site vitrine axa.fr le garde pour ses titres en heading/h2. Pour la couleur du titre, cette décision remplace celle du 01/12/26.
- **1.0.0 - 15/12/26.** En type=default, la croix s'aligne en haut de l'en-tête, dans le coin de la fenêtre, et non plus au centre. Avec une icône et un sous-titre, elle restait loin du coin. Cette décision remplace celle du 27/11/26 sur l'alignement de la croix.
- **1.0.0 - 15/12/26.** En type=default, un Divider sépare l'en-tête du corps, avec 32 px de marge à gauche et à droite en desktop, et 16 px en mobile. Le type=confirmation n'en a pas, car sa fenêtre est courte.
- **1.0.0 - 15/12/26.** En breakpoint=0, les marges intérieures de l'en-tête, du corps et des actions passent de 24 à 16 px, dans les deux types. En type=confirmation, la fenêtre reste à 24 px des bords de l'écran, et garde 24 px de marge intérieure en desktop. Pour le mobile, cette décision remplace celle du 24/11/26 sur les marges du type=confirmation.
- **1.0.0 - 15/12/26.** Le titre, le sous-titre et l'icône passent par un Heading de niveau 2, exposé dans le panneau du Dialog, comme dans le code (`ModalCoreHeaderCommon.tsx:37`). Le Heading est devenu un composant du design system. En mobile, le rond de l'icône passe ainsi de 48 à 40 px. Cette décision remplace celles du 24/11/26 sur l'origine du titre, et du 01/12/26 sur le _LeadingIcon.

## Points ouverts

- **Marges mobiles dans le code.** Le code garde 24 px de marge intérieure sur tous les écrans (`ModalApollo.css:10`), contre 16 px en mobile dans Figma. En attendant : signaler.
- **Confirmation dans le code.** Le code n'a pas de type=confirmation : son composant `Modal` se ferme par la croix et par un clic hors de la fenêtre, et n'a ni description ni `role="alertdialog"`. En attendant : signaler.
- **Un Dialog sans Button primary.** Aucune règle ne dit si un Dialog en type=default peut s'afficher sans Button primary. En attendant : signaler.
- **Trait en desktop.** Le code ne pose le trait au-dessus des Button que sur mobile (`ModalApollo.css:34`), alors que Figma l'affiche aussi en desktop. En attendant : signaler.
- **Nom de la croix dans le code.** Le code nomme la croix « Fermer la boite de dialogue » par défaut (`ModalCoreHeaderCommon.tsx:21`), alors que la fiche retient « Fermer la fenêtre ». En attendant : le développeur passe `closeButtonAriaLabel="Fermer la fenêtre"`.
- **Croix dans le code.** Le code dessine la croix avec un ClickIcon à fond bleu clair (`ModalCoreHeaderCommon.tsx:30`), alors que Figma prend un Button tertiary à icône seule, sans fond. En attendant : signaler.
- **Corps de la fenêtre dans le code.** Le code place le contenu dans un élément `<main>` (`ModalCoreBody.tsx:15`). Une page qui a déjà son `<main>` en a alors deux. En attendant : signaler.
- **Focus après la fermeture.** Si l'élément qui avait le focus avant l'ouverture a disparu, la place du focus n'est pas définie. Le guide ARIA demande un élément qui permet de poursuivre le parcours. En attendant : signaler.
- **Largeur en desktop.** Le code garde une largeur de 100 % (`ModalCommon.css:7`), sans largeur maximale propre en desktop (`ModalCommon.css:67`), alors que Figma montre 720 px en type=default et 480 px en type=confirmation. La largeur cible n'est pas tranchée. En attendant : signaler.
- **Attribut title dans le code.** Le code pose aussi `title` en attribut HTML sur le `<dialog>` (`ModalCore.tsx:18`), ce qui peut afficher une infobulle au survol de la fenêtre. En attendant : signaler.
- **Action en cours ou en échec.** L'effet du Button tertiary, et ce que fait le Dialog quand l'action du Button primary charge ou échoue, ne sont pas définis. En attendant : signaler.
- **Clic hors de la fenêtre pendant une saisie.** En type=default, fermer le Dialog sur un clic hors de la fenêtre peut faire perdre une saisie en cours. En attendant : signaler.
- **Couleur de l'icône dans le code.** Le Heading du code met l'icône d'un titre de niveau 2 en `--blue-1000` (`IconCommon.css:64`), alors que Figma la met en color/gray/900, dans le _LeadingIcon. En attendant : signaler.
- **Confirmation sur un Dialog.** Aucune règle ne dit si un Dialog en type=confirmation peut s'ouvrir par-dessus un Dialog en type=default, par exemple pour confirmer l'abandon d'une saisie. En attendant : signaler.
- **Voile dans le code.** Le code a un voile bleu à 40 % (`ModalApollo.css:8`), alors que Figma a un voile gris. En attendant : signaler.
- **Action destructive.** Button n'a pas de variante pour une action destructive, comme une suppression. Le Button primary reste donc bleu en type=confirmation. En attendant : Button primary.
- **Couleur du titre dans le code.** Le Heading du code met le titre en `--blue-1000` (`HeadingApollo.css:19`), alors que Figma le met en color/gray/900. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
