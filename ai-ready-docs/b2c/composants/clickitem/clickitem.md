# ClickItem 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le ClickItem présente, dans une liste, un contrat, une personne ou un autre objet avec son détail. Un clic n'importe où sur lui ouvre un autre contenu ou déclenche une action, et une flèche à droite le signale.

## Quand l'utiliser

### À utiliser pour

- Lister des objets qui mènent chacun à leur détail, l'un sous l'autre. Exemple : les contrats d'un client, avec leur numéro, leur échéance et leur statut.
- Présenter le conseiller du client, avec sa photo, qui mène à ses coordonnées.

### À ne pas utiliser pour

- Une entrée de menu, avec une icône, un libellé et un chevron : prendre _MenuItem, dans un DropdownMenu ou un DataAgent.
- Une action seule, sans contenu à présenter : prendre Button.
- Un lien dans un texte : prendre Link.
- Une information qui ne se clique pas : prendre ContentItem.

## Règles selon les propriétés

### state=hover

Le pointeur survole le ClickItem. Seul son Button à icône seule change, et passe en state=hover.

### state=focus

Le ClickItem a le focus clavier. Le Button à icône seule garde son rendu du hover, et un contour de focus entoure tout le ClickItem.

### disabled=true

Le ClickItem existe mais n'est pas disponible pour l'instant. Un texte à côté de la liste dit pourquoi, sauf quand la raison se voit déjà à l'écran. Les textes, l'icône et la flèche passent en gris, et le Tag passe au ton neutral, désactivé. Le rond du _LeadingIcon et la photo gardent leurs couleurs.

### loading=true

Le ClickItem a été choisi, et son contenu est en cours de chargement. Son Button à icône seule passe en loading=true : un _Spinner remplace la flèche dans le rond.

### type=icon

Le ClickItem affiche à gauche une icône dans un _LeadingIcon. C'est la valeur par défaut.

### type=picture

Le ClickItem affiche une photo, dans un Avatar, à la place de l'icône. Elle sert à présenter une personne, comme le conseiller du client.

### type=none

Le ClickItem n'affiche rien à gauche. Pour une liste où aucune icône n'aide à distinguer les choix.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Les textes utilisent la version mobile de leur style.

## Exemples

- Contrat d'un client : title « Assurance Auto », subtitle « Volkswagen Golf, AB-123-CD », description « Échéance le 01/03/2027 », caption « 45 € par mois », un Tag « Actif » au ton success, une icône de Fondations.
- Conseiller du client : type=picture, title « Jean Martin », subtitle « Votre conseiller », showDescription=false, showCaption=false, showTag=false.
- Contrat en cours de chargement : loading=true, après le clic de l'utilisateur.

## Interdits

- Un Button qui a sa propre action, un Link ou un autre élément interactif dans le ClickItem. La flèche du ClickItem, un Button à icône seule sans action propre, fait exception.
- loading=true avec disabled=true.
- Modifier localement la taille, l'espacement ou les couleurs du ClickItem, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Un titre, obligatoire.
- Un sous-titre, une description, une légende et un Tag, chacun facultatif. Chacun s'affiche ou se masque avec sa propriété : showSubtitle, showDescription, showCaption et showTag.
- À gauche, un _LeadingIcon avec une icône de la librairie Figma Fondations Canopée, un Avatar, ou rien.
- À droite, une flèche dans un rond, un Button à icône seule.
- Le nombre maximal de ClickItem dans une liste : Non documenté.

## Rédaction

- Le titre nomme l'objet en quelques mots, sans point final. Exemple : « Assurance Auto ».
- Les autres textes donnent le détail utile pour choisir, du plus important au moins important.
- Le libellé du Tag suit la fiche Tag.
- La longueur maximale des textes : Non documenté.

## Comportement

