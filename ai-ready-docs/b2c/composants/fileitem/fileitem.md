# FileItem 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le FileItem présente un fichier importé par l'utilisateur, avec son nom, sa taille et l'état de son chargement. Il permet de le supprimer, et de le prévisualiser une fois importé.

## Quand l'utiliser

### À utiliser pour

- Afficher chaque fichier choisi dans un FileInput, sous sa zone de dépôt. Un FileItem par fichier.

### À ne pas utiliser pour

- Choisir ou déposer un fichier : prendre FileInput.
- Proposer un document que la page met à disposition, comme des conditions générales : prendre Link.
- Présenter une information qui n'est pas un fichier choisi par l'utilisateur : prendre ContentItem.

## Règles selon les propriétés

### status=completed

L'import du fichier est terminé, qu'il ait réussi ou échoué.

### status=processing

L'import du fichier est en cours.

### tone=error

L'import du fichier a échoué. Le FileItem garde status=completed, car l'import est terminé.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Les textes utilisent la version mobile de leur style de texte.

## Exemples

- Justificatif importé : status=completed, label « justificatif-domicile.pdf ».
- Photo en cours d'import : status=processing, label « photo-sinistre.jpg ».
- Import échoué : status=completed, tone=error, message « L'import a échoué. Supprimez le fichier, puis importez-le à nouveau. »

## Interdits

- status=processing avec tone=error.
- tone=error sans message.
- Un FileItem sans le FileInput dans lequel l'utilisateur a choisi le fichier.
- Modifier localement la taille, l'espacement ou les couleurs du FileItem, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Une icône de statut : icon/check-circle en status=completed et tone=neutral, icon/emergency-home en tone=error. En status=processing, un _Spinner prend sa place.
- Le nom du fichier, dans label, et sa taille, dans description.
- Un Button à icône seule « Prévisualiser », seulement en status=completed et tone=neutral.
- Un Button à icône seule « Supprimer », toujours affiché.
- Un message en tone=error : un HelperText d'erreur, sous le contour du FileItem. Il se règle lui aussi dans le panneau des propriétés du FileItem.

## Rédaction

- **Nom.** Le nom du fichier tel que l'utilisateur l'a choisi, extension comprise. Exemple : « justificatif-domicile.pdf ».
- **Taille.** La taille du fichier, avec son unité : Ko, Mo ou Go.
- **Message.** Ce qui a échoué, puis comment corriger, avec un verbe à l'impératif. Exemple : « L'import a échoué. Supprimez le fichier, puis importez-le à nouveau. »

## Comportement

- Chaque fichier accepté ajoute un FileItem sous la zone de dépôt du FileInput. Le code range les FileItem dans une liste, sous le titre « Vos fichiers importés : » (`FileUploadCommon.tsx:44`).
- Si le format ou la taille d'un fichier ne convient pas, le FileInput passe en tone=error dès le choix. Le FileItem passe en tone=error seulement quand l'import d'un fichier de la liste échoue.
- Le FileItem ne change pas seul de statut. Le code de la page le passe de status=processing à status=completed quand l'import se termine, ou en tone=error s'il échoue.
- Le Button « Prévisualiser » ouvre le fichier.
- Le Button « Supprimer » retire le fichier de la liste, pendant l'import comme après.

## Accessibilité

Chaque FileItem est un élément `<section>`, posé dans un `<li>` de la liste des fichiers (`ItemFileCommon.tsx:119`, `FileUploadCommon.tsx:47`).

