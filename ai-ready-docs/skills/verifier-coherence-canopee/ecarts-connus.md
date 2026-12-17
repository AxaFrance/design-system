# Écarts connus

Dernière vérification : 16/12/26, juste avant la PR #2146.

Ces écarts sont voulus, ou déjà notés dans un point ouvert de la fiche. Les agents ne les signalent pas. Quand une vérification en trouve un nouveau, l'agent ne l'ajoute ici que si le designer confirme qu'il est voulu, avec sa raison. Il retire aussi ceux qui ont disparu.

## Dans Figma

- Les hauteurs, celles du composant comme celles de ses parties, ne sont reliées à aucun token, par choix de l'équipe design system. La largeur donnée à titre d'exemple dans la librairie non plus, car dans une maquette elle suit le conteneur du composant. Exemples : la hauteur de 6 px de ProgressBar, la hauteur de 240 px du corps du Dialog en scrollable=true, la largeur de 720 px du Dialog.
- Dans les variantes ci-dessous, certains calques restent toujours masqués ou toujours affichés. Ils n'y sont donc pas reliés au booléen qui les affiche dans les autres variantes :
  - l'icône, le sous-titre et les trois Button du Dialog en type=confirmation ;
  - left-icon et right-icon du Button en iconOnly=true ;
  - les flèches de la Pagination en breakpoint=0, car le code ne les masque qu'en desktop (`PaginationCommon.css:15`, `PaginationCommon.css:24`) ;
  - le calque `value` des champs, qui affiche le placeholder ou la valeur selon filled.
- Un élément qui porte un texte, une icône ou une photo réglés par le designer existe dans toutes les variantes, masqué là où il ne s'affiche pas, comme le veut la règle des calques. Le panneau de Figma montre donc des champs sans effet, comme la description du Dialog en type=default ou le label du Button en iconOnly=true.
- Dans le Button en iconOnly=true et loading=true, l'icône reste dans un cadre `content` masqué. Ce cadre la garde cachée pendant le chargement, même quand le designer choisit une autre icône.
- Le cadre `heading` du Banner en desktop n'enveloppe qu'un calque. Il garde la même structure que les autres variantes.
- Les éléments natifs de DateInput et de Select changent d'un breakpoint à l'autre, car chaque système les dessine à sa façon.
- Le contrôle technique signale l'anneau de focus de _SelectListItem et de _MenuItem, posé sur leur bordure au lieu d'être à 2 px autour. Ce placement suit la règle du focus des surfaces, dans les principes d'interaction.
- Les anneaux de focus de Button et de _PaginationItem prennent l'arrondi border/radius/full de leur bouton, au lieu de l'arrondi du bouton plus 4 px que demande la règle. Un arrondi full donne le même rendu.
- Les marges de 120 px du Banner en desktop n'ont pas de token. C'est un point ouvert de sa fiche.
- Au press, le trait du _Tab non sélectionné a la couleur de son fond. C'est un point ouvert de la fiche Tabs.
- Les en-têtes Header Composants de DropdownMenu, Table, TableMobileCard, _TableMobileCardRow, _TableHeaderCell, _TableCell et _TableColumn n'ont pas de lien Storybook. L'équipe design system ne les juge pas nécessaires pour l'instant.
- Les Button à icône seule posés dans un composant restent en breakpoint=1024 dans ses variantes mobiles : leur rendu est le même sur tous les écrans.
- ContentItemDuo aligne son HelperText à droite par une surcharge de mise en page. C'est un point ouvert de sa fiche.
- Le pourcentage de la ProgressBar a une largeur fixe sans token, 42 px en desktop et 37 px en mobile, la largeur de « 100 % ». C'est un point ouvert de sa fiche.
- Le cadre `status` du FileItem en mobile n'enveloppe que le _Spinner, à la même taille. Il garde la même structure qu'en desktop, où il centre le _Spinner de 24 px dans 32 px.
- La largeur de 480 px du Dialog en type=confirmation est une largeur d'exemple, comme les 720 px du type=default.

## Dans les JSON

- Le plugin n'exporte pas encore quatre informations de Figma, que seules les fiches Markdown portent : la bordure en pointillés du FileInput, la coupure de la description du Banner à trois lignes en open=false, le Tag en disabled=true dans le Select désactivé, et l'icône en color/gray/400 du ClickItem désactivé. Une évolution du plugin est prévue.

## Dans la doc

- Des décisions antérieures au 10/12/26 parlent des deux thèmes ou de la propriété _theme. Elles décrivent l'état d'avant cette date, comme le dit la page des propriétés.
- Des fiches renvoient vers des composants qui n'ont pas encore de fiche : FormCard, le Header et son menu, DataAgent et deux templates : FileUpload et Loader.
- Une fiche nomme l'état d'un autre composant par une périphrase, comme « Button à icône seule » ou « Heading de niveau 2 », et non par sa propriété=valeur, car `check-sheet.mjs` refuse dans une fiche les propriétés d'un autre composant.
- Des décisions antérieures au 10/12/26 disent remplacer « celle du » d'une date où la fiche compte plusieurs décisions.