- Un clic n'importe où sur le ClickItem déclenche son action, comme ouvrir le détail du contrat.
- Désactivé, le ClickItem ne réagit ni au clic ni au clavier.
- En chargement, le ClickItem ne réagit plus, et son Button à icône seule reste en chargement jusqu'à l'ouverture du contenu.
- Un ClickItem sans action : Non documenté.

## Accessibilité

Un élément `<a href>` qui contient tout le ClickItem quand il mène vers une page, un `<button type="button">` quand il lance une action. Sans action, le code rend un `<div>`, qui n'est pas interactif. Plusieurs ClickItem se posent dans une liste, `<ul>`, avec un `<li>` par ClickItem.

- Le nom accessible du ClickItem est son titre. Le lecteur d'écran lit ensuite, en description, les autres textes et le Tag affichés. Exemple : « Assurance Auto », puis « Volkswagen Golf, AB-123-CD » et la suite du détail.
- La flèche et l'icône sont décoratives et ne sont pas annoncées. La photo n'a pas de texte alternatif, car le nom accessible présente déjà la personne.
- La touche Tab atteint le ClickItem. Entrée ouvre la page d'un lien, et Entrée ou Espace déclenche l'action d'un bouton.
- Le focus clavier reste toujours visible.
- Pendant le chargement, le lecteur d'écran annonce « Chargement en cours », ou le contenu attendu, comme « Chargement du contrat ». La place du focus : Non documenté.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte. Le titre en color/blue/700 atteint 15:1 sur fond blanc, et le subtitle en color/gray/900 19,3:1. La description et la légende, en color/gray/600, atteignent 5,7:1.

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-list-clickitem--clickitem).

Code source : [dossier ClickItem sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/List/ClickItem).

Détail de l'implémentation : [page ClickItem du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/08-lists.md#clickitem).

Cette fiche sur GitHub : [clickitem.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/clickitem/clickitem.md).

Import :

```tsx
import { ClickItem, List } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus. L'icône est un fichier SVG, importé à part.

Exemple :

```tsx
import accountBalance from "@material-symbols/svg-400/rounded/account_balance-fill.svg";

<List>
  <ClickItem
    icon={accountBalance}
    title="Assurance Auto"
    subtitle="Volkswagen Golf, AB-123-CD"
    textSecondary="Échéance le 01/03/2027"
    textTertiary="45 € par mois"
    tagLabel="Actif"
    tagProps={{ variant: "success" }}
    ariaLabelForActionIcon="Voir le détail du contrat"
    href="/contrats/auto"
  />
</List>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| ClickItem | `ClickItem`, avec `variant="large"` |
| title | `title` |
| subtitle | `subtitle` |
| description | `textSecondary` |
| caption | `textTertiary` |
| Le Tag, affiché par showTag | `tagLabel` et `tagProps` |
| type=none | Sans équivalent, `icon` est omis (`ClickItemPrefixCommon.tsx:24`) |
| showSubtitle, showDescription, showCaption | Sans équivalent, un texte omis ne s'affiche pas (`ClickItemContentCommon.tsx:48`, `ClickItemContentCommon.tsx:53`, `ClickItemContentCommon.tsx:58`) |
| _LeadingIcon | Sans équivalent, l'icône s'affiche sans rond |
| L'icône du _LeadingIcon, en type=icon | `icon`, l'adresse du fichier SVG |
| L'Avatar, en type=picture | `variant="agent"` et `basePictureProps`. Ce format n'affiche que title et subtitle |
| disabled=true | `state="disabled"` |
| loading=true | `state="loading"` |
| L'action, vers une page | `href`, avec `target` et `rel` si besoin |
| L'action, dans la page | `onClick` |
| Le nom accessible | Sans équivalent, le code le prend dans `title` (`ClickItemCommon.tsx:80`) |
| Sans équivalent | `ariaLabelForActionIcon`, une description de l'action, lue après le titre et les autres textes (`ClickItemCommon.tsx:131`) |

