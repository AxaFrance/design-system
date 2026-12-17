# Alert 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

L'Alert affiche un message court et important, sans interrompre ce que fait l'utilisateur.

## Quand l'utiliser

### À utiliser pour

- Un message qui concerne une partie de l'écran, posé à côté d'elle. Exemple : une erreur de paiement au-dessus du formulaire de carte bancaire.
- Plusieurs messages du même endroit, affichés un à la fois, avec showPagination=true.

### À ne pas utiliser pour

- Un message qui concerne toute la page ou tout le service, comme une maintenance prévue : prendre Banner.
- L'erreur d'un seul champ de formulaire : prendre le HelperText d'erreur du champ.
- Le résultat d'une action : prendre le HelperText de l'élément concerné. Une action qui ne se rattache à aucun élément, comme une demande envoyée : Non documenté.
- Une information qui demande une réponse avant de continuer : prendre Dialog en type confirmation, pour une question courte à deux réponses.

## Règles selon les propriétés

### tone=neutral

Une information générale, sans enjeu particulier.

### tone=information

Une information utile pour la suite du parcours. C'est la valeur par défaut.

### tone=success

Une situation favorable que l'utilisateur doit connaître, comme un dossier complet ou un contrat actif.

### tone=warning

Un risque ou une conséquence à connaître avant d'agir.

### tone=error

Un échec, que l'utilisateur doit corriger pour continuer.

### showPagination=true

Plusieurs messages au même endroit. L'Alert en affiche un à la fois, et la pagination passe de l'un à l'autre. Chaque message garde son propre ton, son titre, sa description et son lien.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Les textes utilisent leur taille mobile.

## Exemples

- Paiement refusé : tone=error, title « Paiement refusé », description « Votre carte a été refusée. Vérifiez sa date d'expiration. », lien « Modifier la carte ».
- Dossier complet : tone=success, title « Dossier complet », description « Nous avons reçu tous vos justificatifs. », sans lien.
- Document à fournir : tone=warning, title « Justificatif manquant », description « Ajoutez votre justificatif de domicile avant le 15 décembre. », lien « Ajouter le document ».
- Nouvelle attestation : tone=information, title « Nouvelle attestation », description « Votre attestation 2027 est disponible. », lien « Télécharger l'attestation ».
- Horaires du service client : tone=neutral, title « Horaires », description « Nos conseillers vous répondent du lundi au vendredi, de 9 h à 18 h. », sans lien.
- Trois messages sur un contrat : showPagination=true, compteur « Page 1 sur 3 », premier message en tone=error.

## Interdits

- showPagination=true avec un seul message.
- showPagination=true avec showFooter=false : la pagination disparaît avec le pied de l'Alert. Voir les points ouverts.
- Un Button à la place du lien, même si le code l'accepte. Voir les points ouverts.
- Un ton qui ne correspond pas au message, comme tone=success pour annoncer une erreur.
- Modifier localement la couleur, l'icône ou l'arrondi, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Une description, obligatoire.
- Un titre, facultatif, affiché par showTitle, sur une ligne de préférence.
- Un lien au plus, affiché par showFooter, qui mène vers l'action à faire ou vers plus de détails.
- Le lien est un Link, à sa taille et à ses couleurs par défaut. Il n'affiche son icône de droite que s'il ouvre un nouvel onglet, comme le prévoit la fiche Link.
- L'icône vient du ton. Le designer ne la choisit pas.
- Avec showPagination=true, la pagination s'affiche à gauche du lien. La Pagination de l'Alert reste en breakpoint=0, avec le compteur, même quand l'Alert est en breakpoint=1024. Une Alert avec pagination et sans lien : Non documenté (voir les points ouverts).

## Rédaction

- Le titre résume le message en quelques mots, sans point final. Exemple : « Paiement refusé ».
- La description explique ce qui se passe, puis ce que l'utilisateur peut faire, en une ou deux phrases.
- Le libellé du lien suit les règles de rédaction de la fiche Link.
- Le ton se comprend aussi par les mots, sans compter sur la couleur ni sur l'icône.

## Comportement