- La `<section>` porte `aria-live="polite"`, et `aria-busy="true"` pendant l'import (`ItemFileCommon.tsx:125`).
- Le _Spinner a le rôle `status`, car l'import laisse l'utilisateur continuer. Le lecteur d'écran annonce son nom, « Chargement en cours », sans interrompre sa lecture.
- icon/check-circle et icon/emergency-home sont décoratives, et masquées aux lecteurs d'écran.
- Le message d'erreur a le rôle `alert`, et le lecteur d'écran l'annonce dès qu'il apparaît.
- Chaque Button à icône seule porte un nom accessible qui cite le fichier : « Prévisualiser le fichier <nom> » ou « Supprimer le fichier <nom> ».
- Chaque Button affiché entre dans l'ordre de tabulation, et s'active avec Entrée ou Espace. Le focus reste toujours visible.
- Les textes contrastent avec le fond à 4,5:1 au moins (WCAG). Les icônes de statut et le contour atteignent au moins 3:1.

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-form-fileupload-itemfile--itemfile).

Code source : [dossier ItemFile sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Form/FileUpload/ItemFile).

Détail de l'implémentation : [page FileUpload du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/04-form-misc.md#fileupload), qui décrit aussi `ItemFile`.

Cette fiche sur GitHub : [fileitem.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/fileitem/fileitem.md).

Import :