`state` vaut `default` par défaut, et `variant` vaut `large`. Le code n'a pas de propriété pour le survol ni le focus. Une media query change la taille des textes à partir de 1024 px. `List` rend un `<ul>`, avec un `<li>` par ClickItem. Sans équivalent dans Figma : `variant="medium"`. `variant="small"` correspond au _MenuItem du DropdownMenu dans Figma.

## Noms à ne pas employer

Click Item, élément cliquable, item de liste, ligne cliquable, carte de contrat.

Ces noms désignent ClickItem. Le seul nom à employer est ClickItem.

## Décisions

- **1.0.0 - 25/11/26.** Le ClickItem ne garde que le grand format. Le petit format, une entrée de menu avec un chevron et un titre souligné au survol, est devenu _MenuItem, qui sert au DropdownMenu, car son rendu et son comportement sont trop différents.
- **1.0.0 - 25/11/26.** L'ancien type agent disparaît. Une photo s'affiche en type=picture, à la place de l'icône, dans le même ClickItem.
- **1.0.0 - 25/11/26.** La flèche est un Button secondary à icône seule, avec l'icône icon/arrow-forward. Il remplace l'ancien ClickIcon de Figma, archivé. Dans le code, ce rond n'est qu'un décor, car tout le ClickItem est le lien ou le bouton.
- **1.0.0 - 25/11/26.** D'habitude, quand un composant est cliquable en entier, lui seul prend le hover et le focus, et le composant qu'il contient ne change pas. Le ClickItem fait exception : son Button à icône seule passe en state=hover au survol, et le garde au focus. Le ClickItem n'a pas d'état press.
- **1.0.0 - 25/11/26.** En chargement, le Button à icône seule passe en loading=true, au lieu d'un _Spinner posé à part, pour garder le même rond dans tous les états.
- **1.0.0 - 25/11/26.** Remplacée le 10/12/26. Le titre passe en color/gray/900 et l'icône en color/gray/800, car color/blue/700 est réservé aux éléments interactifs. Dans le ClickItem, seul le Button à icône seule garde color/blue/700.
- **1.0.0 - 25/11/26.** Les textes s'appellent title, subtitle, description et caption, selon la nomenclature, au lieu des anciens textes secondaire et tertiaire.
- **1.0.0 - 25/11/26.** Le ClickItem n'a pas de propriété _theme, sous réserve de validation par les développeurs de Canopée. Figma garde le rendu du thème prospect.
- **1.0.0 - 26/11/26.** La flèche garde la taille du Button à icône seule, soit 40 px, comme le rond du code. Elle n'a pas d'action propre et signale seulement que tout le ClickItem se clique.
- **1.0.0 - 26/11/26.** Le ClickItem suit le pattern Fond des principes d'interaction, avec trois exceptions : son fond ne change pas au hover, il prend une outline au focus, et il n'a pas de press.
- **1.0.0 - 01/12/26.** L'élément de gauche se choisit par une variante type, icon, picture ou none, comme dans ContentItem. Elle remplace les booléens showIcon et showAvatar, qui permettaient d'afficher les deux à la fois. Le calque de la photo s'appelle picture, comme dans ContentItem.
- **1.0.0 - 02/12/26.** Remplacée en partie le 10/12/26, pour la couleur du rond. En type=icon, l'icône est posée dans un _LeadingIcon de taille medium, en color/gray/900 sur color/azure/050, comme dans ContentItem. Le rond et la photo font ainsi 48 px tous les deux. En disabled=true, seule l'icône passe en color/gray/400 : le rond garde son fond, comme la photo garde ses couleurs. Cette décision remplace la couleur d'icône choisie le 25/11/26.
- **1.0.0 - 10/12/26.** Le titre passe en color/blue/700, pour montrer que tout le ClickItem se clique, et pas seulement sa flèche. Le code met déjà le titre en bleu. Pour la couleur du titre, cette décision remplace celle du 25/11/26.
- **1.0.0 - 10/12/26.** Le subtitle reste en color/gray/900, et non en color/gray/700 comme dans le ContentItem : en color/gray/700, il serait trop proche de la description, en color/gray/600.
- **1.0.0 - 10/12/26.** Le rond de l'icône passe de color/azure/050 à color/gray/050, comme tout rond de décor. L'icône y atteint 17,2:1. Pour la couleur du rond, cette décision remplace celle du 02/12/26.
- **1.0.0 - 10/12/26.** L'anneau de focus est arrondi à 4 px, comme celui de tout composant sans arrondi. Il était à angles droits.
- **1.0.0 - 10/12/26.** Canopée ne garde que le thème prospect. L'absence de _theme n'a donc plus à être validée avec les développeurs de Canopée.