- L'Alert reste affichée tant que la situation dure. Elle n'a pas de bouton de fermeture, et ne disparaît jamais d'elle-même, comme le recommande l'ARIA Authoring Practices Guide.
- Avec showPagination=true, les flèches affichent le message précédent ou suivant. La pagination suit les règles de la fiche Pagination, avec un message par page.
- Avec showPagination=true, la pagination et le lien restent sur la même ligne en desktop comme en mobile. Quand la place manque, le lien passe sous la pagination.
- Un clic sur le lien mène vers l'action ou la page qu'il annonce.
- L'ordre des messages quand il y en a plusieurs, et ce que devient un message résolu : Non documenté.
- Dans une maquette, l'Alert se pose en Fill container, car elle prend la largeur de son conteneur dans le code.

## Accessibilité

Un élément `<section>`. Il porte `role="alert"` en tone=error et en tone=warning, et `role="status"` dans les autres tons. Le titre est un titre HTML, `<h4>` par défaut. L'icône est décorative et n'est pas annoncée. Avec showPagination=true, la pagination suit l'accessibilité de la fiche Pagination.

- L'Alert ne prend pas le focus quand elle apparaît. L'utilisateur continue ce qu'il faisait.
- En tone=error ou tone=warning, l'Alert est annoncée dès qu'elle apparaît ou change, en coupant ce que lit le lecteur d'écran. Dans les autres tons, elle est annoncée sans couper sa lecture. Une Alert déjà présente au chargement de la page n'est en général pas annoncée. Comment signaler une Alert affichée après un rechargement, comme un paiement refusé : Non documenté.
- Le niveau du titre suit la structure de la page. Exemple : `<h3>` dans une section qui a un `<h2>`.
- Avec showPagination=true, la pagination s'appelle « Pagination des messages ». Ses flèches s'appellent « Message précédent » et « Message suivant ».
- La touche Tab atteint la pagination puis le lien, dans l'ordre.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte.
- Sur le fond des cinq tons, le titre atteint 16,6:1 au moins, et la description 7,3:1 au moins.
- Le lien atteint 12,9:1 au moins, sur tous les fonds.
- Avec showPagination=true, le compteur, en color/gray/700 sur le fond color/white de la pagination, atteint 8,5:1.

Références : [ARIA Authoring Practices Guide, Alert Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), [MUI, Alert](https://mui.com/material-ui/react-alert/) et [Carbon, Notification](https://carbondesignsystem.com/components/notification/usage/).

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-message--message). Avec plusieurs messages, Storybook de MultiMessage : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-multimessage--multimessage).

Code source : [dossier Message sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Message), et [dossier MultiMessage](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/MultiMessage) pour plusieurs messages.

Détail de l'implémentation : [page Message du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/06-message-feedback.md#message).

Cette fiche sur GitHub : [alert.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/alert/alert.md).

Import :

```tsx
import { Message, MultiMessage } from "@axa-fr/canopee-react/prospect";
```

Les exemples importent aussi `Link`, et le type de la liste des messages avec `import { type MultiMessageItem }`, depuis le même chemin.

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<Message
  variant="error"
  title="Paiement refusé"
  heading="h3"
  action={<Link href="/paiement">Modifier la carte</Link>}
>
  Votre carte a été refusée. Vérifiez sa date d'expiration.
</Message>
```

Exemple avec plusieurs messages :

```tsx
const messages: MultiMessageItem[] = [
  {
    variant: "error",
    title: "Paiement refusé",
    children: "Votre carte a été refusée. Vérifiez sa date d'expiration.",
    action: <Link href="/paiement">Modifier la carte</Link>,
  },
  {
    variant: "information",
    title: "Nouvelle attestation",
    children: "Votre attestation 2027 est disponible.",
  },
];

<MultiMessage items={messages} heading="h3" />
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| Alert | `Message` |
| Alert avec showPagination=true | `MultiMessage`, qui affiche un `Message` à la fois |
| tone | `variant` |
| tone=success | `variant="validation"` |
| title | `title` |
| description | `children` |
| showTitle | Sans équivalent, `title` est omis |
| showFooter et le lien | `action`, qui accepte un Link ou un Button |
| showPagination | Sans équivalent, MultiMessage affiche la pagination dès que `items` contient plus d'un message |
| L'icône | Sans équivalent, le code la choisit selon `variant` |
| La taille de l'icône | `iconSize`, 24 par défaut |
| breakpoint | Sans équivalent, une media query change la taille du titre à partir de 1024 px |

