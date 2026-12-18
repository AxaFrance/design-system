# HelperText 1.0.0

Utilise des design tokens qui ne sont pas encore dans une version publiée de Canopée.

## Description

Le HelperText est un message court, sous un élément, qui aide à s'en servir ou répond à une action. Son sens se règle avec tone : error par défaut, success, warning ou neutral.

## Quand l'utiliser

### À utiliser pour

- Dire ce qui ne va pas dans une saisie, sous le champ concerné. Exemple : « Renseignez votre e-mail. » sous TextInput.
- Confirmer qu'une action a abouti, sous l'élément concerné. Exemple : « Modifications enregistrées ».
- Attirer l'attention sur une information importante qui ne bloque pas. Exemple : « Cette adresse e-mail semble erronée. Si c'est bien la vôtre, vous pouvez continuer. »
- Aider à remplir un champ ou à se servir d'un élément, avant toute action. Exemple : « Format attendu : JJ/MM/AAAA ».
- Donner le résultat d'une action sous un élément qui n'est pas un champ : une étape de Stepper, une cellule de tableau, une valeur de ContentItemDuo.

### À ne pas utiliser pour

- Nommer un champ : prendre FormLabel.
- Un message qui concerne tout un formulaire : prendre Alert. Un message qui concerne toute la page : prendre Banner.
- Le résultat d'une action qui ne se rattache à aucun élément, comme une demande envoyée : Non documenté.
- Donner le statut ou la catégorie d'un élément : prendre Tag. Exemple : « Suspendue » sur une carte.
- Une action ou un lien : prendre Button ou Link.
- Un message qui répète ce que l'interface dit déjà : ne rien ajouter.

## Règles selon les propriétés

### tone=success

Une action réussie. Exemple : « Modifications enregistrées ».

### tone=error

Une saisie incorrecte ou une action qui a échoué. Quand l'utilisateur peut corriger, le texte dit quoi faire. Exemple : « Renseignez votre prénom. »

### tone=warning

Une information importante qui ne bloque pas. Exemple : « Cette adresse e-mail semble erronée. Si c'est bien la vôtre, vous pouvez continuer. »

### tone=neutral

Une aide pour remplir un champ ou se servir d'un élément : le format attendu, une contrainte, l'usage de la donnée. Exemple : « Format attendu : JJ/MM/AAAA ».

### showIcon=false

Une aide, avec tone=neutral, s'affiche sans icône.

### breakpoint=0

Sur un écran de moins de 1024 px de large. Le texte utilise la version mobile de son style de texte.

## Exemples

- E-mail obligatoire laissé vide, après l'envoi du formulaire : tone=error, « Renseignez votre e-mail. »
- Numéro de téléphone au mauvais format : tone=error, « Saisissez un numéro français de 10 chiffres. »
- Adresse e-mail inhabituelle, mais acceptée : tone=warning, « Cette adresse e-mail semble erronée. Si c'est bien la vôtre, vous pouvez continuer. »
- Coordonnées enregistrées : tone=success, « Modifications enregistrées ».
- Date de naissance à saisir : tone=neutral, showIcon=false, « Format attendu : JJ/MM/AAAA ».

## Interdits

- Choisir tone pour sa couleur plutôt que pour son sens. À éviter : tone=success pour mettre un texte en vert.
- showIcon=false avec tone=success, tone=error ou tone=warning.
- tone=success sous un champ : une saisie correcte n'a pas besoin de confirmation.
- Modifier localement la taille, l'icône ou les couleurs, dans Figma comme en CSS. Un besoin particulier se traite avec l'équipe design system.

## Contenu

- Un texte, obligatoire, qui se remplit par la propriété message.
- Sous un champ comme TextInput, l'aide et le message en tone=error ou tone=warning sont deux HelperText. Chacun reçoit son texte dans sa propriété message.
- Une icône, qui dépend de tone et ne se remplace pas. Seul tone=neutral permet de la masquer.

## Rédaction

- Une formulation factuelle et sobre.
- Pour confirmer un résultat ou donner un format : un nom ou un participe passé, sans phrase. Exemple : « Modifications enregistrées ». À éviter : « Vos modifications ont bien été enregistrées ».
- Avec tone=warning : une ou deux phrases complètes, terminées par un point.
- Pour demander une action : une phrase complète, qui commence par un verbe à l'impératif et se termine par un point. Exemple : « Signez le mandat pour continuer. »
- Une majuscule au début seulement.
- La longueur maximale du texte : Non documenté.

## Comportement

- Le HelperText ne réagit ni au clic ni au clavier.
- Sous un champ, l'aide en tone=neutral et le message en tone=error ou tone=warning s'affichent l'un sous l'autre. Une consigne reste ainsi lisible quand une erreur apparaît.
- tone=error s'affiche après une interaction : quand l'utilisateur quitte le champ, envoie le formulaire ou lance l'action. Il disparaît quand le problème est corrigé.
- Le composant qui contient le HelperText, comme un champ, règle sa largeur. Le texte passe à la ligne quand il dépasse cette largeur.

