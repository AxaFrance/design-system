# ExitLayout 1.0.0

Utilise les design tokens de Canopée 1.0.0 ou d'une version plus récente.

## Description
Template de page. La page de sortie présente le résultat d'un parcours et indique à l'utilisateur ce qui va suivre. Elle existe en deux configurations : avec ou sans carte conseiller.

## Quand l'utiliser

### À utiliser pour
Afficher le résultat d'un parcours terminé ou interrompu, par exemple une validation, une erreur, un cas de sortie, un délai dépassé ou une sollicitation.

### À ne pas utiliser pour
Mettre en avant des éléments n'ayant pas de rapport avec le parcours, dans un autre contexte qu'une page de sortie.

## Règles selon les propriétés
Non documenté. La présence ou l'absence de la carte conseiller distingue les deux configurations ; les propriétés correspondantes ne sont pas encore documentées.

## Exemples
- Sortie avec carte conseiller.
- Sortie sans carte conseiller.
- Confirmation, erreur, délai dépassé ou sollicitation.
- Erreur technique, cas « KO technique ».
- Confirmation de la suite par e-mail.
- Cas de sortie spécifique « condition non remplie », avec ou sans icône selon le contexte.

## Interdits
Ne pas ajouter de propriété de taille au layout de page.
Ne pas intégrer la section Footer ni le bloc « Montant restant » à la composition du template.

## Composition
La page suit cet ordre :

| Section | Présence | Nombre maximal |
|---|---|---|
| En-tête | Requise, en haut de page | 1 |
| Zone de sortie | Requise | 1 |

L'en-tête contient les éléments suivants :

| Élément | Présence | Nombre maximal |
|---|---|---|
| `Header` | Requis | 1 |
| Lien de retour | Facultatif | 1 |

La zone de sortie contient les blocs suivants, dans cet ordre :

| Bloc | Éléments | Présence | Nombre maximal |
|---|---|---|---|
| Titre | Icône Material facultative mais recommandée, avec `LeadingIcon` de type `icon` et `colorScheme=blue`, et titre de niveau H1 ou H2 selon le contexte dans `Heading` | Requis | 1 |
| Description | Texte qui annonce la suite du parcours | Requise | 1 |
| Conseiller | Carte conseiller | Facultative | 1 |
| Actions | Boutons, dans l'ordre primary, secondary, tertiary | Requises | 3 |

La page comporte de 1 à 3 boutons.

### Icônes recommandées

| Cas de sortie | Icône Material recommandée |
|---|---|
| Validation | `check` |
| Erreur | `dangerous` |
| Erreur technique | `dangerous` |
| Délai dépassé | `history_toggle_off` |

Ces icônes sont des recommandations de base : elles peuvent être personnalisées selon le contexte.

## Rédaction
La description indique ce qui va suivre, par exemple la réception d'une confirmation par e-mail. Elle utilise le style Body 1 Regular et la couleur Gray 700.

## Comportement
- Sans carte conseiller, la zone de contenu occupe 8 colonnes, centrées dans la page.
- En desktop sans carte conseiller, le `Heading` occupe toute la largeur de son conteneur.
- Avec une carte conseiller, la zone de contenu occupe 10 colonnes, centrées dans la page.
- La maquette desktop utilise un format de 1 440 × 1 024 px.
- En desktop, un CTA seul épouse son contenu ; lorsque la page comporte deux ou trois CTA, chacun occupe 3 colonnes.
- Sans conseiller, lorsqu'il y a trois CTA en desktop, le troisième passe à la ligne.
- En mobile, les CTA prennent toute la largeur disponible et s'empilent en colonne.
- L'ordre des CTA est primary, secondary, tertiary, de gauche à droite sur desktop et de haut en bas sur mobile.
- Les CTA sont alignés à gauche.
- En mobile, la carte conseiller apparaît après la description et avant les CTA.
- En desktop, la carte conseiller est placée à droite du bloc titre-description ; les actions sont placées sous ce bloc.
- L'espacement entre le titre et la description est de 16 px.
- L'espacement entre le bloc titre-description et la carte conseiller est de 24 px.
- En desktop, l'espacement entre le bas du bloc titre-description et le groupe d'actions est de 48 px, avec ou sans carte conseiller.
- En mobile, l'espacement entre le contenu et le groupe d'actions est de 48 px.
- En desktop, l'espacement entre les CTA est de 24 px.

## Accessibilité
Le titre est de niveau H1 ou H2 selon le contexte. Si le titre est de niveau H2, veiller à conserver un H1 dans la page. L'ordre de lecture est : en-tête avec son lien de retour facultatif, icône et titre, description, carte conseiller si présente, puis boutons. Les icônes de validation, d'erreur et de délai dépassé sont décoratives : le titre porte l'information. L'icône de sollicitation est informative visuellement, mais décorative pour les technologies d'assistance. Pour le cas « condition non remplie », une icône peut être choisie selon le contexte.

## Code
Le code présent dans la branche n'est pas à jour pour Canopée 3.0 et ne fait pas foi pour les règles décrites ici. Les liens, imports et exemples ci-dessous documentent l'ancienne implémentation ; l'implémentation, les imports et l'exemple d'assemblage de la cible 3.0 ne sont pas documentés.