`heading` règle le niveau du titre, `h4` par défaut. MultiMessage accepte aussi `defaultActiveIndex`, le premier message affiché, et `activeIndex` avec `onChangeActive`, pour que la page choisisse le message affiché. `prevLabel` et `nextLabel` renomment les flèches, et `prevButtonProps` et `nextButtonProps` leur passent d'autres attributs. Une liste `items` vide n'affiche rien. Un `activeIndex` hors de la liste affiche le premier ou le dernier message.

## Noms à ne pas employer

Message, MultiMessage, notification, inline notification, callout, encart, message d'alerte.

Ces noms désignent Alert. Le seul nom à employer est Alert, sauf dans le code, où le composant s'appelle `Message`, ou `MultiMessage` en showPagination=true.

## Décisions

- **1.0.0 - 23/11/26.** Le composant s'appelle Alert, le nom standard du marché, comme dans MUI. Le code l'appelle Message, et MultiMessage quand il affiche plusieurs messages.
- **1.0.0 - 23/11/26.** Dans Figma, les thèmes prospect et client partagent une seule Alert. Les variantes ne différaient que par l'arrondi, 8 px en prospect et 12 px en client. L'Alert garde 8 px.
- **1.0.0 - 23/11/26.** Remplacée en partie le 11/12/26, pour tone=error. Les icônes viennent de la librairie Figma Fondations Canopée, comme dans le code : icon/info en tone=neutral, icon/emoji-objects en tone=information, icon/check-circle en tone=success, icon/warning en tone=warning et icon/error en tone=error.
- **1.0.0 - 23/11/26.** Remplacée en partie le 15/12/26, pour les textes. Les textes et l'icône prennent le palier 700 de leur ton dans les cinq tons, comme le Tag. Les tons restent alignés, et chacun atteint le contraste AA du WCAG.
- **1.0.0 - 23/11/26.** L'Alert n'a qu'un lien, comme le code n'accepte qu'une action, et comme Carbon le fait pour ses notifications. Le deuxième lien de l'ancienne Alert de Figma est retiré.
- **1.0.0 - 23/11/26.** showPagination remplace l'ancienne Alert à plusieurs messages de Figma, qui est supprimée. La pagination reste en compteur, comme le code l'impose même en desktop.
- **1.0.0 - 23/11/26.** En mobile, l'ancienne Alert à plusieurs messages de Figma plaçait le lien au-dessus de la pagination. L'Alert suit le code, avec la pagination d'abord et le lien à sa droite, ou en dessous quand la place manque.
- **1.0.0 - 23/11/26.** Toutes les variantes ont les mêmes calques. La pagination est masquée tant que showPagination=false.
- **1.0.0 - 23/11/26.** L'Alert a une propriété breakpoint, avec une variante par largeur d'écran : breakpoint=1024 pour desktop et breakpoint=0 pour mobile. La valeur par défaut est breakpoint=1024.
- **1.0.0 - 23/11/26.** Par défaut, le lien n'a pas d'icône, et son texte est « Label », comme celui de tout composant. L'icône icon/open-in-new reste à afficher pour un lien qui ouvre un nouvel onglet.
- **1.0.0 - 01/12/26.** showFooter affiche ou masque tout le pied de l'Alert, avec le lien et la pagination. Il remplace showActions, dont le nom laissait croire qu'il ne masquait que le lien. Le pied reste un seul calque, car Figma ne replie pas un cadre dont tout le contenu est masqué.
- **1.0.0 - 10/12/26.** La description passe en body/2/regular, comme celle du Banner. En body/1, elle aurait la même taille que le titre en mobile.
- **1.0.0 - 11/12/26.** Remplacée le 15/12/26. En tone=error, l'icône passe de icon/error à icon/dangerous, pour mieux distinguer l'erreur de l'avertissement : les icônes des deux tons étaient trop proches. Pour tone=error, cette décision remplace celle du 23/11/26 sur les icônes.
- **1.0.0 - 15/12/26.** En tone=error, l'icône passe de icon/dangerous à icon/emergency-home. HelperText et FileItem prennent la même, pour qu'une erreur n'ait qu'une icône dans Canopée. Pour tone=error, cette décision remplace celle du 11/12/26 sur les icônes.
- **1.0.0 - 15/12/26.** Dans les cinq tons, le titre passe en color/gray/900 et la description en color/gray/700. Seule l'icône garde le palier 700 de son ton. Pour les textes, cette décision remplace celle du 23/11/26 sur les couleurs.
- **1.0.0 - 15/12/26.** En breakpoint=1024, l'icône passe de 24 à 32 px, avec icon/size/large. En breakpoint=0, elle reste à 24 px, avec icon/size/medium.

