# Principes d'interaction

Un état est le rendu d'un composant selon ce qui lui arrive : survolé, coché, désactivé... Chaque composant interactif du B2C suit un des quatre patterns d'interaction de cette page, et le rendu de ses états en découle.

## Vocabulaire

Les bords se nomment comme en CSS :

- **border** : le bord du composant, dashed quand il est en pointillé. Un composant qui n'a de bord qu'en bas, comme _Tab, a une border-bottom.
- **outline** : le trait tracé autour du composant au focus. L'outline-offset est l'écart entre le composant et l'outline.
- **underline** : la ligne sous le texte d'un Link.
- **halo** : le cercle de couleur qui apparaît derrière la case d'une Checkbox ou le bouton d'un Radio.

Une couleur porte le nom de son token, comme color/blue/700. Une épaisseur en px correspond au token border/width du même nombre. Exemple : 2 px, border/width/2.

Un nom qui commence par un tiret bas, comme _Tab, désigne un sous-composant : il sert à construire d'autres composants et n'est pas posé seul dans une maquette.

Dans les exemples, « A → B » se lit : la valeur en default, puis la valeur dans l'état décrit.

## La couleur d'interaction

Les éléments interactifs prennent color/blue/700, la couleur de la marque, comme couleur d'accent. Exemples : le fond d'un Button primary, le texte d'un Link, la piste d'un Switch en checked=true. Cette couleur leur est réservée, pour qu'elle dise à elle seule qu'un élément se clique. Un composant cliquable en entier qui n'est qu'un contrôle, comme l'en-tête d'un Accordion ou un _MenuItem, met son texte et ses icônes en color/blue/700. Seule exception, l'option d'une liste à cases à cocher, comme le _SelectListItem, garde le libellé de sa Checkbox en color/gray/900 : c'est un choix de formulaire, et sa case montre déjà qu'il se clique. Un composant cliquable en entier qui présente un contenu, comme un ClickItem qui présente un contrat, met son titre en color/blue/700, comme son Button en iconOnly=true, pour montrer qu'il se clique en entier. Le _Tab, cliquable en entier, garde un texte en color/gray/700 tant qu'il n'est pas sélectionné, et prend color/blue/700 une fois sélectionné. Ce gris plus clair laisse ressortir le _Tab sélectionné. Dans sa variante header, son texte reste en color/blue/700, sélectionné ou non. Ailleurs, un titre prend color/gray/900, quel que soit son niveau, sauf sur le site vitrine axa.fr. Dans un composant qui a une propriété tone, comme Alert ou Banner, la couleur du titre dépend du ton, et la fiche du composant la donne. Une icône qui ne se clique pas prend color/gray/800. Posée dans un rond de fond, comme dans le Dialog, le ContentItem et le ClickItem en type=icon, ou l'Avatar en type=profile, elle prend color/gray/900, sur un rond color/gray/050. Ce gris dit que le rond est un décor, et le distingue du bleu des éléments qui se cliquent. Dans un champ, l'icône prend la couleur du placeholder, puis celle de la valeur saisie. Dans un composant qui a une propriété tone, sa couleur dépend du ton. Seuls ProgressBar, Spinner, le trait de ContentItem en type=stick, le logo de l'Avatar en type=logo et les titres en heading/h2 du site vitrine axa.fr gardent color/blue/700 sans être interactifs, comme couleur de la marque. Les « ... » de la Pagination le gardent aussi, car ils prennent la couleur des numéros qu'ils remplacent.

Quand le pattern change cette couleur au hover, comme le fond d'un Button primary ou la piste d'un Switch, color/blue/700 passe à color/blue/800, puis à color/blue/900 au press. Le texte d'un Link reste en color/blue/700 au hover, car seul son soulignement change.

## Les quatre patterns

Le pattern d'un composant dit ce qui change au survol, et le rendu des autres états en découle.

| Pattern | Au survol | Composants |
|---|---|---|
| Fond | Le fond change. | Button, _PaginationItem, FormCard, _LevelSelectorStep, Switch, _SelectListItem, ClickItem, _MenuItem, Accordion |
| Contour | La border s'épaissit, ou l'underline pour Link. | TextInput, TextArea, PhoneInput, DateInput, FileInput, Select, Link |
| Hybride | Le fond change et la border-bottom s'épaissit. | _Tab |
| Halo | Un halo apparaît derrière la case ou le bouton radio. | Checkbox, Radio |

## Les états d'interaction