## Accessibilité

Un élément `<small>`.

- L'élément concerné, comme un champ, porte `aria-describedby`, qui reprend l'`id` du HelperText. Le lecteur d'écran lit ainsi le message avec l'élément.
- Un message tone=error qui apparaît après une interaction porte `role="alert"`, pour être annoncé tout de suite. Les autres messages, y compris un message tone=error affiché dès le chargement, n'ont pas de rôle ARIA : le lien par `aria-describedby` suffit.
- L'icône est décorative et masquée au lecteur d'écran avec `aria-hidden="true"`. Le sens passe par le texte, jamais par la couleur ou l'icône seule.
- Sauf en tone=neutral, le message commence par un texte masqué à l'écran, lu par le lecteur d'écran, qui donne son ton : « Succès : », « Erreur : » ou « Attention : ». Exemple : le lecteur d'écran lit « Erreur : Renseignez votre e-mail. » L'aide, en tone=neutral, se lit sans ce texte.
- Le WCAG demande un contraste de 4,5:1 au moins pour un texte. Sur fond blanc, le texte atteint 5,9:1 en tone=error, 5,2:1 en tone=warning, 5,3:1 en tone=success et 5,7:1 en tone=neutral.
- Le HelperText ne reçoit pas le focus et n'entre pas dans l'ordre de tabulation.
- Le message suit l'élément concerné dans le DOM, juste après lui.

## Code