## Points ouverts

- **Deux actions.** Le code n'accepte qu'une action par message (`MessageCommon.tsx:24`). Un message qui aurait besoin de deux actions n'a pas de réponse. En attendant : signaler.
- **Pagination sans lien.** Dans Figma, la pagination ne s'affiche qu'avec showFooter=true. Le code permet plusieurs messages sans action (`MultiMessageFooter.tsx:36`). En attendant : signaler.
- **Compteur des messages.** Le compteur dit « Page 1 sur 3 » pour des messages, car MultiMessage reprend le texte de la Pagination (`PaginationCommon.tsx:68`). En attendant : signaler.
- **Nom de la pagination.** Le code impose le nom « Pagination des messages » (`MultiMessageFooter.tsx:43`). Deux Alert à plusieurs messages sur un même écran ont une pagination du même nom. En attendant : signaler.
- **Rôle dans le plugin Copilot.** Le plugin n'annonce aucun rôle hors tone=error et tone=warning (`06-message-feedback.md:39`). Le code pose `role="status"` (`Message.helpers.ts:10`). Le plugin ne documente pas MultiMessage. En attendant : le code fait foi.
- **Rendu dans le code.** En tone=warning, le fond prend une couleur rouge (`MessageApollo.css:37`). Les couleurs viennent de l'ancienne palette (`MessageApollo.css:5`). Le titre mesure 16 px en mobile et 18 px en desktop (`MessageApollo.css:11`, `MessageApollo.css:20`), contre 18 et 20 px dans Figma. Avec plusieurs messages, le pied est écarté de 24 px, contre 8 px dans Figma : ces 24 px viennent d'une marge de 20 px (`MultiMessageCommon.css:10`) et d'un écart de 4 px entre les lignes du message (`MessageCommon.css:29`). L'icône y est écartée du texte de 16 px (`MultiMessageApollo.css:4`), contre 8 px dans Figma. En attendant : signaler.
- **Annonce d'un changement de message.** Avec plusieurs messages, le code change le contenu et le rôle d'une même zone (`MultiMessageCommon.tsx:83`). L'annonce de chaque nouveau message par les lecteurs d'écran n'est pas vérifiée. En attendant : tester avec un lecteur d'écran, et signaler.
- **Focus d'une flèche désactivée.** La flèche se désactive alors qu'elle a le focus, sur le premier ou le dernier message (`PaginationCommon.tsx:62`, `PaginationCommon.tsx:79`). La place du focus n'est pas définie. En attendant : signaler.
- **Alert au chargement de la page.** Une Alert affichée après un rechargement, comme un paiement refusé, n'est ni annoncée ni mise au focus. La façon de la signaler n'est pas définie. En attendant : signaler.
- **Ordre des messages.** L'ordre des messages, et ce que devient un message résolu, ne sont pas définis. En attendant : signaler.
- **Résultat d'une action sans élément.** Aucun composant n'affiche le résultat d'une action qui ne se rattache à aucun élément, comme une demande envoyée. Un composant qui s'affiche un temps puis disparaît, de type toast, reste à créer. En attendant : signaler.
- **Fond de tone=success.** Le fond très pâle de tone=success se distingue mal d'une page blanche, comme pour le Tag. En attendant : signaler.
- **Action sur place.** Une action qui ne mène pas à une autre page, comme réessayer un envoi, demande un Button, que l'Alert n'accepte pas. Le code et le plugin Copilot en acceptent un (`MessageCommon.tsx:24`, `06-message-feedback.md:51`). En attendant : signaler.
- **Couleur des textes dans le code.** Le code donne au titre et à la description la couleur du ton (`MessageApollo.css:8`), alors que Figma les met en gris. En attendant : signaler.
- **Taille de l'icône dans le code.** Le code affiche l'icône à 24 px sur tous les écrans (`MessageCommon.tsx:43`), contre 32 px en breakpoint=1024 dans Figma. En attendant : signaler.
- **Icône d'erreur dans le code.** En tone=error, le code affiche encore `error-fill.svg`, le fichier de icon/error (`constants.ts:3`), alors que Figma prend icon/emergency-home. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