La propriété state porte les quatre états d'interaction : default, hover, focus et press. Le hover, le focus et le press ne durent que le temps de l'action, puis le composant revient en default.

### Règles communes

Un pattern peut préciser ces règles. Quand il s'en écarte, sa colonne Exception le dit.

| État | Règle | Exemple | Exception |
|---|---|---|---|
| default | Le rendu au repos, quand personne n'agit sur le composant. Tous les autres états partent de lui. | Button primary : fond color/blue/700, texte color/white. | Aucune. |
| hover | Le survol change ce que le pattern définit : le fond, la border, la border-bottom, l'underline ou le halo, parfois deux à la fois. Une couleur qui change passe à la nuance suivante. Depuis du blanc ou du transparent, elle passe en color/gray/100. Le hover ne prend jamais une nuance 050. | Button primary : fond color/blue/700 → color/blue/800. _PaginationItem, sans fond : → fond color/gray/100. TextInput : border color/gray/500, 1 px → 2 px. | Voir le tableau de chaque pattern. |
| focus | Un indicateur color/blue/400 de 2 px s'ajoute au rendu du hover. Un champ ou une surface (carte, ligne de liste, étape) le prend sur sa border, et une surface sans border en prend une. Tout autre composant prend une outline, avec un outline-offset de 2 px. L'arrondi de l'outline vaut celui du composant plus 4 px, pour qu'elle reste parallèle à son contour. | Button primary : fond color/blue/800, comme au hover, et une outline color/blue/400, 2 px. Link, sans arrondi : une outline arrondie à 4 px. TextInput : border color/gray/500, 1 px → color/blue/400, 2 px. | Voir le tableau de chaque pattern et les composants imbriqués. |
| press | Une nuance de plus que le hover. | Button primary : fond color/blue/700 → color/blue/900. _PaginationItem, sans fond : → fond color/gray/200. | Voir le tableau de chaque pattern. |

Le contraste du focus est d'au moins 3:1 avec les couleurs qui le touchent, comme le demande le niveau AA du WCAG.

### Fond

| État | Règle | Exemple | Exception |
|---|---|---|---|
| default | Le fond est coloré, color/white ou absent. | Button primary : fond color/blue/700. _PaginationItem : sans fond, texte color/blue/700. FormCard : fond color/white, border color/gray/500, 1 px. | Aucune. |
| hover | Le fond passe à la nuance suivante de sa couleur. Un fond blanc ou transparent passe en color/gray/100. | Button primary : color/blue/700 → color/blue/800. _PaginationItem, sans fond : → color/gray/100. Switch : son fond est la piste, color/gray/500 → color/gray/600. | Button en hierarchy=tertiary : fond color/blue/100. En hierarchy=primary et colorScheme=inverse, son fond color/white passe aussi en color/blue/100. En hierarchy=tertiary et colorScheme=inverse, son fond passe en color/blue/800, la nuance qui suit un fond color/blue/700. ClickItem : son fond ne change pas, seul son Button en iconOnly=true passe en state=hover. Accordion en colorScheme=inverse : son fond transparent passe en color/blue/800, la nuance qui suit un fond color/blue/700. |
| focus | Un composant compact, de type bouton (Button, _PaginationItem, Switch), prend une outline color/blue/400, 2 px, avec un outline-offset de 2 px, même s'il a une border. Une surface (FormCard, _LevelSelectorStep, _SelectListItem, _MenuItem, Accordion) prend le focus sur sa border, qui passe en color/blue/400, 2 px, sans outline. | Button secondary : fond color/blue/100, comme au hover, et une outline color/blue/400, 2 px. FormCard : border color/gray/500, 1 px → color/blue/400, 2 px. | Switch : l'outline entoure la piste et son label, comme celle de Checkbox et Radio. Elle est arrondie à 16 px, l'arrondi de la piste plus 4 px. _LevelSelectorStep en filled=true : un liseré color/white de 2 px sépare le fond color/blue/700 de la border color/blue/400, pour que le focus contraste à 3:1. ClickItem : une outline color/blue/400, 2 px, avec un outline-offset de 2 px, car il n'a ni fond ni border. |
| press | Une nuance de plus que le hover. Une surface, comme une carte, une ligne de liste ou l'en-tête d'un Accordion, n'a pas de press. | Button primary : fond color/blue/700 → color/blue/900. Button secondary : fond color/blue/050 → color/blue/200. | Switch : pas de press, car sa poignée bouge dès l'appui. Button en hierarchy=secondary et colorScheme=inverse : le fond garde le color/blue/900 du hover, car c'est la nuance la plus foncée de la palette. |