## Points ouverts

- **Couleur de l'icône dans le code.** Le code met l'icône en `--blue-1000` (`IconCommon.css:24`), alors que Figma la met en color/gray/900 dans un _LeadingIcon. En attendant : signaler.
- **Icône de la flèche dans le code.** Le code importe une flèche pleine, `rounded/arrow_forward-fill.svg` (`ClickItemSuffixApollo.tsx:1`), que la librairie Figma Fondations Canopée n'a pas. Figma utilise icon/arrow-forward. En attendant : icon/arrow-forward.
- **Survol et focus dans le code.** Le code ne change le rond que si le pointeur passe sur le rond lui-même (`ClickIconApollo.css:7`). Au focus clavier, le rond ne change pas, et le ClickItem garde le contour par défaut du navigateur, car son CSS n'a pas de style de focus. En attendant : signaler.
- **Nom de la prop dans le code.** Malgré son nom, `ariaLabelForActionIcon` ne nomme ni la flèche ni le ClickItem. Le code en fait une description de l'action, lue après le titre et les autres textes (`ClickItemCommon.tsx:131`). En attendant : cette prop décrit l'action, sans répéter le titre.
- **Contenu du bouton dans le code.** Le code place les textes dans des `<p>`, et ses zones, le Tag et le _Spinner dans des `<div>` (`ClickItemCommon.tsx:102`, `ClickItemContentCommon.tsx:45`). Dans un `<button>`, le HTML ne l'autorise pas. Dans un lien, avec `href`, ce contenu est valide. En attendant : signaler.
- **Tag désactivé dans le code.** Le code passe le Tag en `variant="neutral"` (`ClickItemCommon.tsx:120`), car le Tag du code n'a pas de prop `disabled`. Son texte reste en `--gray-800` (`TagApollo.css:36`), plus foncé que le color/gray/400 de Figma. En attendant : signaler.
- **Photo dans le code.** Avec `variant="agent"`, le code masque la description, la légende et le Tag (`ClickItemCommon.css:85`). Il garde la flèche pendant le chargement (`ClickItemSuffixCommon.tsx:28`) et ne grise rien en désactivé (`ClickItemCommon.css:103`). En attendant : signaler.
- **Focus pendant le chargement.** En bouton, le code désactive le ClickItem en `state="loading"` (`ClickItemCommon.tsx:86`), et le focus clavier risque de le quitter. En lien, le code retire le `href` et garde le focus avec `tabIndex={-1}` (`ClickItemWrapper.tsx:22`). En attendant : signaler.
- **Chargement dans le code.** Le code remplace le rond par un `Spinner` seul, de 32 px (`ClickItemSuffixCommon.tsx:29`), alors que Figma garde le rond du Button à icône seule, avec un _Spinner à l'intérieur. En attendant : signaler.
- **Format moyen.** Le code a un `variant="medium"` que Figma n'a pas. Sa règle CSS, prévue pour masquer la description, la légende et la flèche, ne s'applique jamais (`ClickItemCommon.css:93`) : tout reste affiché. En attendant : signaler.
- **Contenus non définis.** Le nombre maximal de ClickItem dans une liste, la longueur maximale des textes et le comportement d'un ClickItem sans action ne sont pas définis. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