Storybook : [prospect](https://axafrance.github.io/design-system/prospect/react/latest/?path=/docs/components-form-itemmessage--itemmessage).

Code source : [dossier ItemMessage sur GitHub](https://github.com/AxaFrance/design-system/tree/main/packages/canopee-react/src/prospect-client/Form/ItemMessage).

Détail de l'implémentation : [page ItemMessage du plugin Copilot](https://github.com/AxaFrance/design-system/blob/main/plugins/canopee-prospect-client/skills/canopee-prospect-client/references/04-form-misc.md#itemmessage).

Cette fiche sur GitHub : [helpertext.md](https://github.com/AxaFrance/design-system/blob/main/ai-ready-docs/b2c/composants/helpertext/helpertext.md).

Import :

```tsx
import { ItemMessage } from "@axa-fr/canopee-react/prospect";
```

L'import du composant charge aussi ses styles. Il n'y a pas de CSS à importer en plus.

Exemple :

```tsx
<ItemMessage id="email-message" messageType="error" message="Renseignez votre e-mail." />
```

Écarts entre Figma et le code :

| Figma | Code |
|---|---|
| HelperText | `ItemMessage` |
| tone | `messageType` |
| message | `message` |
| tone=neutral | Prop `helper` du champ, affichée sans icône et hors ItemMessage |
| showIcon | Sans équivalent, l'icône est toujours affichée |

Sans équivalent dans Figma : `id`. Sans `message`, le composant n'affiche rien. Dans le code, d'autres composants affichent un ItemMessage avec `message` et `messageType` : InputText, TextArea, InputDate, InputPhone, Dropdown, DropdownMultiSelect (`DropdownMultiSelectCommon.tsx:199`), CheckboxText, CardCheckbox, CardRadioGroup, InputFile, ContentItemDuo et Stepper. Dans Stepper, `messageType` vaut `success` par défaut. ItemFile affiche un message d'erreur avec sa prop `errorMessage`.

breakpoint n'a pas d'équivalent dans le code. Une media query agrandit le texte à partir de 1024 px.

## Noms à ne pas employer

FormHelperText, texte d'aide, message d'erreur, message de validation, hint.

Ces noms désignent HelperText. Le seul nom à employer est HelperText, sauf dans le code, où le composant s'appelle `ItemMessage`.

## Décisions

- **1.0.0 - 16/11/26.** Dans Figma, les thèmes prospect et client partagent un seul HelperText. Ils ne différaient que par la largeur d'exemple du composant.
- **1.0.0 - 16/11/26.** Le HelperText a une propriété breakpoint, avec une variante par largeur d'écran : breakpoint=1024 pour desktop et breakpoint=0 pour mobile. La valeur par défaut est breakpoint=1024.
- **1.0.0 - 16/11/26.** tone=neutral est ajouté pour l'aide à la saisie, comme le helper text de Material Design et de Carbon.
- **1.0.0 - 16/11/26.** showIcon masque l'icône, seulement avec tone=neutral. Une aide se lit sans icône, comme dans Material Design et Carbon. Dans les autres tons, l'icône double le sens du texte, pour qu'il ne repose pas sur la couleur seule. L'ancienne documentation du B2C interdisait de masquer l'icône, quel que soit le ton.
- **1.0.0 - 16/11/26.** Les icônes viennent de Fondations Canopée, à la taille icon/size/extra-small.
- **1.0.0 - 17/11/26.** tone=error est la valeur par défaut, car un HelperText sert d'abord à signaler une erreur sous un champ.
- **1.0.0 - 17/11/26.** Dans Figma, le HelperText s'adapte à la longueur de son texte. Le composant qui le contient, comme un champ, règle sa largeur et le retour à la ligne.
- **1.0.0 - 18/11/26.** Le texte et l'icône prennent le palier 600 dans tous les tons, comme la bordure d'un champ en tone=error ou tone=warning. Le palier 700 de l'ancienne version n'est plus utilisé.
- **1.0.0 - 19/11/26.** Sous un champ, l'aide et le message sont deux HelperText qui s'affichent l'un sous l'autre, comme `helper` et `message` dans le code.
- **1.0.0 - 01/12/26.** Remplacée en partie le 10/12/26, pour le nom. FormHelperText devient un composant publié, et non plus un sous-composant nommé _FormHelperText, car il se pose aussi seul, sous un élément qui n'est pas un champ de Canopée. Son nom suit le FormHelperText de MUI, et le code l'exporte déjà à part, sous le nom ItemMessage.
- **1.0.0 - 02/12/26.** tone=success confirme une action, jamais une saisie : un champ n'affiche pas de message de succès.
- **1.0.0 - 02/12/26.** En tone=neutral, l'aide ne commence par aucun texte masqué : le lecteur d'écran la lit telle quelle, avec le champ. Un texte « Information : » ferait croire au ton information d'Alert, de Banner et de Tag.
- **1.0.0 - 10/12/26.** Le composant s'appelle HelperText, et non plus FormHelperText, car il se pose aussi sous un élément qui n'est pas un champ, comme une étape de Stepper ou une valeur de ContentItemDuo. Il garde le terme helper text de MUI, sans le préfixe Form. Pour le nom, cette décision remplace celle du 01/12/26.
- **1.0.0 - 11/12/26.** Remplacée le 15/12/26. En tone=error, l'icône passe de icon/error à icon/dangerous, comme dans l'Alert, pour mieux distinguer l'erreur de l'avertissement : les icônes des deux tons étaient trop proches.
- **1.0.0 - 15/12/26.** En tone=error, l'icône passe de icon/dangerous à icon/emergency-home, comme dans l'Alert, pour qu'une erreur n'ait qu'une icône dans Canopée. Cette décision remplace celle du 11/12/26.

## Points ouverts

- **Aide à la saisie dans le code.** Le code affiche l'aide avec la prop `helper` du champ, et non avec ItemMessage (`InputTextCommon.tsx:95`). Le code n'a pas de quoi masquer l'icône d'un ItemMessage. En attendant : signaler.
- **Lien au champ dans le code.** Le code relie le message tone=error au champ avec `aria-errormessage`, et réserve `aria-describedby` à l'aide et au message tone=success (`InputTextCommon.tsx:62`). En attendant : signaler.
- **Couleurs dans le code.** Le code affiche tone=error et tone=warning dans un rouge et un orange plus clairs que Figma, à environ 4,7:1 sur fond blanc (`ItemMessageAll.css:3`). En attendant : signaler.
- **Longueur.** La longueur maximale du texte n'est pas fixée. En attendant : signaler.
- **Taille du texte dans le code.** Le code affiche 16 px en desktop et 14 px en mobile, contre 14 px et 12 px dans Figma depuis la mise à jour du style de texte le 16/11/26. En attendant : signaler.
- **Espace entre l'icône et le texte dans le code.** Le code a 8 px, contre 4 px dans Figma. En attendant : signaler.
- **Annonce dans le code.** Le code met `role="alert"` sur tous les messages error et warning, même affichés dès le chargement, et `aria-live="assertive"` sur tous les tons, success compris. En attendant : la rubrique Accessibilité de cette fiche s'applique.
- **Texte masqué du ton dans le code.** Le code n'ajoute pas le texte masqué qui donne le ton au lecteur d'écran. Cette règle reprend celle de GOV.UK. En attendant : signaler.
- **Page Storybook.** Sa documentation appelle la prop `type`, alors que le composant attend `messageType`. En attendant : la fiche fait foi.
- **tone=neutral sans source B2C.** L'ancienne documentation du B2C n'a pas de ton neutre, mais le code a déjà une aide à la saisie, la prop `helper` des champs. Cette fiche en fait un ton, comme les design systems du marché. En attendant : il s'applique.
- **Résultat d'une action sans élément.** Aucun composant n'affiche le résultat d'une action qui ne se rattache à aucun élément, comme une demande envoyée. Un composant de type toast reste à créer. En attendant : signaler.
- **Icône d'erreur dans le code.** En tone=error, le code affiche encore `error-fill.svg`, le fichier de icon/error (`ItemMessage.tsx:3`), alors que Figma prend icon/emergency-home. En attendant : signaler.

## Pour l'IA qui lit cette fiche

Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