### Contour

| État | Règle | Exemple | Exception |
|---|---|---|---|
| default | Border color/gray/500, 1 px, ou de la couleur du ton en tone=error et tone=warning. Le placeholder et l'icône du champ sont en color/gray/600. Link : texte et underline 1 px en color/blue/700. | TextInput : border color/gray/500, 1 px, placeholder color/gray/600. FileInput : border dashed color/gray/500, 1 px. | Aucune. |
| hover | La border passe à 2 px, sans changer de couleur. Pour Link, l'underline passe à 2 px. | TextInput : border color/gray/500, 1 px → 2 px. Link : underline 1 px → 2 px. | FileInput : le Button « Importer fichier » de la zone de dépôt prend aussi son hover, sans fond → fond color/blue/100, et le garde au focus. C'est une exception à la règle des composants imbriqués. |
| focus | La border passe en color/blue/400, 2 px, même en tone=error ou tone=warning. Un curseur apparaît dans les champs de saisie. | TextInput : border color/gray/500 → color/blue/400, 2 px. TextInput en cours de saisie : rendu du focus, avec le curseur. | Link : underline 2 px, comme au hover, et outline color/blue/400, 2 px, avec un outline-offset de 2 px. FileInput : la border dashed color/gray/500 devient solid color/blue/400, 2 px. |
| press | Pas de press. | TextInput : au clic, rendu du focus, sans nuance en plus. | Aucune. |

Un champ en tone=error ou tone=warning retrouve la couleur de son tone quand il perd le focus, et son message reste affiché pendant le focus. Il n'existe pas d'état typing : pendant la saisie, le champ reste en state=focus, et passe en filled=true dès le premier caractère.

### Hybride

| État | Règle | Exemple | Exception |
|---|---|---|---|
| default | Sans fond, border-bottom 1 px. | _Tab : texte color/gray/700, border-bottom color/gray/200. Sa variante header : texte color/blue/700, border-bottom color/grape/100. | Aucune. |
| hover | Fond color/gray/100 et border-bottom 2 px, sans changer de couleur. Pas de border sur les autres côtés. | _Tab : sans fond, border-bottom color/gray/200, 1 px → fond color/gray/100, border-bottom color/gray/200, 2 px. | Aucune. |
| focus | Outline color/blue/400, 2 px, avec un outline-offset de 2 px en haut et en bas. | _Tab : les onglets sont collés, donc l'outline passe par-dessus les 2 premiers px des onglets voisins. | L'outline-offset est de 0 sur les côtés, et non de 2 px comme le veut la règle commune. |
| press | Fond color/gray/200 et border-bottom 2 px. | _Tab : sans fond → fond color/gray/200, border-bottom color/gray/200, 1 px → 2 px. | Aucune. |

### Halo

| État | Règle | Exemple | Exception |
|---|---|---|---|
| default | La case ou le bouton radio a un fond color/white et une border color/gray/500, 1 px, sans halo. En tone=error ou tone=warning, le fond prend la nuance 050 de la couleur du ton, et la border sa nuance 600, en 2 px. | Checkbox : case de 24 px, fond color/white, border color/gray/500, 1 px. Radio en tone=error : fond color/red/050, border color/red/600, 2 px. | Aucune. |
| hover | Un halo color/blue/100 de 40 px apparaît, centré derrière la case ou le bouton radio. La border de la case ou du bouton radio passe à 2 px, sans changer de couleur. | Checkbox : border color/gray/500, 1 px → 2 px, halo color/blue/100 de 40 px. | Le halo est color/blue/100, et non color/gray/100 comme le veut la règle commune. Dans un composant qui a son propre hover : voir les composants imbriqués. |
| focus | Outline color/blue/400, 2 px, avec un outline-offset de 2 px, autour de la case ou du bouton radio et de son label. Elle prend l'arrondi de la case ou du bouton radio plus 4 px : 10 px pour Checkbox, 16 px pour Radio. Le halo du hover reste affiché. Plus grand que la case, il dépasse de l'outline, tracée par-dessus. | Radio : halo et border 2 px, comme au hover, et une outline arrondie à 16 px autour du bouton radio et de son label. | Aucune. |
| press | Pas de press. | Checkbox : pas de variante state=press. | Aucune. |