Liens :
- Figma : [Page de Sortie](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9?node-id=19238-27372&t=E2Q0w2xsTI0i98CT-11)
- Références de structure Figma : [Eligible desktop](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9?node-id=40907-53561&t=E2Q0w2xsTI0i98CT-11), [AXA Part desktop](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9?node-id=40993-33565&t=E2Q0w2xsTI0i98CT-11), [Eligible mobile](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9?node-id=40907-53539&t=E2Q0w2xsTI0i98CT-11), [Autres pages Mobile](https://www.figma.com/design/vwprvN2ELfI50pjU6MK1Ea/branch/UWk4fT45i82ESNhGaAnj6p/%E2%9C%A8-B2C-%E2%80%A2-Design-System-Canop%C3%A9?node-id=40609-178601&t=E2Q0w2xsTI0i98CT-11)
- Stories ExitLayout Prospect : [ExitLayout.stories.tsx](../../../../apps/apollo-stories/src/layouts/ExitLayout/ExitLayout.stories.tsx)
- Stories ExitLayout Client : [ExitLayout.stories.tsx](../../../../apps/look-and-feel-stories/src/layouts/ExitLayout/ExitLayout.stories.tsx)
- Stories ValidPage Prospect : [ValidPage.stories.tsx](../../../../apps/apollo-stories/src/pages/ValidPage/ValidPage.stories.tsx)
- Stories ValidPage Client : [ValidPage.stories.tsx](../../../../apps/look-and-feel-stories/src/pages/ValidPage/ValidPage.stories.tsx)
- Stories ErrorPage Prospect : [ErrorPage.stories.tsx](../../../../apps/apollo-stories/src/pages/ErrorPage/ErrorPage.stories.tsx)
- Stories ErrorPage Client : [ErrorPage.stories.tsx](../../../../apps/look-and-feel-stories/src/pages/ErrorPage/ErrorPage.stories.tsx)
- Référence du plugin : [12-layout.md](../../../../plugins/canopee-prospect-client/skills/canopee-prospect-client/references/12-layout.md)
- Composition de page : [19-page-layouts.md](../../../../plugins/canopee-prospect-client/skills/canopee-prospect-client/references/19-page-layouts.md)
- Code React : [MainLayout](../../../../packages/canopee-react/src/prospect-client/Layout/MainLayout), [ExitLayout](../../../../packages/canopee-react/src/prospect-client/Layout/ExitLayout), [ValidPage](../../../../packages/canopee-react/src/prospect-client/pages/ValidPage), [ErrorPage](../../../../packages/canopee-react/src/prospect-client/pages/ErrorPage)

Import et exemple, pour Prospect :

```tsx
import { MainLayout, ValidPage } from "@axa-fr/canopee-react/prospect";

<MainLayout headerProps={{ appNameProps: { label: "Mon espace" } }}>
  <ValidPage
    headingProps={{ title: "Votre demande a été validée" }}
    linkProps={{
      href: "/",
      variant: "button-primary",
      children: "Retour à l'accueil",
    }}
  >
    <p>Votre demande a bien été prise en compte.</p>
  </ValidPage>
</MainLayout>;
```

Pour Client, remplacer l'import par `@axa-fr/canopee-react/client`. `ErrorPage` remplace `ValidPage` pour une issue en erreur. `ValidPage` accepte aussi `dataAgentProps` pour afficher un agent.

| Figma | Code |
|---|---|
| En-tête | `MainLayout` avec `headerProps` |
| Heading et description | `ValidPage` ou `ErrorPage` avec `headingProps` et `children` |
| Agent | `ValidPage.dataAgentProps` ou `ExitLayout.Agent` |
| Bouton ou lien d'action | `linkProps` sur `ValidPage`/`ErrorPage`, ou `ExitLayout.Action` |
| Icône de validation ou d'erreur | Ajoutée par `ValidPage` ou `ErrorPage`; sa présence n'est pas identifiable dans l'arbre Figma fourni |

## Noms à ne pas employer
`Page de Sortie Prospect` et `Page de Sortie Client` désignent la même page de sortie.

Ces noms désignent ExitLayout. Le seul nom à employer est ExitLayout.

## Décisions
- **1.0.0 - 16/12/26.** Les CTA suivent l'ordre primary, secondary, tertiary, y compris sur desktop ; cet ordre propre à la page prime sur l'ordre générique du composant Button.

## Points ouverts
- Le JSON du template n'est pas encore généré. Les recommandations d'icônes connues sont indiquées ci-dessus. En attendant : générer le JSON depuis Figma.
- Les autres espacements de la structure desktop et mobile restent à préciser. En attendant : signaler.
- L'implémentation et l'exemple de code conformes à Canopée 3.0 restent à documenter. En attendant : signaler.

## Pour l'IA qui lit cette fiche
Cette fiche fait foi. Si elle ne répond pas à une question, écrit « Non documenté » ou dit « En attendant : signaler », dis-le clairement au lieu de deviner, et conseille de voir avec l'équipe design system.