```tsx
import { ItemFile } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<ItemFile
  file={file}
  isLoading={isUploading}
  errorMessage={uploadError}
  onPreview={(f) => previewFile(f)}
  onRemove={(f) => removeFile(f)}
  previewProps={{ "aria-label": `Prévisualiser le fichier ${file.name}` }}
  removeProps={{ "aria-label": `Supprimer le fichier ${file.name}` }}
/>
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| FileItem | `ItemFile` |
| status=processing | `isLoading` |
| tone=error et le message | `errorMessage`, dont la présence suffit à passer en erreur |
| Le nom et la taille | Calculés depuis `file`, l'objet `File` choisi par l'utilisateur |
| Le cadre file, avec label et description | `ContentItemMonoCore`, avec l'icône de statut dans `leftComponent` |
| Le Button à icône seule « Prévisualiser » | Un `ClickIcon`, avec `onPreview` et `previewProps` |
| Le Button à icône seule « Supprimer » | Un `ClickIcon`, avec `onRemove` et `removeProps` |

La propriété breakpoint de Figma n'a pas d'équivalent dans le code. Quand `errorMessage` et `isLoading` sont donnés ensemble, l'erreur l'emporte (`ItemFileCommon.tsx:107`). Le composant accepte les attributs d'une `<section>`, sauf `children` (`ItemFileCommon.tsx:55`). Il s'utilise dans `FileUpload`, qui le range dans la liste des fichiers.

## Noms à ne pas employer

ItemFile, _FileUploadItem, FileUploadItem, ligne de fichier, pièce jointe.

Ces noms désignent FileItem. Le seul nom à employer est FileItem, sauf dans le code, où le composant s'appelle `ItemFile`.

## Décisions

- **1.0.0 - 15/12/26.** FileItem devient un composant publié, rangé dans Forms à côté de FileInput. Avant, _FileUploadItem était un sous-composant, utilisé seulement par le template FileUpload : un designer qui posait un FileInput ne pouvait pas afficher la liste des fichiers. Le code exporte lui aussi ce composant à part, sous le nom `ItemFile` (`prospect.ts:68`).
- **1.0.0 - 15/12/26.** Le nom FileItem suit celui de FileInput. Le code dit `ItemFile`, comme il dit `InputFile` pour FileInput.
- **1.0.0 - 15/12/26.** Le nom et la taille sont deux textes du FileItem, label et description, qui remplacent l'ancien ContentItemMono. Le nom est en color/gray/900, et la taille en color/gray/600. Un ContentItem de type none aurait mis le nom en color/gray/700, la couleur de son subtitle.
- **1.0.0 - 15/12/26.** L'icône de statut et le _Spinner de l'import prennent la même place, à gauche du nom.
- **1.0.0 - 15/12/26.** Les deux actions sont des Button secondary à icône seule, comme dans ClickItem. Ils remplacent l'ancien ClickIcon, archivé.
- **1.0.0 - 15/12/26.** Le _Spinner de l'import garde sa couleur par défaut, bleue, comme dans le code (`ItemFileCommon.tsx:108`).
- **1.0.0 - 15/12/26.** Les icônes viennent de la librairie Figma Fondations Canopée : icon/check-circle en color/green/700, icon/emergency-home en color/red/600, icon/visibility et icon/delete. L'erreur prend icon/emergency-home, comme le HelperText et l'Alert, pour qu'une erreur n'ait qu'une icône dans Canopée.
- **1.0.0 - 15/12/26.** Le Button « Prévisualiser » n'apparaît qu'une fois l'import terminé, comme dans le code (`ItemFileCommon.tsx:136`). Un fichier en cours d'import ou en erreur n'a rien à montrer.
- **1.0.0 - 15/12/26.** Un import échoué se règle avec status=completed et tone=error, et non avec une valeur error ajoutée à status. status dit l'étape de l'import, et tone ce que cette étape signifie, comme le prévoit la nomenclature des propriétés.
- **1.0.0 - 15/12/26.** FileItem n'a pas de propriété _theme : Canopée ne garde que le thème prospect.
- **1.0.0 - 15/12/26.** En breakpoint=1024, l'icône de statut passe de 24 à 32 px, avec icon/size/large, comme dans l'Alert. Le _Spinner de l'import garde 24 px, sa taille small, centré dans un cadre status de 32 px : le nom du fichier ne bouge pas à la fin de l'import. En breakpoint=0, tout reste à 24 px.
- **1.0.0 - 16/12/26.** Le nom du fichier est la propriété label, en label/1/regular, et non plus title : la page Typographies réserve la famille title au titre d'un composant, et la famille label au texte court qui nomme un élément. Le rendu ne change pas, car label/1 et subtitle/1 ont les mêmes tailles en B2C.

## Points ouverts

- **Couleurs et espacements dans le code.** Le code met le contour en bleu foncé (`ItemFileApollo.css:6`), alors que Figma le met en color/gray/500. Le code espace aussi les deux actions de 16 px (`ItemFileApollo.css:11`), contre 24 px dans Figma. En attendant : signaler.
- **Rôle du _Spinner dans le code.** Le code laisse au _Spinner son rôle `alert` par défaut, au lieu de `status` (`ItemFileCommon.tsx:108`). En attendant : signaler.
- **Noms des actions dans le code.** Le code nomme les actions « Previsualiser le fichier », sans accent, et « Suppression du fichier » (`ItemFileCommon.tsx:140` et `147`). En attendant : passer les noms de cette fiche par `previewProps` et `removeProps`.
- **Icône d'erreur dans le code.** Le code affiche `error-fill.svg` (`ItemFileCommon.tsx:2`), et non icon/emergency-home. En attendant : icon/emergency-home.
- **Taille de l'icône dans le code.** Le code affiche l'icône de statut en taille small, sur tous les écrans (`ItemFileCommon.tsx:111`), contre 32 px en breakpoint=1024 dans Figma. En attendant : signaler.
- **Format de la taille.** Figma écrit « 0.12Mo », et le code « 0.1 Mo », avec un seul chiffre après le point (`ItemFileCommon.tsx:77`). En attendant : signaler.
- **Fichier importé sans annonce.** Le lecteur d'écran annonce l'import en cours et l'erreur, mais rien ne dit que l'import est terminé : l'icône de statut est masquée. En attendant : signaler.
- **Ouverture de l'aperçu.** La façon d'ouvrir le fichier, dans un nouvel onglet ou dans la page, n'est pas définie. En attendant : signaler.
- **Confirmation avant une suppression.** Le besoin d'une confirmation avant de retirer un fichier n'est pas défini. En attendant : signaler.
- **Focus après une suppression.** La place du focus après la suppression d'un fichier n'est pas définie. En attendant : signaler.
- **Nom trop long.** Le comportement d'un nom de fichier plus long que la place disponible n'est pas défini. En attendant : signaler.
- **Avertissement sur un fichier.** Un avertissement qui porte sur un seul fichier, comme un fichier lourd, devrait s'afficher dans son FileItem. FileItem n'a pas de ton d'avertissement, et le code non plus. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