## Les autres états

Les autres états durent jusqu'à l'action suivante : une case reste cochée, un champ reste rempli. Chacun a sa propriété : checked, selected, current, filled, open ou disabled. Un état d'interaction s'y ajoute. Exemple : TextInput en filled=true et state=focus a une valeur color/gray/900 et une border color/blue/400, 2 px.

La propriété loading a son propre rendu, avec un spinner, et n'est pas traitée ici. Seule son annonce aux lecteurs d'écran est traitée, sous le tableau des règles communes.

### Règles communes

| État | Règle | Exemple | Exception |
|---|---|---|---|
| checked, selected, current | L'état dure, et le hover s'y ajoute. L'élément prend la couleur d'accent color/blue/700, en fond, en border ou en border-bottom selon le pattern. | _PaginationItem en current=true : fond color/blue/700, texte color/white. | Voir le tableau de chaque pattern. |
| filled | La valeur saisie s'affiche, ou la barre d'un _LevelSelectorStep est pleine. Seuls les champs et _LevelSelectorStep ont cet état. | DateInput qui contient « 12/09/2000 » : filled=true. | Aucune. |
| open | Le contenu s'affiche : une liste, un calendrier, le contenu d'un Accordion. Le composant garde son rendu, et le hover ou le focus s'y ajoutent quand ils ont lieu. Une flèche d'ouverture pointe vers le bas, puis vers le haut une fois le contenu ouvert. | Accordion en open=true : le contenu s'affiche sous l'en-tête, et le hover et le focus s'y ajoutent comme en open=false. | Aucune. |
| disabled | Chaque élément présent passe en gris : fond color/gray/050, border et couleur d'accent color/gray/300, texte et icône color/gray/400. Un composant sans fond ou sans border n'en gagne pas. | Checkbox en checked=true et disabled=true : case color/gray/300, coche color/white. TextInput en disabled=true : placeholder ou valeur en color/gray/400. | Link dans un champ, comme « En savoir plus » : reste color/blue/700, car il reste cliquable quand le champ est désactivé. Button : fond color/gray/050 sans border, quelle que soit sa hierarchy, même sans fond ni border en default. Switch : piste color/gray/300 en checked=false comme en checked=true, et poignée color/gray/100. Champs : le libellé et les textes d'aide gardent leur couleur, pour rester lisibles quand la valeur est bloquée. _LeadingIcon dans un ClickItem en disabled=true : seule l'icône passe en color/gray/400, et le rond garde color/gray/050, comme la photo d'un Avatar garde ses couleurs. |

disabled=true n'existe qu'avec state=default et tone=neutral : un composant désactivé n'a ni hover, ni focus, ni press, ni ton d'erreur ou d'avertissement. Un champ désactivé a le même rendu, rempli ou non.

Un élément désactivé s'accompagne d'un texte qui dit pourquoi, sauf quand la raison se voit déjà à l'écran. Une action à laquelle l'utilisateur n'a pas droit n'apparaît pas : elle n'est jamais affichée désactivée.

Pendant un chargement, le lecteur d'écran annonce « Chargement en cours ». Quand c'est possible, le texte nomme le contenu ou la tâche, comme « Chargement du profil » ou « Téléchargement en cours ».

### Fond

| État | Règle | Exemple | Exception |
|---|---|---|---|
| checked, filled, current | Fond plein color/blue/700. Le texte et l'icône posés dessus passent en color/white. | _LevelSelectorStep en filled=true : fond color/blue/700. | FormCard : border color/blue/700, 2 px, sans fond. _SelectListItem : c'est sa Checkbox qui prend l'état checked. |
| checked, filled, current + hover | Le fond plein passe à la nuance suivante, color/blue/700 → color/blue/800, et l'état reste visible. | Switch en checked=true et state=hover : piste et icône color/blue/700 → color/blue/800. | FormCard, sans fond plein : fond color/gray/100, border color/blue/700, 2 px. _PaginationItem en current=true et _LevelSelectorStep en filled=true : pas de hover, l'élément garde son rendu. |

### Contour

| État | Règle | Exemple | Exception |
|---|---|---|---|
| filled | La valeur saisie et l'icône du champ passent en color/gray/900. En filled=false, le placeholder et l'icône restent en color/gray/600. Le label, la description, le texte d'aide et la border ne changent pas. | TextInput en filled=true : valeur color/gray/900. | Aucune. |
| open | Le rendu du focus. Seuls les champs qui s'ouvrent ont cet état : DateInput et Select. Un champ se ferme quand il perd le focus, donc open=true s'affiche toujours avec state=focus. | Select en open=true : border color/blue/400, 2 px, et la liste affichée. | Aucune. |

### Hybride

| État | Règle | Exemple | Exception |
|---|---|---|---|
| selected, current | Border-bottom color/blue/700, 2 px, et texte color/blue/700. | _Tab en selected=true : texte color/blue/700, border-bottom color/blue/700, 2 px. | Variante header de _Tab : border-bottom color/red/300, 2 px. Son texte est déjà en color/blue/700. |
| selected, current + hover | Le rendu de selected, avec un fond color/gray/100. | _Tab en selected=true et state=hover : fond color/gray/100, border-bottom color/blue/700, 2 px. | Aucune. |

### Halo

| État | Règle | Exemple | Exception |
|---|---|---|---|
| checked + hover | Le rendu de checked, avec le halo color/blue/100. | Checkbox en checked=true et state=hover : case cochée, halo color/blue/100 de 40 px. | Aucune. |

## Appliquer les principes

### Choisir le pattern d'un nouveau composant

- Un bouton, un interrupteur, une carte, une étape ou une ligne de liste suit le pattern Fond. Exemple : une nouvelle carte cliquable.
- Un champ de saisie, un lien, ou un composant dont la border est l'élément principal, suit le pattern Contour. Exemple : un nouveau champ de recherche.
- Un item d'une barre de navigation, collé à ses voisins, suit le pattern Hybride. Exemple : un nouvel item de barre d'onglets.
- Une case ou un bouton radio posé seul avec son label suit le pattern Halo. Exemple : la case « J'accepte les conditions » sous un formulaire.

### Créer et décrire les états

- Si un état ne change pas l'apparence du composant, il n'a pas de variante. Exemple : Checkbox ne change pas quand une personne appuie dessus, donc elle n'a pas de variante state=press.
- Une valeur s'écrit telle quelle, jamais comme un écart. Exemple : « fond color/blue/800 », et non « fond +100 ».
- Un libellé peut passer sur plusieurs lignes. La case d'une Checkbox, le bouton d'un Radio ou la piste d'un Switch restent alors alignés sur sa première ligne : le composant s'aligne en haut, et le halo s'accroche en haut de la case ou du bouton.

### Les composants imbriqués

- Si le composant parent est interactif lui-même, parce qu'un clic n'importe où sur lui déclenche son action, c'est lui qui prend le hover et le focus. Le composant qu'il contient ne change pas pendant ces états. Exemples : _SelectListItem, FormCard, Accordion. Seules exceptions, le Button à icône seule du ClickItem et le Button de la zone de dépôt du FileInput, qui prennent le hover en même temps que leur parent.
- Si le composant parent n'est pas interactif lui-même, il n'a pas de règle propre. Chaque composant interactif qu'il contient réagit seul et suit sa règle.

| Composant | Règle |
|---|---|
| _SelectListItem | Seuls default, hover et focus sont les siens, et sa Checkbox ne change pas pendant ces trois états. Au hover, la ligne passe en color/gray/100, et la Checkbox n'a pas de halo. Au focus, la ligne garde ce fond, et l'anneau de 2 px se place à l'intérieur de la ligne, sans écart, car la liste coupe ce qui dépasse sur ses bords. La Checkbox prend tous les autres états, checked et disabled compris. |
| FormCard | La carte prend le hover et le focus, et porte checked et tone. Son Radio ou sa Checkbox, en showLabel=false, reprend checked et tone, mais ne change pas au hover ni au focus, et n'a pas de halo. |
| PhoneInput | Les propriétés state, filled et tone décrivent le champ du numéro. L'indicatif, toujours rempli et prérempli avec +33, garde son rendu, texte et flèche en color/gray/900. Ses propres états ne sont pas encore définis. |
| Accordion | L'Accordion est cliquable en entier, par son en-tête. Il prend le hover et le focus, et son Button en iconOnly=true ne change pas. Au focus, il prend la border de focus, même en bordered=false. |
| ClickItem | Le ClickItem est cliquable en entier, et son Button en iconOnly=true reprend ses états : il passe en state=hover quand le ClickItem prend le hover, et le garde au focus. Le titre ne change pas. |
| FileInput | Le Button « Importer fichier » de la zone de dépôt prend aussi son hover quand FileInput le prend, et le garde au focus. |
